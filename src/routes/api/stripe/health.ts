/**
 * Non-secret Stripe & delivery readiness endpoint — `GET /api/stripe/health`.
 *
 * Exposes ONLY booleans, modes, and public product IDs. NEVER returns any key,
 * secret, prefix, hash, or internal URL.
 */
import { createFileRoute } from '@tanstack/react-router';
import { getFeatureFlags, resolveAppEnv } from '../../../config';
import { commercialCatalog } from '../../../commercial/catalog';
import { createVaultSigner } from '../../../domain/delivery/vault';
import { getPaymentLedger } from '../../../domain/payments/ledger';
import { inspectStripeEnvironment } from '../../../domain/payments/stripe-env';

function json(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
}

export const Route = createFileRoute('/api/stripe/health')({
  server: {
    handlers: {
      GET: async () => {
        const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
        const env = proc?.env ?? {};
        const appEnv = resolveAppEnv(env);
        const flags = getFeatureFlags(env);
        const stripe = inspectStripeEnvironment(env);
        const ledger = await getPaymentLedger();
        const vault = await createVaultSigner();

        const availableProducts: string[] = [];
        if (ledger) {
          for (const entry of commercialCatalog) {
            try {
              const state = await ledger.productState(entry.productId);
              if (state && state.status === 'available' && state.commercialDownloadEnabled) {
                availableProducts.push(entry.productId);
              }
            } catch {
              // Keep health endpoint non-throwing per product
            }
          }
        }
        availableProducts.sort();

        return json({
          ok: stripe.modeMatch && ledger !== null && vault !== null,
          appEnv,
          stripeMode: stripe.stripeMode,
          keyMode: stripe.keyMode,
          modeMatch: stripe.modeMatch,
          mismatchReason: stripe.mismatchReason,
          hasSecretKey: stripe.hasSecretKey,
          hasWebhookSecret: stripe.hasWebhookSecret,
          paymentsEnabled: flags.paymentsEnabled,
          downloadsEnabled: flags.downloadsEnabled,
          ledgerKind: ledger ? ledger.kind : 'none',
          vaultReady: vault !== null,
          availableProducts,
        });
      },
    },
  },
});
