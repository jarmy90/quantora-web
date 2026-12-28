/** Shared presentation formatters (locale-aware EN/ES). */
import { getActiveLocale, toTag } from './i18n/locale';

function loc(): string {
  return toTag(getActiveLocale()) === 'es' ? 'es-ES' : 'en-US';
}

export function fmtUsd(value: number): string {
  return new Intl.NumberFormat(loc(), { style: 'currency', currency: 'USD' }).format(value);
}

export function fmtSignedUsd(value: number): string {
  return (value >= 0 ? '+' : '-') + fmtUsd(Math.abs(value));
}

export function fmtPct(value: number): string {
  return `${new Intl.NumberFormat(loc(), { maximumFractionDigits: 1 }).format(value)}%`;
}

export function fmtNum(value: number): string {
  return new Intl.NumberFormat(loc(), { maximumFractionDigits: 0 }).format(value);
}

/** Up to two decimals, no unit (e.g. 2368.75, 11.61). */
export function fmtNumDec(value: number): string {
  return new Intl.NumberFormat(loc(), { maximumFractionDigits: 2 }).format(value);
}

/** Points value with unit: "2,368.75 pts". */
export function fmtPoints(value: number): string {
  return `${fmtNumDec(value)} pts`;
}

/** Signed points value with unit: "+2,368.75 pts" / "-2,368.75 pts". */
export function fmtSignedPoints(value: number): string {
  return (value >= 0 ? '+' : '-') + fmtNumDec(Math.abs(value)) + ' pts';
}

export function fmtDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(loc(), { year: 'numeric', month: 'short', day: 'numeric' });
}

export function fmtPeriod(start?: string, end?: string): string {
  if (start && end) return `${fmtDate(start)} – ${fmtDate(end)}`;
  if (start) return fmtDate(start);
  if (end) return fmtDate(end);
  return '';
}
