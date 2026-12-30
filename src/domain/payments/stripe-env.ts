/**
 * Server-only Stripe environment isolation and health diagnostics.
 *
 * Security rules:
 *   - NEVER returns secret keys, webhook secrets, or prefixes/fragments.
 *   - Detects test vs live mode mismatch between STRIPE_MODE, APP_ENV, and
 *     the secret key prefix (`sk_test_`/`rk_test_` vs `sk_live_`/`rk_live_`).
 *   - Prevents test keys from being accepted when APP_ENV === 'production'.
 */
export type StripeKeyMode = 'live' | 'test' | 'missing' | 'invalid';
export type StripeRuntimeMode = 'live' | 'test' | 'unconfigured';

export type StripeEnvironmentInspection = {
  stripeMode: StripeRuntimeMode;
  keyMode: StripeKeyMode;
  hasSecretKey: boolean;
  hasWebhookSecret: boolean;
  modeMatch: boolean;
  mismatchReason: string | null;
};

function defaultEnv(): Record<string, string | undefined> {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc?.env ?? {};
}

export function getStripeSecretKey(env: Record<string, string | undefined> = defaultEnv()): string | undefined {
  const raw = env.STRIPE_SECRET_KEY || env.PAYMENT_SECRET_KEY;
  return raw && raw.trim() !== '' ? raw.trim() : undefined;
}

export function getStripeWebhookSecret(env: Record<string, string | undefined> = defaultEnv()): string | undefined {
  const raw = env.STRIPE_WEBHOOK_SECRET || env.PAYMENT_WEBHOOK_SECRET;
  return raw && raw.trim() !== '' ? raw.trim() : undefined;
}

export function detectStripeKeyMode(secretKey: string | undefined): StripeKeyMode {
  if (!secretKey || secretKey.trim() === '') return 'missing';
  const key = secretKey.trim();
  if (key.startsWith('sk_live_') || key.startsWith('rk_live_')) return 'live';
  if (key.startsWith('sk_test_') || key.startsWith('rk_test_')) return 'test';
  return 'invalid';
}

export function resolveExplicitStripeMode(
  env: Record<string, string | undefined> = defaultEnv(),
): 'live' | 'test' | null {
  const raw = (env.STRIPE_MODE ?? '').trim().toLowerCase();
  if (raw === 'live') return 'live';
  if (raw === 'test') return 'test';
  return null;
}

export function resolveExpectedStripeMode(
  env: Record<string, string | undefined> = defaultEnv(),
): 'live' | 'test' | null {
  const explicit = resolveExplicitStripeMode(env);
  if (explicit) return explicit;
  const keyMode = detectStripeKeyMode(getStripeSecretKey(env));
  if (keyMode === 'live' || keyMode === 'test') return keyMode;
  const appEnv = (env.APP_ENV ?? '').trim().toLowerCase();
  if (appEnv === 'production' || appEnv === 'prod') return 'live';
  return null;
}

export function isLivePaymentEnvironment(env: Record<string, string | undefined> = defaultEnv()): boolean {
  const appEnv = (env.APP_ENV ?? '').trim().toLowerCase();
  const explicit = resolveExplicitStripeMode(env);
  if (explicit === 'live') return true;
  if (appEnv === 'production' || appEnv === 'prod') return true;
  return detectStripeKeyMode(getStripeSecretKey(env)) === 'live';
}

export function inspectStripeEnvironment(
  env: Record<string, string | undefined> = defaultEnv(),
): StripeEnvironmentInspection {
  const secretKey = getStripeSecretKey(env);
  const webhookSecret = getStripeWebhookSecret(env);
  const keyMode = detectStripeKeyMode(secretKey);
  const hasSecretKey = keyMode === 'live' || keyMode === 'test';
  const hasWebhookSecret = Boolean(webhookSecret && webhookSecret.startsWith('whsec_'));
  const explicitMode = resolveExplicitStripeMode(env);
  const appEnv = (env.APP_ENV ?? '').trim().toLowerCase();
  const isProd = appEnv === 'production' || appEnv === 'prod';

  let mismatchReason: string | null = null;
  let modeMatch = true;

  if (keyMode === 'invalid') {
    modeMatch = false;
    mismatchReason = 'invalid_secret_key_format';
  } else if (isProd && explicitMode === 'test') {
    modeMatch = false;
    mismatchReason = 'test_mode_forbidden_in_production';
  } else if (isProd && keyMode === 'test') {
    modeMatch = false;
    mismatchReason = 'test_key_forbidden_in_production';
  } else if (explicitMode && hasSecretKey && explicitMode !== keyMode) {
    modeMatch = false;
    mismatchReason = `stripe_mode_mismatch_${explicitMode}_vs_${keyMode}`;
  }

  let stripeMode: StripeRuntimeMode = 'unconfigured';
  if (explicitMode) {
    stripeMode = explicitMode;
  } else if (keyMode === 'live' || keyMode === 'test') {
    stripeMode = keyMode;
  } else if (isProd) {
    stripeMode = 'live';
  }

  return {
    stripeMode,
    keyMode,
    hasSecretKey,
    hasWebhookSecret,
    modeMatch,
    mismatchReason,
  };
}

export function resolveAppOrigin(env: Record<string, string | undefined> = defaultEnv()): string {
  const appUrl = (env.APP_URL ?? '').trim().replace(/\/$/, '');
  if (appUrl) return appUrl;
  const branchUrl = (env.VERCEL_BRANCH_URL ?? '').trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
  if (branchUrl) return `https://${branchUrl}`;
  const vercelUrl = (env.VERCEL_URL ?? '').trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
  if (vercelUrl) return `https://${vercelUrl}`;
  const siteUrl = (env.VITE_SITE_URL ?? '').trim().replace(/\/$/, '');
  if (siteUrl) return siteUrl;
  return 'http://localhost:3000';
}

export function isTestStripeReference(value: string | null | undefined): boolean {
  if (!value) return false;
  return value.startsWith('cs_test_') || value.startsWith('pi_test_') || value.startsWith('sub_test_');
}
