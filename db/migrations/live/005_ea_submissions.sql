-- ============================================================================
-- EA SUBMISSIONS (run once, in order, in the SQL Editor after 004)
-- ============================================================================
-- Stores external Expert Advisor review requests submitted via /submit-ea.
-- No .ex5 files are uploaded here; binaries are requested by email after review.
-- RLS is enabled with NO policies: writes/reads happen only via service role
-- on the server (`src/domain/submissions/server.ts`).
-- ============================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS ea_submissions (
    id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at              timestamptz NOT NULL DEFAULT now(),
    auth_user_id            uuid NULL REFERENCES auth.users (id) ON DELETE SET NULL,
    email                   text NOT NULL,
    developer_name          text,
    ea_name                 text NOT NULL,
    symbols                 text,
    timeframe               text,
    uses_martingale_or_grid boolean NOT NULL,
    description             text NOT NULL CHECK (length(description) <= 4000),
    backtest_url            text,
    status                  text NOT NULL DEFAULT 'received'
                            CHECK (status IN ('received','reviewing','accepted','rejected'))
);

CREATE INDEX IF NOT EXISTS idx_ea_submissions_created_at ON ea_submissions (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ea_submissions_status ON ea_submissions (status);

ALTER TABLE ea_submissions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ea_submissions FROM anon, authenticated;

COMMIT;
