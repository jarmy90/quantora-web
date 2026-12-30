import { Link } from '@tanstack/react-router';
import type { PublicStrategy } from '../domain/publicStrategy';
import { BUYOUT_PRICE_EUR, RENTAL_TIERS, STRATEGY_META } from '../data/strategyMeta';
import { fmtNum, fmtSignedPoints, fmtSignedUsd } from '../format';
import { t } from '../i18n';
import { getActiveLocale, toTag } from '../i18n/locale';

/**
 * Clean equity sparkline with unique SVG gradient ID per strategy.
 */
export function EquitySpark({ points, id, height = 42 }: { points: number[]; id: string; height?: number }) {
  if (points.length < 2) return null;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const gradId = `spark-${id.replace(/[^a-z0-9]/gi, '')}`;
  const poly = points
    .map((p, i) => `${(i / (points.length - 1)) * 300},${92 - ((p - min) / range) * 80}`)
    .join(' ');
  const positive = points[points.length - 1] >= points[0];
  const stroke = positive ? '#0d8a3f' : '#dc2626';
  return (
    <svg
      className="mql-spark"
      viewBox="0 0 300 100"
      preserveAspectRatio="none"
      style={{ height }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor={stroke} stopOpacity=".22" />
          <stop offset="1" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon fill={`url(#${gradId})`} points={`0,100 ${poly} 300,100`} />
      <polyline fill="none" stroke={stroke} strokeWidth="2.8" points={poly} strokeLinejoin="round" />
    </svg>
  );
}

export function productStatusLabel(status: string | undefined): string {
  switch (status) {
    case 'available':
      return t('catalog.available');
    case 'paused':
      return t('catalog.paused');
    case 'deprecated':
      return t('catalog.deprecated');
    default:
      return t('catalog.commercialOpeningSoon');
  }
}

/**
 * Commercial MQL5 Market-style product tile with bespoke 1:1 artwork cover,
 * honest performance badges (zero fake stars or reviews!), mini equity curve,
 * and high-visibility centered price strip.
 */
export function PublicStrategyCard({ s }: { s: PublicStrategy; cta?: boolean }) {
  const lang = toTag(getActiveLocale()) === 'es' ? 'es' : 'en';
  const meta = STRATEGY_META[s.id];
  const m = s.metrics ?? {};
  const curve = s.equity?.points.map((p) => p.equity) ?? [];
  const pointsUnit = s.performanceUnit === 'points';
  const net = pointsUnit ? m.netPoints : m.netUsd;
  const netValue =
    net !== undefined ? (pointsUnit ? fmtSignedPoints(net) : fmtSignedUsd(net)) : '—';
  const pf = m.profitFactor ?? 0;
  const riskClass = meta?.riskLevel === 'high' ? 'warn' : meta?.riskLevel === 'low' ? 'safe' : 'medium';

  return (
    <Link to="/strategies/$id" params={{ id: s.id }} className="mql-tile">
      <div className="mql-tile-art">
        {meta?.coverImage && (
          <img src={meta.coverImage} alt={`${s.name} ${s.instrument}`} loading="lazy" />
        )}
        <span className="mql-art-tf">{s.instrument} · {meta?.timeframe ?? 'MT5'}</span>
        <span className={`mql-art-badge ${meta?.riskLevel === 'high' ? 'warn' : 'ok'}`}>
          {meta?.guardrails.costsIncluded
            ? lang === 'es'
              ? 'NETO COM.'
              : 'NET COST'
            : lang === 'es'
              ? 'BRUTO'
              : 'GROSS'}
        </span>
      </div>

      <div className="mql-tile-body">
        <div className="mql-tile-title">{s.name}</div>
        <div className="mql-tile-sub">
          {meta ? meta.style[lang] : s.tagline}
        </div>

        <div className="mql-tile-kpis">
          <div>
            <small>PF</small>
            <strong className={pf >= 1.25 ? 'is-good' : 'is-warn'}>{pf.toFixed(2)}</strong>
          </div>
          <div>
            <small>{lang === 'es' ? 'Acierto' : 'WR'}</small>
            <strong>{m.winRate !== undefined ? `${m.winRate.toFixed(0)}%` : '—'}</strong>
          </div>
          <div>
            <small>Trades</small>
            <strong>{m.trades !== undefined ? fmtNum(m.trades) : '—'}</strong>
          </div>
        </div>

        <EquitySpark points={curve} id={s.id} height={36} />

        <div className="mql-tile-net mono">
          <span className={net !== undefined && net >= 0 ? 'is-good' : 'is-bad'}>{netValue}</span>
          {meta && <span className={`risk-pill ${riskClass}`}>{meta.riskLevel === 'high' ? (lang === 'es' ? 'Riesgo alto' : 'High risk') : (lang === 'es' ? 'Sin grid' : 'No grid')}</span>}
        </div>
      </div>

      <div className="mql-tile-price">
        <strong>€{RENTAL_TIERS[0].priceEur}/{lang === 'es' ? 'mes' : 'mo'}</strong>
        <span>{lang === 'es' ? `o €${BUYOUT_PRICE_EUR}` : `or €${BUYOUT_PRICE_EUR}`}</span>
        <span style={{ display: 'block', fontSize: 10.5, color: '#64748b', marginTop: 2 }}>
          {lang === 'es' ? 'Archivo de entrega en verificación final' : 'Delivery file in final verification'}
        </span>
      </div>
    </Link>
  );
}
