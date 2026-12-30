-- ============================================================================
-- Quantora MT5 · Production-ready Stripe & Supabase delivery permissions
-- ============================================================================
-- Idempotent migration (safe to re-run):
--   1. Grants explicit service_role access on all commercial tables so the
--      Supabase-native payment & delivery ledger works cleanly while keeping
--      RLS enabled and anon/authenticated completely locked down.
--   2. Indexes orders.provider_reference so refund/subscription webhooks
--      (`charge.refunded`, `customer.subscription.deleted`, etc.) reconcile
--      rapidly even when Stripe omits order_id metadata on secondary objects.
--   3. Marks the 2 products whose real compiled .ex5 binaries are uploaded and
--      verified in private bucket `ea-vault` as `available` with downloads
--      enabled. All other products stay `coming_soon` / `false`.
--
-- Note: This migration does NOT enable payments in production — live billing
-- remains gated by Vercel server-only flag (CEO final approval).
-- ============================================================================

BEGIN;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
    products,
    plans,
    customers,
    orders,
    payments,
    licenses,
    entitlements,
    stripe_events,
    product_files,
    download_events
TO service_role;

DO $$
BEGIN
    IF to_regclass('public.ea_submissions') IS NOT NULL THEN
        EXECUTE 'GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.ea_submissions TO service_role';
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_orders_provider_reference
    ON orders (provider_reference)
    WHERE provider_reference IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_payments_provider_reference
    ON payments (provider_reference)
    WHERE provider_reference IS NOT NULL;

UPDATE products
SET status = 'available',
    commercial_download_enabled = true,
    updated_at = now()
WHERE product_id IN ('xau-volcrush-nom1', 'btc-canal-m5-cap4');

UPDATE products
SET status = 'coming_soon',
    commercial_download_enabled = false,
    updated_at = now()
WHERE product_id NOT IN ('xau-volcrush-nom1', 'btc-canal-m5-cap4');

COMMIT;
