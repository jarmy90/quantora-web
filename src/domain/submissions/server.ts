/**
 * Server-only EA submission handler (`/submit-ea`).
 *
 * Inserts validated developer submissions into `ea_submissions` using the
 * Supabase service role key (RLS is closed to anon/authenticated).
 * No binaries are accepted here — `.ex5` files are requested via email after
 * initial review.
 */
import { createServerFn } from '@tanstack/react-start';
import type { Validator } from '@tanstack/router-core';
import { getAuthStatus } from '../auth/server';

export type EaSubmissionInput = {
  email: string;
  developerName?: string;
  eaName: string;
  symbols?: string;
  timeframe?: string;
  usesMartingaleOrGrid: boolean;
  description: string;
  backtestUrl?: string;
  /** Honeypot field — must arrive empty. */
  website?: string;
};

export type EaSubmissionResult =
  | { ok: true }
  | { ok: false; message: string };

function typed<T>(): Validator<T | undefined, T> {
  return { parse: (input: T | undefined) => (input ?? ({} as T)) };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isSafeHttpUrl(value: string): boolean {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const submitEaRequest = createServerFn({ method: 'POST' })
  .validator(typed<EaSubmissionInput>())
  .handler(async ({ data }): Promise<EaSubmissionResult> => {
    const input = data ?? ({} as EaSubmissionInput);

    // Honeypot: silently succeed for bots without storing junk.
    if (typeof input.website === 'string' && input.website.trim() !== '') {
      return { ok: true };
    }

    const email = clean(input.email, 254).toLowerCase();
    const developerName = clean(input.developerName, 120);
    const eaName = clean(input.eaName, 140);
    const symbols = clean(input.symbols, 120);
    const timeframe = clean(input.timeframe, 60);
    const description = clean(input.description, 4000);
    const backtestUrl = clean(input.backtestUrl, 500);
    const usesMartingaleOrGrid = input.usesMartingaleOrGrid === true;

    if (!EMAIL_RE.test(email)) {
      return { ok: false, message: 'Please enter a valid email address.' };
    }
    if (eaName.length < 2) {
      return { ok: false, message: 'Please enter your Expert Advisor name (at least 2 characters).' };
    }
    if (description.length < 10) {
      return { ok: false, message: 'Please add a short description of how the strategy works (at least 10 characters).' };
    }
    if (typeof input.description === 'string' && input.description.trim().length > 4000) {
      return { ok: false, message: 'Description must be 4,000 characters or fewer.' };
    }
    if (!isSafeHttpUrl(backtestUrl)) {
      return { ok: false, message: 'Backtest link must start with https:// or http://.' };
    }

    const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
    if (!proc) {
      return { ok: false, message: 'Submissions are temporarily unavailable. Please try again later.' };
    }
    const supabaseUrl = proc.VITE_SUPABASE_URL?.trim() || proc.SUPABASE_URL?.trim() || '';
    const serviceKey = proc.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';
    if (!supabaseUrl || !serviceKey) {
      return { ok: false, message: 'Submissions service is not configured right now.' };
    }

    let authUserId: string | null = null;
    try {
      const auth = await getAuthStatus();
      if (auth.user?.id) authUserId = auth.user.id;
    } catch {
      authUserId = null;
    }

    try {
      const { createClient } = await import('@supabase/supabase-js');
      const client = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
      const { error } = await client.from('ea_submissions').insert({
        auth_user_id: authUserId,
        email,
        developer_name: developerName || null,
        ea_name: eaName,
        symbols: symbols || null,
        timeframe: timeframe || null,
        uses_martingale_or_grid: usesMartingaleOrGrid,
        description,
        backtest_url: backtestUrl || null,
        status: 'received',
      });
      if (error) {
        return { ok: false, message: 'Could not save your submission right now. Please try again.' };
      }
      return { ok: true };
    } catch {
      return { ok: false, message: 'Network problem while saving your submission. Please try again.' };
    }
  });
