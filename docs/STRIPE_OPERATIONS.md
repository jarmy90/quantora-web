# Stripe & Protected Delivery Operations — Quantora MT5

## Architecture (Zero-Neon Supabase Native)
- **Ledger:** `src/domain/payments/supabase-ledger.ts` (selected automatically when `VITE_SUPABASE_URL` / `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are configured).
- **Private Vault:** `ea-vault` bucket on Supabase Storage (`src/domain/delivery/vault.ts`). Signed download URLs expire after **5 minutes** (`300 s`) and set the `.ex5` filename.
- **Commercial Products with Verified `.ex5`:**
  - `xau-volcrush-nom1` (`Sosnoff_VolSurface_EA.ex5`, `73,008` B) — `/lab/xau-volcrush-nom1`
  - `btc-canal-m5-cap4` (`BTC_Canal_M5_Niveles_FIXED.ex5`, `136,194` B) — `/lab/btc-canal-m5-cap4`
  - All other products stay `coming_soon` / `commercial_download_enabled = false` and refuse checkout server-side.
- **Health Endpoint (non-secret):** `GET /api/stripe/health`
- **Webhook Endpoint:** `POST /api/stripe/webhook`
  - Verifies `Stripe-Signature` HMAC-SHA256 over the **raw body** (300 s replay tolerance) before parsing JSON.
  - Enforces Test vs Live isolation (`event.livemode` vs `STRIPE_MODE` / `APP_ENV`).
  - Idempotent via `stripe_events.event_id`.
  - Grants license on `checkout.session.completed` / `invoice.paid`, extends rental expiry `+30 days` on renewals, and **revokes license + entitlement** on `charge.refunded`, `invoice.payment_failed`, and `customer.subscription.deleted`.
  - Live mode denies downloads backed by `cs_test_` sessions even if Preview and Production share a database.

## Environment Variables (Vercel)
**Never commit secrets. Never mix Test and Live keys.**

| Variable | Preview (Test Mode) | Production (Live Mode) |
|---|---|---|
| `APP_ENV` | `staging` | `production` |
| `APP_URL` | *(omitted — uses `VERCEL_BRANCH_URL`)* | `https://www.quantoramt5.com` |
| `STRIPE_MODE` | `test` | `live` |
| `PAYMENT_SECRET_KEY` | `sk_test_...` (`acct_1SDT3N3Q93EqdKEm`) | `sk_live_...` / `rk_live_...` (`acct_1SDT30KWt5ZCtrwI`) |
| `PAYMENT_WEBHOOK_SECRET` | `whsec_...` (`we_1Us4Q03Q93EqdKEmCWSzmOw0`) | `whsec_...` (`we_1UsLSqKWt5ZCtrwIh9xiH7YQ`) |
| `PAYMENTS_ENABLED` | `false` *(flip `true` only during E2E test)* | `false` *(CEO final approval to flip `true`)* |
| `DOWNLOADS_ENABLED` | `false` *(flip `true` only during E2E test)* | `false` *(CEO final approval to flip `true`)* |
| `SUPABASE_SERVICE_ROLE_KEY` | `sb_secret_...` | `sb_secret_...` |

## Required Webhook Events (both Test & Live)
1. `checkout.session.completed`
2. `invoice.paid`
3. `invoice.payment_failed`
4. `customer.subscription.deleted`
5. `checkout.session.expired`
6. `charge.refunded`

## Fixed Prices (Server-Side Only)
- **Monthly Rental:** `10.00 EUR` (`1000` minor units)
- **Lifetime Purchase:** `300.00 EUR` (`30000` minor units)

## Live Activation Checklist (Single CEO Authorization)
1. Verify `GET https://www.quantoramt5.com/api/stripe/health` reports:
   `ok: true`, `stripeMode: "live"`, `keyMode: "live"`, `modeMatch: true`, `hasSecretKey: true`, `hasWebhookSecret: true`, `ledgerKind: "postgres"`, `vaultReady: true`, `availableProducts: ["btc-canal-m5-cap4", "xau-volcrush-nom1"]`.
2. Flip `PAYMENTS_ENABLED=true` and `DOWNLOADS_ENABLED=true` in Vercel **Production** and trigger a redeploy.
3. Run `scripts/smoke.ps1` and verify `/lab/xau-volcrush-nom1` displays live Checkout CTAs (no Test banner).

## Emergency Rollback
1. Set `PAYMENTS_ENABLED=false` and `DOWNLOADS_ENABLED=false` in Vercel Production and redeploy (~30 s).
2. Or revert the merge commit on `main` (`git revert -m 1 <merge-sha> && git push origin main`).
