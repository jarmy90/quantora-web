import { Link } from '@tanstack/react-router';
import type { PublicStrategy } from '../domain/publicStrategy';
import { BUYOUT_PRICE_EUR, RENTAL_TIERS, STRATEGY_META } from '../data/strategyMeta';
import { fmtNum, fmtPeriod, fmtPoints, fmtSignedPoints, fmtSignedUsd, fmtUsd } from '../format';
import { t } from '../i18n';
import { getActiveLocale, toTag } from '../i18n/locale';

/**
 * Clean equity sparkline with unique SVG gradient ID per strategy.
 */
export function EquitySpark({ points, id }: { points: number[]; id: string }) {
  if (points.length < 2) return null;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const gradId = `spark-${id.replace(/[^a-z0-9]/gi, '')}`;
  const poly = points
    .map((p, i) => `${(i / (points.length - 1)) * 300},${96 - ((p - min) / range) * 86}`)
    .join(' ');
  const positive = points[points.length - 1] >= points[0];
  const stroke = positive ? 'var(--cyan)' : 'var(--red)';
  return (
    <svg className="curve" viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor={stroke} stopOpacity=".22" />
          <stop offset="1" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon fill={`url(#${gradId})`} points={`0,100 ${poly} 300,100`} />
      <polyline fill="none" stroke={stroke} strokeWidth="2.1" points={poly} strokeLinejoin="round" />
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

export function PublicStrategyCard({ s }: { s: PublicStrategy; cta?: boolean }) {
  const lang = toTag(getActiveLocale()) === 'es' ? 'es' : 'en';
  const meta = STRATEGY_META[s.id];
  const m = s.metrics ?? {};
  const curve = s.equity?.points.map((p) => p.equity) ?? [];
  const score = s.score?.value;
  const scoreConfidence = s.score?.confidence;
  const pointsUnit = s.performanceUnit === 'points';
  const net = pointsUnit ? m.netPoints : m.netUsd;
  const dd = pointsUnit ? m.maxDrawdownPoints : m.maxDrawdownUsd;

  const netValue =
    net !== undefined ? (pointsUnit ? fmtSignedPoints(net) : fmtSignedUsd(net)) : '—';
  const ddValue =
    dd !== undefined
      ? `${pointsUnit ? fmtPoints(dd) : fmtUsd(dd)}${
          m.closedTradeDrawdownDecimal !== undefined
            ? ` · ${(m.closedTradeDrawdownDecimal * 100).toFixed(1)}%`
            : ''
        }`
      : '—';

  const scoreWidth = score !== undefined ? `${Math.max(0, Math.min(100, score))}%` : '0%';
  const riskClass = meta?.riskLevel === 'high' ? 'warn' : meta?.riskLevel === 'low' ? 'safe' : 'medium';

  const marketLabel =
    lang === 'es' && s.market === 'Gold' ? 'Oro' : (s.market ?? s.instrument);

  return (
    <div className="card real-card" key={s.id}>
      <div className="strategy-top" style={{ display: 'block', minHeight: 'auto' }}>
        <div className="card-top-row">
          <span className="badge published">{marketLabel}</span>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            {meta?.timeframe && <span className="tf-chip">{meta.timeframe}</span>}
            {meta && <span className={`risk-pill ${riskClass}`}>{meta.riskLabel[lang]}</span>}
          </div>
        </div>

        <h3 style={{ margin: '12px 0 4px', fontSize: 18, letterSpacing: '-.02em' }}>{s.name}</h3>
        <div className="tag" style={{ lineHeight: 1.5, minHeight: 36 }}>
          {meta ? meta.tagline[lang] : s.tagline}
        </div>

        {s.period && (
          <div className="card-meta">
            <span className="card-meta-item">{fmtPeriod(s.period.start, s.period.end)}</span>
          </div>
        )}

        {meta && (
          <div className="guardrail-row">
            {meta.guardrails.hardSl && <span className="risk-pill safe">Hard SL</span>}
            {meta.guardrails.noMartingale && <span className="risk-pill muted">{lang === 'es' ? 'Sin martingala' : 'No martingale'}</span>}
            <span className={`risk-pill ${meta.guardrails.costsIncluded ? 'safe' : 'medium'}`}>
              {meta.guardrails.costsBadge[lang]}
            </span>
          </div>
        )}
      </div>

      <EquitySpark points={curve} id={s.id} />

      {score !== undefined && (
        <div style={{ marginTop: 4 }}>
          <div className="score-bar-meta">
            <span>Quantora Score: {score}/100</span>
            {scoreConfidence !== undefined && (
              <span>
                {lang === 'es' ? 'Conf.' : 'Conf.'} {Math.round(scoreConfidence * 100)}%
              </span>
            )}
          </div>
          <div className="score-bar" style={{ marginTop: 0 }}>
            <div className="score-bar-track">
              <div className="score-bar-fill" style={{ width: scoreWidth }} />
            </div>
          </div>
        </div>
      )}

      <div className="premium-stats">
        <div>
          <small>{t('detail.netResult')}</small>
          <strong style={{ color: net !== undefined && net > 0 ? 'var(--green)' : undefined }}>
            {netValue}
          </strong>
        </div>
        <div>
          <small>{t('detail.profitFactor')}</small>
          <strong>{m.profitFactor !== undefined ? m.profitFactor.toFixed(2) : '—'}</strong>
        </div>
        <div>
          <small>{t('detail.winRate')}</small>
          <strong>{m.winRate !== undefined ? `${m.winRate.toFixed(1)}%` : '—'}</strong>
        </div>
        <div>
          <small>{t('detail.totalTrades')}</small>
          <strong>{m.trades !== undefined ? fmtNum(m.trades) : '—'}</strong>
        </div>
        <div>
          <small>{t('detail.frequency')}</small>
          <strong>
            {m.frequencyPerMonth !== undefined
              ? `${fmtNum(m.frequencyPerMonth)} ${t('detail.freqPerMonth')}`
              : '—'}
          </strong>
        </div>
        <div>
          <small>{pointsUnit ? (lang === 'es' ? 'Drawdown cerrado' : 'Closed-trade DD') : t('detail.maxDrawdown')}</small>
          <strong style={{ color: 'var(--amber)', whiteSpace: 'nowrap' }}>{ddValue}</strong>
        </div>
      </div>

      <div className="card-price-strip">
        <span>
          {lang === 'es' ? 'Desde' : 'From'}{' '}
          <strong>€{RENTAL_TIERS[0].priceEur}/{lang === 'es' ? 'mes' : 'mo'}</strong>
        </span>
        <span>
          {lang === 'es' ? 'Compra' : 'Buyout'}: €{BUYOUT_PRICE_EUR} ·{' '}
          <span style={{ color: 'var(--muted)' }}>{productStatusLabel(s.productStatus)}</span>
        </span>
      </div>

      <Link className="btn primary card-cta" to="/strategies/$id" params={{ id: s.id }}>
        {t('home.viewStrategy')} →
      </Link>
    </div>
  );
}
