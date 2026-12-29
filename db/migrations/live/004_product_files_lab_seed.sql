-- ============================================================================
-- Ready-to-run Supabase SQL seed for real compiled .ex5 binaries on disk.
-- IMPORTANT: Upload the .ex5 files manually to your PRIVATE Storage bucket
-- (`ea-vault`) FIRST — binaries are never committed to Git.
--
-- Exact verified SHA-256 hashes (2026-12-29):
--   1. Sosnoff_VolSurface_EA.ex5      (73008 bytes)
--      -> upload to: ea-vault/xau-volcrush-nom1/Sosnoff_VolSurface_EA.ex5
--   2. BTC_Canal_M5_Niveles_FIXED.ex5 (136194 bytes)
--      -> upload to: ea-vault/btc-canal-m5-cap4/BTC_Canal_M5_Niveles_FIXED.ex5
-- ============================================================================

BEGIN;

INSERT INTO products (product_id, strategy_id, display_name, status, delivery_format, commercial_download_enabled)
VALUES
    ('xau-volcrush-nom1', 'xau-volcrush-nom1', 'VolCrush XAUUSD (Sosnoff)', 'coming_soon', 'ex5', false),
    ('btc-canal-m5-cap4', 'btc-canal-m5-cap4', 'BTC Canal M5 (Cap 4)',      'coming_soon', 'ex5', false)
ON CONFLICT (product_id) DO NOTHING;

INSERT INTO product_files (product_id, path, sha256, bytes)
VALUES
    ('xau-volcrush-nom1', 'ea-vault/xau-volcrush-nom1/Sosnoff_VolSurface_EA.ex5',      '1db82a8946e0a892d6a9c29d768a0a9775592c120b12310c642e57d174908946', 73008),
    ('btc-canal-m5-cap4', 'ea-vault/btc-canal-m5-cap4/BTC_Canal_M5_Niveles_FIXED.ex5', 'a52f89bf9e203669b39eae24c2e8916eb814d7d9a4b1c3fe35f6710be8907066', 136194)
ON CONFLICT (product_id) DO UPDATE SET
    path = EXCLUDED.path,
    sha256 = EXCLUDED.sha256,
    bytes = EXCLUDED.bytes;

-- To enable commercial checkout + protected download AFTER Stripe Live keys
-- & webhook are active in Vercel, run manually:
-- UPDATE products SET status = 'available', commercial_download_enabled = true
--   WHERE product_id IN ('xau-volcrush-nom1');

COMMIT;
