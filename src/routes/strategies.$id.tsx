import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { findPublicStrategy } from '../catalog';
import type { PublicStrategy } from '../domain/publicStrategy';
import {
  BUYOUT_PRICE_EUR,
  RENTAL_TIERS,
  STRATEGY_META,
  VALIDATION_SPLITS,
} from '../data/strategyMeta';
import { getCommercialCatalog } from '../commercial/server';
import { CheckoutCtas } from '../components/CheckoutCtas';
import { InteractiveEquityDrawdownChart, ValidationPanel } from '../components/AnalyticsCharts';
import { StrategySchematic } from '../components/StrategySchematic';
import {
  fmtNum,
  fmtNumDec,
  fmtPct,
  fmtPeriod,
  fmtPoints,
  fmtSignedPoints,
  fmtSignedUsd,
  fmtUsd,
} from '../format';
import { t } from '../i18n';
import { getActiveLocale, toTag } from '../i18n/locale';
import { Nav } from '../components/Nav';
import { Footer } from '../components/Footer';
import { EasyStartSteps } from '../components/EasyStartSteps';
import '../styles/app.css';

const LIME = '#0d8a3f';
const RED = '#dc2626';
const GREEN = '#0d8a3f';
const AMBER = '#b45309';

type TabId = 'overview' | 'equity' | 'validation' | 'rules' | 'changelog';

