/**
 * QNT-0044 · Stripe production-readiness, test/live isolation, renewal & revocation tests.
 *
 * Offline contract test (no network, no secrets). Verifies:
 *   - Test vs Live mode mismatch detection (production forbids sk_test_ / STRIPE_MODE=test).
 *   - Supabase-native ledger selection when SUPABASE_SERVICE_ROLE_KEY + URL are present.
 *   - Rental renewal (`invoice.paid` on active rental) extends license expiry by +30d.
 *   - Refund (`charge.refunded`), failed renewal (`invoice.payment_failed`), and
 *     subscription deletion (`customer.subscription.deleted`) revoke license & entitlement.
 *   - Secondary event reconciliation via `providerReference` when `order_id` is omitted.
 *   - Verified Lab EAs (`xau-volcrush-nom1`, `btc-canal-m5-cap4`) exist in commercialCatalog.
 *   - Health endpoint (`/api/stripe/health`) exposes zero secret values.
 *   - Migration 006 grants service_role access and activates only the 2 EAs with `.ex5`.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { commercialCatalog } from '../src/commercial/catalog';
import { RENTAL_PERIOD_MS, canFetchDownload } from '../src/domain/delivery/access';
import { createMemoryLedger, getPaymentLedger } from '../src/domain/payments/ledger';
import {
  detectStripeKeyMode,
  inspectStripeEnvironment,
  isTestStripeReference,
  resolveAppOrigin,
} from '../src/domain/payments/stripe-env';

let failures = 0;
function check(name: string, cond: boolean, extra = ''): void {
  if (cond) console.log(`ok - ${name}`);
  else {
    failures++;
    console.error(`FAIL - ${name} ${extra}`);
  }
}

const read = (path: string): string => readFileSync(resolve(process.cwd(), path), 'utf8');

// 1. Key mode & environment isolation
check('detects sk_test_ as test', detectStripeKeyMode('sk_test_abc') === 'test');
check('detects rk_test_ as test', detectStripeKeyMode('rk_test_abc') === 'test');
check('detects sk_live_ as live', detectStripeKeyMode('sk_live_abc') === 'live');
check('detects rk_live_ as live', detectStripeKeyMode('rk_live_abc') === 'live');
check('detects empty as missing', detectStripeKeyMode('') === 'missing');
check('detects garbage as invalid', detectStripeKeyMode('foo_123') === 'invalid');

const prodWithTestKey = inspectStripeEnvironment({
  APP_ENV: 'production',
  STRIPE_MODE: 'live',
  PAYMENT_SECRET_KEY: 'sk_test_fake',
  PAYMENT_WEBHOOK_SECRET: 'whsec_fake',
});
check('production rejects sk_test_ key', prodWithTestKey.modeMatch === false && prodWithTestKey.mismatchReason === 'test_key_forbidden_in_production');

const prodWithTestFlag = inspectStripeEnvironment({
  APP_ENV: 'production',
  STRIPE_MODE: 'test',
  PAYMENT_SECRET_KEY: 'sk_live_fake',
  PAYMENT_WEBHOOK_SECRET: 'whsec_fake',
});
check('production rejects STRIPE_MODE=test', prodWithTestFlag.modeMatch === false && prodWithTestFlag.mismatchReason === 'test_mode_forbidden_in_production');

const previewTestOk = inspectStripeEnvironment({
  APP_ENV: 'staging',
  STRIPE_MODE: 'test',
  PAYMENT_SECRET_KEY: 'sk_test_fake',
  PAYMENT_WEBHOOK_SECRET: 'whsec_fake',
});
check('preview staging + test key matches', previewTestOk.modeMatch === true && previewTestOk.stripeMode === 'test' && previewTestOk.hasSecretKey && previewTestOk.hasWebhookSecret);

const prodLiveOk = inspectStripeEnvironment({
  APP_ENV: 'production',
  STRIPE_MODE: 'live',
  PAYMENT_SECRET_KEY: 'sk_live_fake',
  PAYMENT_WEBHOOK_SECRET: 'whsec_fake',
});
check('production live + live key matches', prodLiveOk.modeMatch === true && prodLiveOk.stripeMode === 'live' && prodLiveOk.hasSecretKey && prodLiveOk.hasWebhookSecret);

check('recognizes cs_test_ prefix', isTestStripeReference('cs_test_123') === true);
check('does not flag cs_live_ as test', isTestStripeReference('cs_live_123') === false);
check('resolveAppOrigin prefers APP_URL', resolveAppOrigin({ APP_URL: 'https://www.quantoramt5.com/', VERCEL_URL: 'preview.vercel.app' }) === 'https://www.quantoramt5.com');
check('resolveAppOrigin falls back to VERCEL_BRANCH_URL', resolveAppOrigin({ VERCEL_BRANCH_URL: 'branch.vercel.app' }) === 'https://branch.vercel.app');

// 2. Supabase ledger selected automatically without DATABASE_URL
const saved = {
  db: process.env.DATABASE_URL,
  sbUrl: process.env.VITE_SUPABASE_URL,
  sbKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  appEnv: process.env.APP_ENV,
};
delete process.env.DATABASE_URL;
process.env.APP_ENV = 'production';
process.env.VITE_SUPABASE_URL = 'https://example.supabase.co';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'dummy-key-for-unit-test';
const sbLedger = await getPaymentLedger();
check('production with Supabase URL + service key uses postgres-kind ledger', sbLedger !== null && sbLedger.kind === 'postgres');
if (saved.db === undefined) delete process.env.DATABASE_URL; else process.env.DATABASE_URL = saved.db;
if (saved.sbUrl === undefined) delete process.env.VITE_SUPABASE_URL; else process.env.VITE_SUPABASE_URL = saved.sbUrl;
if (saved.sbKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY; else process.env.SUPABASE_SERVICE_ROLE_KEY = saved.sbKey;
if (saved.appEnv === undefined) delete process.env.APP_ENV; else process.env.APP_ENV = saved.appEnv;

// 3. Renewal extends rental license; refund / failed renewal / cancellation revoke access
const ledger = createMemoryLedger();
const rental = await ledger.createOrder({
  customerAuthUserId: 'u-renew',
  customerEmail: 'renew@example.com',
  productId: 'xau-volcrush-nom1',
  billingModel: 'rental',
  amountMinor: 1000,
  currency: 'EUR',
  stripeSessionId: 'cs_test_renew',
});
await ledger.applyEvent({
  eventId: 'evt_r1',
  type: 'checkout.session.completed',
  orderId: rental.orderId,
  providerReference: 'sub_123',
});
const access1 = await ledger.activeDownloadAccess('u-renew', 'xau-volcrush-nom1');
const exp1 = Date.parse(access1?.license.expiresAt ?? '');
check('initial rental creates active license with expiry', access1?.license.status === 'active' && Number.isFinite(exp1));

// Simulate renewal invoice.paid without orderId (resolved via providerReference)
await ledger.applyEvent({
  eventId: 'evt_r2',
  type: 'invoice.paid',
  orderId: null,
  providerReference: 'sub_123',
});
const access2 = await ledger.activeDownloadAccess('u-renew', 'xau-volcrush-nom1');
const exp2 = Date.parse(access2?.license.expiresAt ?? '');
check('rental renewal extends expiry by ~30 days', Math.abs((exp2 - exp1) - RENTAL_PERIOD_MS) < 5_000);

// Simulate subscription deleted without orderId (resolved via providerReference)
await ledger.applyEvent({
  eventId: 'evt_r3',
  type: 'customer.subscription.deleted',
  orderId: null,
  providerReference: 'sub_123',
});
const access3 = await ledger.activeDownloadAccess('u-renew', 'xau-volcrush-nom1');
const deniedAfterCancel = canFetchDownload({
  product: { status: 'available', commercialDownloadEnabled: true },
  license: access3 ? { status: access3.license.status as 'revoked', expiresAt: access3.license.expiresAt } : null,
  entitlement: access3 ? { status: access3.entitlement.status as 'revoked', canDownload: access3.entitlement.canDownload } : null,
});
check('deleted subscription revokes license and blocks download', access3?.license.status === 'revoked' && access3?.entitlement.canDownload === false && !deniedAfterCancel.allowed);

// Purchase + refund via providerReference (payment_intent)
const buy = await ledger.createOrder({
  customerAuthUserId: 'u-buy',
  customerEmail: 'buy@example.com',
  productId: 'btc-canal-m5-cap4',
  billingModel: 'purchase',
  amountMinor: 30000,
  currency: 'EUR',
  stripeSessionId: 'cs_test_buy',
});
await ledger.applyEvent({
  eventId: 'evt_b1',
  type: 'checkout.session.completed',
  orderId: buy.orderId,
  providerReference: 'pi_test_buy_99',
});
const buyAccess1 = await ledger.activeDownloadAccess('u-buy', 'btc-canal-m5-cap4');
check('purchase grants lifetime active license', buyAccess1?.license.status === 'active' && buyAccess1?.license.expiresAt === null);

await ledger.applyEvent({
  eventId: 'evt_b2',
  type: 'charge.refunded',
  orderId: null,
  providerReference: 'pi_test_buy_99',
});
const buyAccess2 = await ledger.activeDownloadAccess('u-buy', 'btc-canal-m5-cap4');
check('refund via payment_intent revokes purchase download', buyAccess2?.license.status === 'revoked' && buyAccess2?.entitlement.canDownload === false);

// 4. Verified Lab EAs are registered in commercialCatalog
const productIds = commercialCatalog.map((e) => e.productId);
check('xau-volcrush-nom1 is in commercialCatalog', productIds.includes('xau-volcrush-nom1'));
check('btc-canal-m5-cap4 is in commercialCatalog', productIds.includes('btc-canal-m5-cap4'));

// 5. Webhook checks livemode mismatch & server checks product availability
const webhookSrc = read('src/routes/api/stripe/webhook.ts');
check('webhook enforces livemode isolation', webhookSrc.includes('stripe_livemode_mismatch'));
check('webhook checks signature before JSON.parse', webhookSrc.indexOf('verifyStripeSignature(rawBody') < webhookSrc.indexOf('JSON.parse(rawBody)'));

const serverSrc = read('src/domain/payments/server.ts');
check('checkout verifies stripe environment match', serverSrc.includes('inspectStripeEnvironment'));
check('checkout verifies productState before creating order', serverSrc.includes('ledger.productState(productId)'));
check('checkout propagates metadata to payment_intent and subscription', serverSrc.includes('payment_intent_data[metadata][order_id]') && serverSrc.includes('subscription_data[metadata][order_id]'));

const healthSrc = read('src/routes/api/stripe/health.ts');
check('health endpoint does not expose secret values', !healthSrc.includes('secretKey') && !healthSrc.includes('webhookSecret') && healthSrc.includes('hasSecretKey') && healthSrc.includes('hasWebhookSecret'));

const commServerSrc = read('src/commercial/server.ts');
check('commercial server passes active plans to getProductAvailability', commServerSrc.includes('activePlans') && !commServerSrc.includes('commercialDownloadEnabled: downloadEnabled },\n          [],'));

// 6. Migration 006 contract
const mig006 = read('db/migrations/live/006_stripe_production_ready.sql');
check('migration 006 grants service_role access', mig006.includes('TO service_role'));
check('migration 006 activates only xau-volcrush-nom1 and btc-canal-m5-cap4', mig006.includes("WHERE product_id IN ('xau-volcrush-nom1', 'btc-canal-m5-cap4')"));
check('migration 006 never enables PAYMENTS_ENABLED', !/PAYMENTS_ENABLED\s*=\s*true/.test(mig006));

if (failures > 0) {
  console.error(`${failures} FAILURE(S)`);
  process.exit(1);
}
console.log('ALL STRIPE PRODUCTION READINESS CHECKS PASSED');