function RealDetail({ s }: { s: PublicStrategy }) {
  const lang = toTag(getActiveLocale()) === 'es' ? 'es' : 'en';
  const meta = STRATEGY_META[s.id];
  const validation = VALIDATION_SPLITS[s.id];
  const [tab, setTab] = useState<TabId>('overview');
  const [planMode, setPlanMode] = useState<'rent' | 'buy'>('rent');
  const [rentalIdx, setRentalIdx] = useState(0);
  const [paymentsOn, setPaymentsOn] = useState(false);
  const [stripeMode, setStripeMode] = useState<'live' | 'test' | 'unconfigured'>('unconfigured');
  const [paymentsChecked, setPaymentsChecked] = useState(false);

  if (!paymentsChecked) {
    setPaymentsChecked(true);
    void (async () => {
      try {
        const catalog = await getCommercialCatalog();
        const productKey = s.productId ?? s.id;
        const entry = catalog.products.find((p) => p.productId === productKey);
        setStripeMode(catalog.stripeMode);
        if (catalog.flags.paymentsEnabled && entry?.availability.canStartCheckout) {
          setPaymentsOn(true);
        }
      } catch {
        // Keep preview pricing mode if server flag check fails
      }
    })();
  }

  const m = s.metrics ?? {};
  const score = s.score;
  const pointsUnit = s.performanceUnit === 'points';
  const selectedTier = RENTAL_TIERS[rentalIdx];
  const riskClass = meta?.riskLevel === 'high' ? 'warn' : meta?.riskLevel === 'low' ? 'safe' : 'medium';

  const kpis: { label: string; value: string; accent?: string; note?: string }[] = [
    {
      label: t('detail.score'),
      value: score ? `${score.value}/100` : '—',
      accent: LIME,
      note:
        score?.confidence !== undefined
          ? t('detail.evidenceConfidence').replace('{pct}', String(Math.round(score.confidence * 100)))
          : undefined,
    },
    { label: t('detail.profitFactor'), value: m.profitFactor !== undefined ? m.profitFactor.toFixed(2) : '—' },
    { label: t('detail.winRate'), value: m.winRate !== undefined ? fmtPct(m.winRate) : '—' },
    { label: t('detail.totalTrades'), value: m.trades !== undefined ? fmtNum(m.trades) : '—' },
    {
      label: t('detail.netResult'),
      value:
        m.netPoints !== undefined
          ? fmtSignedPoints(m.netPoints)
          : m.netUsd !== undefined
            ? fmtSignedUsd(m.netUsd)
            : '—',
      accent: (m.netPoints ?? m.netUsd ?? 0) >= 0 ? GREEN : RED,
    },
    {
      label: pointsUnit ? t('detail.closedTradeDrawdown') : t('detail.maxDrawdown'),
      value:
        m.maxDrawdownPoints !== undefined
          ? fmtPoints(m.maxDrawdownPoints)
          : m.maxDrawdownUsd !== undefined
            ? fmtUsd(m.maxDrawdownUsd)
            : '—',
      accent: AMBER,
    },
    {
      label: t('detail.frequency'),
      value:
        m.frequencyPerMonth !== undefined
          ? `${fmtNum(m.frequencyPerMonth)} ${t('detail.freqPerMonth')}`
          : '—',
    },
    {
      label: t('detail.expectancy'),
      value:
        m.expectancyPoints !== undefined
          ? `${fmtNumDec(m.expectancyPoints)} ${t('detail.ptsPerTrade')}`
          : m.expectancyUsd !== undefined
            ? `${fmtUsd(m.expectancyUsd)} / tr`
            : '—',
    },
  ];

  const tabs: { id: TabId; label: string }[] = [
    { id: 'overview', label: lang === 'es' ? 'Resumen' : 'Overview' },
    { id: 'equity', label: lang === 'es' ? 'Curva y Drawdown' : 'Equity & Drawdown' },
    { id: 'validation', label: lang === 'es' ? 'Validación IS / OOS / WF' : 'Validation (IS/OOS/WF)' },
    { id: 'rules', label: lang === 'es' ? 'Reglas y Setup MT5' : 'Rules & MT5 Setup' },
    { id: 'changelog', label: lang === 'es' ? 'Cambios' : 'Changelog' },
  ];

  return (
    <>
      <Nav />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: s.name,
            applicationCategory: 'FinanceApplication',
            operatingSystem: 'MetaTrader 5 (Windows / VPS)',
            url: `https://www.quantoramt5.com/strategies/${s.id}`,
            description: meta?.tagline.en ?? s.tagline,
            offers: [
              {
                '@type': 'Offer',
                price: String(RENTAL_TIERS[0].priceEur),
                priceCurrency: 'EUR',
                description: 'Monthly software rental (.ex5)',
              },
              {
                '@type': 'Offer',
                price: String(BUYOUT_PRICE_EUR),
                priceCurrency: 'EUR',
                description: 'One-time software license (.ex5)',
              },
            ],
          }),
        }}
      />
      <main className="wrap">
        <div style={{ paddingTop: 22 }}>
          <Link to="/strategies" className="muted" style={{ fontSize: 13 }}>
            {t('nav.backCatalog')}
          </Link>
        </div>

        <section className="detail-hero" style={{ paddingTop: 18, paddingBottom: 14 }}>
          <div className="mql-detail-head">
            {meta?.coverImage && (
              <div className="mql-detail-cover">
                <img src={meta.coverImage} alt={`${s.name} cover`} />
              </div>
            )}
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
                <span className="badge published">{s.market ?? s.instrument}</span>
                {meta?.timeframe && <span className="tf-chip">{meta.timeframe}</span>}
                {meta && <span className={`risk-pill ${riskClass}`}>{meta.riskLabel[lang]}</span>}
                {meta?.guardrails.hardSl && <span className="risk-pill safe">Hard SL</span>}
                {meta?.guardrails.noMartingale && (
                  <span className="risk-pill muted">{lang === 'es' ? 'Sin grid / martingala' : 'No grid / martingale'}</span>
                )}
                {meta && (
                  <span className={`risk-pill ${meta.guardrails.costsIncluded ? 'safe' : 'medium'}`}>
                    {meta.guardrails.costsBadge[lang]}
                  </span>
                )}
              </div>
              <h1 style={{ fontSize: 'clamp(28px,4vw,44px)', letterSpacing: '-.04em', margin: '0 0 8px' }}>
                {s.name}
              </h1>
              <p className="muted" style={{ maxWidth: 780, fontSize: 14.5, lineHeight: 1.65, margin: 0 }}>
                {meta ? meta.description[lang] : s.description?.replaceAll('\\u2019', '’')}
              </p>
              {s.period && (
                <div className="mono" style={{ fontSize: 11.5, color: '#64748b', marginTop: 10 }}>
                  {s.instrument} · {fmtPeriod(s.period.start, s.period.end)}
                  {s.version ? ` · v${s.version}` : ''}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Compact honest Demo Monitoring strip (replaces 7 empty boxes) */}
        <div className="monitor-strip">
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="status-chip demo-status-not_connected">{t('monitor.statusNotConnected')}</span>
            <span>
              {lang === 'es'
                ? 'Cuenta demo en vivo aún sin conectar — los datos mostrados son exclusivamente de backtest histórico.'
                : 'Live demo account not connected yet — metrics below are strictly from historical backtest.'}
            </span>
          </div>
          <span className="mono" style={{ fontSize: 11, color: 'var(--amber)' }}>
            Backtest ≠ Demo ≠ Live
          </span>
        </div>

        <div className="detail-shell">
          {/* LEFT: TradingView-style tabbed workspace */}
          <div className="detail-main">
            <div className="tab-bar" role="tablist">
              {tabs.map((tb) => (
                <button
                  key={tb.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === tb.id}
                  className={`tab-btn ${tab === tb.id ? 'active' : ''}`}
                  onClick={() => setTab(tb.id)}
                >
                  {tb.label}
                </button>
              ))}
            </div>

            {tab === 'overview' && (
              <>
                <section className="card chart-card">
                  <InteractiveEquityDrawdownChart
                    points={s.equity?.points ?? []}
                    unit={pointsUnit ? 'points' : 'usd'}
                    lang={lang}
                  />
                </section>

                <section className="metric-grid" style={{ marginTop: 14 }}>
                  {kpis.map((cell) => (
                    <div className="metric-cell" key={cell.label}>
                      <small>{cell.label}</small>
                      <strong style={cell.accent ? { color: cell.accent } : undefined}>
                        {cell.value}
                      </strong>
                      {cell.note && <small className="metric-note">{cell.note}</small>}
                    </div>
                  ))}
                </section>

                <StrategySchematic strategyId={s.id} lang={lang} />

                <section className="card" style={{ marginTop: 14 }}>
                  <div className="eyebrow" style={{ marginBottom: 10 }}>
                    {lang === 'es' ? 'Limitaciones y transparencia' : 'Limitations & disclosure'}
                  </div>
                  <ul className="rule-list">
                    {(meta ? meta.plainLimitations[lang] : s.limitations ?? []).map((lim) => (
                      <li key={lim}>{lim}</li>
                    ))}
                  </ul>
                </section>

                <section className="card" style={{ marginTop: 14 }}>
                  <div className="eyebrow" style={{ marginBottom: 10 }}>{t('easy.installBlockEyebrow')}</div>
                  <EasyStartSteps mode="compact" asLinkTo="/how-to-install" />
                </section>
              </>
            )}

            {tab === 'equity' && (
              <section className="card chart-card">
                <div className="eyebrow" style={{ marginBottom: 12 }}>
                  {pointsUnit ? t('detail.closedTradeEquity') : t('detail.equityCurve')}
                </div>
                <InteractiveEquityDrawdownChart
                  points={s.equity?.points ?? []}
                  unit={pointsUnit ? 'points' : 'usd'}
                  lang={lang}
                />
                <p className="muted" style={{ fontSize: 12.5, marginTop: 14, lineHeight: 1.6 }}>
                  {s.costsApplied === false ? t('detail.costsNotIncludedCopy') : t('detail.costsIncludedCopy')}
                </p>
              </section>
            )}

            {tab === 'validation' && validation && meta && (
              <ValidationPanel validation={validation} note={meta.validationNote[lang]} lang={lang} />
            )}

            {tab === 'rules' && (
              <section className="card">
                <StrategySchematic strategyId={s.id} lang={lang} />
                <div className="eyebrow" style={{ margin: '18px 0 10px' }}>
                  {lang === 'es' ? 'Cómo funciona (lenguaje claro)' : 'How it works (plain English)'}
                </div>
                <ul className="rule-list">
                  {(meta ? meta.plainRules[lang] : s.rules ?? []).map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                </ul>

                {meta && (
                  <div style={{ marginTop: 22 }}>
                    <div className="eyebrow" style={{ marginBottom: 6 }}>
                      {lang === 'es' ? 'Configuración recomendada en MT5' : 'Recommended MT5 setup'}
                    </div>
                    <div className="setup-grid">
                      <div className="setup-item">
                        <small>{lang === 'es' ? 'Símbolos / sufijos' : 'Symbols / suffixes'}</small>
                        <strong className="mono">{meta.setup.symbols}</strong>
                      </div>
                      <div className="setup-item">
                        <small>Timeframe</small>
                        <strong className="mono">{meta.timeframe}</strong>
                      </div>
                      <div className="setup-item">
                        <small>{lang === 'es' ? 'Saldo mínimo orientativo' : 'Suggested min. balance'}</small>
                        <strong>{meta.setup.minDeposit}</strong>
                      </div>
                      <div className="setup-item">
                        <small>{lang === 'es' ? 'Horario operativo' : 'Session window'}</small>
                        <strong>{meta.setup.session[lang]}</strong>
                      </div>
                      <div className="setup-item" style={{ gridColumn: '1 / -1' }}>
                        <small>{lang === 'es' ? 'Bróker y VPS' : 'Broker & VPS'}</small>
                        <strong>
                          {meta.setup.brokerNote[lang]}{' '}
                          {meta.setup.vpsRecommended
                            ? lang === 'es'
                              ? 'VPS 24/5 recomendado.'
                              : '24/5 VPS recommended.'
                            : ''}
                        </strong>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            )}

            {tab === 'changelog' && (
              <section className="card">
                <div className="eyebrow" style={{ marginBottom: 10 }}>
                  {lang === 'es' ? 'Historial de versiones' : 'Version history'}
                </div>
                <ul className="rule-list">
                  {(meta?.changelog ?? []).map((entry) => (
                    <li key={entry.version}>
                      <span className="mono" style={{ color: 'var(--lime)', marginRight: 8 }}>
                        v{entry.version}
                      </span>
                      <span className="mono" style={{ color: '#7c8a99', marginRight: 8 }}>
                        ({entry.date})
                      </span>
                      {entry.note[lang]}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* RIGHT: MQL5-style sticky action & pricing sidebar */}
          <aside className="detail-sidebar">
            <div className="sidebar-card">
              <div className="eyebrow" style={{ marginBottom: 10 }}>
                {lang === 'es' ? 'Licencia y acceso' : 'License & access'}
              </div>

              <div className="license-picker">
                <button
                  type="button"
                  className={`license-opt ${planMode === 'rent' ? 'active' : ''}`}
                  onClick={() => setPlanMode('rent')}
                >
                  <span className="license-label">{lang === 'es' ? 'Alquilar' : 'Rent'}</span>
                  <span className="license-price">
                    €{selectedTier.priceEur}
                    <em>/{selectedTier.months}m</em>
                  </span>
                </button>
                <button
                  type="button"
                  className={`license-opt ${planMode === 'buy' ? 'active' : ''}`}
                  onClick={() => setPlanMode('buy')}
                >
                  <span className="license-label">{lang === 'es' ? 'Compra única' : 'Buy lifetime'}</span>
                  <span className="license-price">€{BUYOUT_PRICE_EUR}</span>
                </button>
              </div>

              {planMode === 'rent' && RENTAL_TIERS.length > 1 && (
                <div className="tier-grid">
                  {RENTAL_TIERS.map((tier, idx) => (
                    <button
                      key={tier.id}
                      type="button"
                      className={`tier-btn ${rentalIdx === idx ? 'active' : ''}`}
                      onClick={() => setRentalIdx(idx)}
                    >
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                        {tier.months} {lang === 'es' ? (tier.months === 1 ? 'mes' : 'meses') : tier.months === 1 ? 'month' : 'months'}
                        {tier.savePct > 0 && <span className="tier-save">-{tier.savePct}%</span>}
                      </div>
                      <strong style={{ fontSize: 15 }}>€{tier.priceEur}</strong>
                    </button>
                  ))}
                </div>
              )}

              {planMode === 'rent' && RENTAL_TIERS.length === 1 && (
                <p className="muted" style={{ fontSize: 12.5, lineHeight: 1.55, margin: '10px 0' }}>
                  {lang === 'es'
                    ? 'Suscripción mensual flexible (€10/mes). Acceso al binario .ex5 compilado y presets .set mientras la licencia esté activa.'
                    : 'Flexible monthly rental (€10/mo). Access to the compiled .ex5 binary and .set presets while active.'}
                </p>
              )}

              {planMode === 'buy' && (
                <p className="muted" style={{ fontSize: 12.5, lineHeight: 1.55, margin: '10px 0' }}>
                  {lang === 'es'
                    ? 'Acceso permanente al .ex5 compilado, presets .set y actualizaciones menores de la versión actual.'
                    : 'Lifetime license for the compiled .ex5 EA, .set presets, and minor updates for this major version.'}
                </p>
              )}

              {paymentsOn ? (
                <CheckoutCtas productId={s.productId ?? s.id} stripeMode={stripeMode} />
              ) : (
                <>
                  <Link
                    className="btn primary"
                    style={{ width: '100%', textAlign: 'center', marginTop: 6 }}
                    to="/register"
                    search={{ returnTo: `/strategies/${s.id}` } as never}
                  >
                    {planMode === 'rent'
                      ? lang === 'es'
                        ? `Alquilar €${selectedTier.priceEur}/mes — Crear cuenta`
                        : `Rent €${selectedTier.priceEur}/mo — Create Account`
                      : lang === 'es'
                        ? `Comprar €${BUYOUT_PRICE_EUR} — Crear cuenta`
                        : `Buy €${BUYOUT_PRICE_EUR} — Create Account`}
                  </Link>
                  <p className="mono" style={{ fontSize: 10.5, color: 'var(--muted)', margin: '10px 0 0', lineHeight: 1.5 }}>
                    {lang === 'es'
                      ? 'Pagos seguros con Stripe y descarga .ex5 protegida — activación comercial final en curso.'
                      : 'Secure Stripe checkout & signed .ex5 delivery — live billing activation in progress.'}
                  </p>
                </>
              )}

              <Link
                className="btn"
                style={{ width: '100%', textAlign: 'center', marginTop: 8 }}
                to="/how-to-install"
              >
                {lang === 'es' ? 'Guía MT5 (3 pasos)' : 'MT5 Install Guide (3 steps)'}
              </Link>

              <ul className="sidebar-list">
                <li>{lang === 'es' ? 'Archivo .ex5 compilado para MT5' : 'Compiled MT5 .ex5 binary'}</li>
                <li>{lang === 'es' ? 'Presets .set recomendados' : 'Recommended .set presets'}</li>
                <li>{lang === 'es' ? 'Sin necesidad de programar' : 'No coding required'}</li>
                <li>{lang === 'es' ? 'Empezar siempre en cuenta demo' : 'Demo-first testing workflow'}</li>
              </ul>
            </div>

            {s.productId && (
              <div className="sidebar-card" style={{ padding: 14 }}>
                <div className="mono" style={{ fontSize: 11, color: 'var(--muted)' }}>
                  SKU: <span style={{ color: 'var(--text)' }}>{s.productId}</span>
                </div>
              </div>
            )}
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}

function Detail() {
  const { id } = Route.useParams();
  const real = findPublicStrategy(id);
  if (real) return <RealDetail s={real} />;

  return (
    <>
      <Nav />
      <main className="wrap" style={{ textAlign: 'center', padding: '90px 0' }}>
        <div className="eyebrow">{t('detail.eyebrow')}</div>
        <h1 style={{ fontSize: 'clamp(30px,5vw,52px)', margin: '14px 0' }}>
          {t('detail.notFound')}
        </h1>
        <p className="muted" style={{ maxWidth: 520, margin: '0 auto 24px' }}>
          {t('detail.notFoundBody')}
        </p>
        <Link className="btn primary" to="/strategies">
          {t('detail.backCatalog')}
        </Link>
      </main>
      <Footer />
    </>
  );
}

export const Route = createFileRoute('/strategies/$id')({
  head: ({ match }) => {
    const id = match.params.id;
    const real = findPublicStrategy(id);
    const title = real ? `${real.name} — Quantora` : 'Quantora — Strategy';
    return {
      meta: [
        { title },
        { name: 'description', content: t('seo.strategyDescription') },
        { property: 'og:title', content: title },
        { property: 'og:description', content: t('seo.strategyDescription') },
      ],
    };
  },
  component: Detail,
});
