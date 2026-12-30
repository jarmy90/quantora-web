import { createFileRoute, Link } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { publicStrategies } from '../catalog';
import { PublicStrategyCard } from '../components/PublicStrategyCard';
import { RESEARCH_LAB_PIPELINE, STRATEGY_META } from '../data/strategyMeta';
import { t } from '../i18n';
import { getActiveLocale, toTag } from '../i18n/locale';
import { Nav } from '../components/Nav';
import { Footer } from '../components/Footer';
import '../styles/app.css';

type CategoryKey =
  | 'all'
  | 'published'
  | 'lab'
  | 'gold'
  | 'nasdaq'
  | 'btc'
  | 'breakout'
  | 'mean-reversion'
  | 'no-martingale';

function Home() {
  const lang = toTag(getActiveLocale()) === 'es' ? 'es' : 'en';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryKey>('all');

  const q = query.trim().toLowerCase();

  const visiblePublished = useMemo(() => {
    if (category === 'lab' || category === 'btc') return [];
    return publicStrategies.filter((s) => {
      const meta = STRATEGY_META[s.id];
      if (category === 'gold' && s.instrument !== 'XAUUSD') return false;
      if (category === 'nasdaq' && s.instrument !== 'USTEC') return false;
      if (category === 'breakout' && meta?.category !== 'breakout') return false;
      if (category === 'mean-reversion' && meta?.category !== 'mean-reversion') return false;
      if (category === 'no-martingale' && !meta?.guardrails.noMartingale) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        (s.instrument ?? '').toLowerCase().includes(q) ||
        (s.market ?? '').toLowerCase().includes(q) ||
        (meta?.style[lang] ?? '').toLowerCase().includes(q)
      );
    });
  }, [category, q, lang]);

  const counts = useMemo(() => {
    const allItems = [
      ...publicStrategies.map((s) => ({
        inst: s.instrument,
        cat: STRATEGY_META[s.id]?.category,
        noMart: STRATEGY_META[s.id]?.guardrails.noMartingale ?? true,
      })),
      ...RESEARCH_LAB_PIPELINE.map((item) => ({
        inst: item.instrument,
        cat: item.category,
        noMart: item.noMartingale,
      })),
    ];
    return {
      all: allItems.length,
      published: publicStrategies.length,
      lab: RESEARCH_LAB_PIPELINE.length,
      gold: allItems.filter((x) => x.inst === 'XAUUSD').length,
      nasdaq: allItems.filter((x) => x.inst === 'USTEC').length,
      btc: allItems.filter((x) => x.inst === 'BTCUSD').length,
      breakout: allItems.filter((x) => x.cat === 'breakout').length,
      meanRev: allItems.filter((x) => x.cat === 'mean-reversion').length,
      noMart: allItems.filter((x) => x.noMart).length,
    };
  }, []);

  const visibleLab = useMemo(() => {
    if (category === 'published') return [];
    return RESEARCH_LAB_PIPELINE.filter((item) => {
      if (category === 'gold' && item.instrument !== 'XAUUSD') return false;
      if (category === 'nasdaq' && item.instrument !== 'USTEC') return false;
      if (category === 'btc' && item.instrument !== 'BTCUSD') return false;
      if (category === 'breakout' && item.category !== 'breakout') return false;
      if (category === 'mean-reversion' && item.category !== 'mean-reversion') return false;
      if (category === 'no-martingale' && !item.noMartingale) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.instrument.toLowerCase().includes(q) ||
        item.market.toLowerCase().includes(q) ||
        item.summary[lang].toLowerCase().includes(q)
      );
    });
  }, [category, q, lang]);

  const sideItem = (key: CategoryKey, label: string, count?: number) => (
    <button
      key={key}
      type="button"
      className={`mql-side-link ${category === key ? 'active' : ''}`}
      onClick={() => setCategory(key)}
    >
      <span>{label}</span>
      {count !== undefined && <span className="mql-side-count">{count}</span>}
    </button>
  );

  return (
    <>
      <Nav />
      <main className="mql-page">
        <div className="wrap mql-shell">
          {/* LEFT SLIM SIDEBAR — MQL5 Market style */}
          <aside className="mql-sidebar" aria-label={lang === 'es' ? 'Categorías del Market' : 'Market categories'}>
            <div className="mql-side-group">
              <div className="mql-side-heading">MetaTrader 5</div>
              {sideItem('all', lang === 'es' ? 'Todos los productos' : 'All Products', counts.all)}
              {sideItem('published', lang === 'es' ? 'Experts publicados' : 'Published Experts', counts.published)}
              {sideItem('lab', lang === 'es' ? 'Laboratorio 3 años' : '3Y Research Lab', counts.lab)}
            </div>

            <div className="mql-side-group">
              <div className="mql-side-heading">{lang === 'es' ? 'Por mercado' : 'By Market'}</div>
              {sideItem('gold', lang === 'es' ? 'Oro · XAUUSD' : 'Gold · XAUUSD', counts.gold)}
              {sideItem('nasdaq', 'Nasdaq-100 · USTEC', counts.nasdaq)}
              {sideItem('btc', 'Bitcoin · BTCUSD', counts.btc)}
            </div>

            <div className="mql-side-group">
              <div className="mql-side-heading">{lang === 'es' ? 'Por estilo' : 'By Strategy'}</div>
              {sideItem('breakout', lang === 'es' ? 'Ruptura / Breakout' : 'Breakout', counts.breakout)}
              {sideItem('mean-reversion', lang === 'es' ? 'Reversión media' : 'Mean Reversion', counts.meanRev)}
              {sideItem('no-martingale', lang === 'es' ? 'Sin martingala' : 'No Martingale', counts.noMart)}
            </div>

            <div className="mql-side-group mql-side-help">
              <Link to="/how-to-install">
                {lang === 'es' ? 'Cómo instalar un EA en MT5' : 'How to install an EA in MT5'}
              </Link>
              <Link to="/strategies">
                {lang === 'es' ? 'Tabla comparativa completa' : 'Full comparison table'}
              </Link>
              <Link to="/submit-ea">
                {lang === 'es' ? 'Cómo vender tu robot (80/20)' : 'Earn in Market (80/20 split)'}
              </Link>
              <Link to="/legal/risk-disclosure">
                {lang === 'es' ? 'Aviso de riesgo y transparencia' : 'Risk & transparency notice'}
              </Link>
            </div>

            {/* Signature MetaQuotes orange TEST box */}
            <div className="mql-test-box">
              <div className="mql-test-stamp">TEST</div>
              <strong>
                {lang === 'es' ? 'Ponga a prueba el asesor' : 'Test before you buy'}
              </strong>
              <p>
                {lang === 'es'
                  ? 'Pruebe cualquier robot en el Strategy Tester de MT5 antes de arriesgar capital real.'
                  : 'Evaluate every robot in MT5 Strategy Tester before risking live capital.'}
              </p>
              <Link to="/how-to-install" className="mql-test-cta">
                {lang === 'es' ? 'Más información' : 'Learn more'}
              </Link>
            </div>
          </aside>

          {/* MAIN STORE AREA */}
          <div className="mql-main">
            {/* Commercial header & Search Market bar */}
            <section className="mql-store-head">
              <div>
                <h1 className="mql-store-title">
                  {lang === 'es'
                    ? 'Market de Expert Advisors para MetaTrader 5'
                    : 'MetaTrader 5 Market of Expert Advisors'}
                </h1>
                <p className="mql-store-desc">
                  {lang === 'es'
                    ? 'Robots de trading verificados con curvas reales, análisis In-Sample / Out-of-Sample, Walk-Forward y costes explícitos. Sin reseñas falsas ni promesas irreales.'
                    : 'Rules-based trading robots with real equity curves, In-Sample / Out-of-Sample & Walk-Forward checks, and transparent cost disclosures. Zero fake reviews.'}
                </p>
              </div>
              <div className="mql-toolbar">
                <div className="mql-search-wrap">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
                  </svg>
                  <input
                    id="market-search"
                    name="q"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={lang === 'es' ? 'Buscar EA, activo (XAUUSD, USTEC, BTC)...' : 'Search Market (XAUUSD, USTEC, BTC)...'}
                    aria-label={lang === 'es' ? 'Buscar Expert Advisors' : 'Search Expert Advisors'}
                  />
                </div>
                <span className="mql-platform-pill">MetaTrader 5</span>
                <Link to="/submit-ea" className="mql-add-btn">
                  + {lang === 'es' ? 'Añadir EA' : 'Add product'}
                </Link>
              </div>
            </section>

            {/* Quick market pills for mobile & desktop scanning */}
            <div className="mql-quick-pills">
              {([
                ['all', lang === 'es' ? 'Todos' : 'All'],
                ['published', lang === 'es' ? 'Publicados' : 'Published'],
                ['lab', lang === 'es' ? 'Lab 3 Años' : '3Y Lab'],
                ['gold', lang === 'es' ? 'Oro' : 'Gold'],
                ['nasdaq', 'Nasdaq-100'],
                ['btc', 'Bitcoin'],
                ['no-martingale', lang === 'es' ? 'Sin martingala' : 'No martingale'],
              ] as [CategoryKey, string][]).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`mql-pill ${category === key ? 'active' : ''}`}
                  onClick={() => setCategory(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* FEATURED 3Y VERIFIED CANDIDATE (real .ex5 on disk) */}
            {(category === 'all' || category === 'lab' || category === 'gold' || category === 'mean-reversion' || category === 'no-martingale') && !q && (
              <section
                style={{
                  margin: '14px 0 22px',
                  padding: '16px 20px',
                  borderRadius: 12,
                  border: '1px solid #0d8a3f',
                  background: '#f0fdf4',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 16,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ flex: '1 1 320px', minWidth: 0 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', color: '#0d8a3f', marginBottom: 4 }}>
                    {lang === 'es' ? 'Top candidato 3A' : 'Featured · Top 3Y candidate'}
                  </div>
                  <h2 style={{ margin: '0 0 4px', fontSize: 18, color: '#0f172a' }}>
                    {lang === 'es'
                      ? 'VolCrush XAUUSD — sin grid, sin martingala — estudio 3A, PF 2.92 hold-out (neto)'
                      : 'Featured: VolCrush XAUUSD — no grid, no martingale — 3Y study, hold-out PF 2.92 (net)'}
                  </h2>
                  <p style={{ margin: 0, fontSize: 13, color: '#334155', lineHeight: 1.5 }}>
                    {lang === 'es'
                      ? 'DEV PF 2.76 (99 ops) · HOLD PF 2.92 (43 ops, t=2.61) · FWD 1 sem. PF 2.44 (7 ops) · 26/34 meses+ · 168.7M ticks · Raw $0.07/oz + spread real.'
                      : 'DEV PF 2.76 (99 trades) · HOLD PF 2.92 (43 trades, t=2.61) · 1-wk FWD PF 2.44 (7 trades) · 26/34 mo+ · 168.7M ticks · Raw $0.07/oz + real spread.'}
                  </p>
                </div>
                <Link
                  to="/lab/$id"
                  params={{ id: 'xau-volcrush-nom1' }}
                  className="btn primary"
                  style={{ whiteSpace: 'nowrap' }}
                >
                  {lang === 'es' ? 'Ver auditoría y gráfico →' : 'Inspect audit & chart →'}
                </Link>
              </section>
            )}

            {/* ROW 1: Published MT5 Expert Advisors */}
            {visiblePublished.length > 0 && (
              <section className="mql-row">
                <div className="mql-row-head">
                  <h2>
                    <span>MetaTrader 5</span>{' '}
                    <span className="mql-row-arrow">→</span>{' '}
                    <Link to="/strategies" className="mql-row-more">
                      {lang === 'es' ? 'ver comparativa' : 'compare all'}
                    </Link>
                  </h2>
                  <span className="mql-row-note">
                    {lang === 'es' ? 'Histórico suministrado · Sin reseñas ficticias' : 'Verified exports · Zero fake ratings'}
                  </span>
                </div>
                <div className="mql-grid">
                  {visiblePublished.map((s) => (
                    <PublicStrategyCard key={s.id} s={s} />
                  ))}
                </div>
              </section>
            )}

            {/* ROW 2: 3-Year Tick Research Lab (preview — not listed for sale yet) */}
            {visibleLab.length > 0 && (
              <section className="mql-row">
                <div className="mql-row-head">
                  <h2>
                    <span>{lang === 'es' ? 'Laboratorio 3 Años (Ticks Reales)' : '3-Year Real-Tick Research Lab'}</span>{' '}
                    <span className="mql-lab-badge">
                      {lang === 'es' ? 'Próximamente · No a la venta' : 'Preview · Not for sale yet'}
                    </span>
                  </h2>
                  <span className="mql-row-note">2023 – 2026</span>
                </div>
                <div className="mql-grid">
                  {visibleLab.map((item) => (
                    <Link to="/lab/$id" params={{ id: item.id }} className="mql-tile mql-tile-lab" key={item.id}>
                      <div className="mql-tile-art">
                        <img src={item.coverImage} alt={item.name} loading="lazy" />
                        <span className="mql-art-tf">{item.instrument} · {item.timeframe}</span>
                        <span className={`mql-art-badge ${item.status === 'verified' ? 'ok' : item.status === 'rejected' ? 'bad' : 'warn'}`}>
                          {item.statusLabel[lang].toUpperCase()}
                        </span>
                      </div>
                      <div className="mql-tile-body">
                        <div className="mql-tile-title">{item.name}</div>
                        <div className="mql-tile-sub">{item.period[lang]}</div>
                        <div className="mql-tile-kpis">
                          <div>
                            <small>DEV PF</small>
                            <strong className={Number(item.devPf) >= 1.25 ? 'is-good' : 'is-warn'}>
                              {item.devPf}
                            </strong>
                          </div>
                          <div>
                            <small>HOLD PF</small>
                            <strong className={Number(item.holdPf) >= 1.25 ? 'is-good' : Number(item.holdPf) >= 1 ? 'is-warn' : 'is-bad'}>
                              {item.holdPf}
                            </strong>
                          </div>
                          <div>
                            <small>{lang === 'es' ? 'Estado' : 'Audit'}</small>
                            <strong style={{ fontSize: 11 }}>{item.fwdPf}</strong>
                          </div>
                        </div>
                        <p className="mql-lab-summary">{item.summary[lang]}</p>
                      </div>
                      <div className={`mql-tile-price is-lab ${item.status === 'rejected' ? 'is-rejected' : ''}`}>
                        <strong>{lang === 'es' ? 'Ver gráfico y auditoría →' : 'Inspect charts & audit →'}</strong>
                        <span>{item.costs[lang]}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {visiblePublished.length === 0 && visibleLab.length === 0 && (
              <div className="mql-empty">
                <p>
                  {lang === 'es'
                    ? 'No hay productos que coincidan con tu búsqueda.'
                    : 'No products match your search.'}
                </p>
                <button
                  type="button"
                  className="mql-pill active"
                  onClick={() => {
                    setQuery('');
                    setCategory('all');
                  }}
                >
                  {lang === 'es' ? 'Mostrar todo el catálogo' : 'Reset filters'}
                </button>
              </div>
            )}

            {/* Compact Validation Standard strip */}
            <section className="mql-standard-strip">
              <div className="mql-std-item">
                <span className="mql-std-num">01</span>
                <div>
                  <strong>{lang === 'es' ? 'Backtest de 3 años' : '3-Year Backtest'}</strong>
                  <p>
                    {lang === 'es'
                      ? 'Ticks reales con spreads y comisiones transparentes.'
                      : 'Real ticks with explicit spread and commission modeling.'}
                  </p>
                </div>
              </div>
              <div className="mql-std-item">
                <span className="mql-std-num">02</span>
                <div>
                  <strong>In-Sample / Out-of-Sample</strong>
                  <p>
                    {lang === 'es'
                      ? 'Comparamos 60% inicial frente a 40% final no visto.'
                      : 'Compare first 60% against unseen final 40% sample.'}
                  </p>
                </div>
              </div>
              <div className="mql-std-item">
                <span className="mql-std-num">03</span>
                <div>
                  <strong>Walk-Forward 3×</strong>
                  <p>
                    {lang === 'es'
                      ? 'Tres ventanas cronológicas para verificar consistencia.'
                      : 'Three chronological windows to check stability.'}
                  </p>
                </div>
              </div>
            </section>

            {/* Honest Authors / Developer Program row (mirrors MQL5 Top Sellers honestly) */}
            <section className="mql-row">
              <div className="mql-row-head">
                <h2>{lang === 'es' ? 'Autores verificados y desarrolladores' : 'Verified authors & developers'}</h2>
                <Link to="/submit-ea" className="mql-row-more">
                  {lang === 'es' ? 'publicar mi EA →' : 'submit your EA →'}
                </Link>
              </div>
              <div className="mql-authors-grid">
                <div className="mql-author-card">
                  <div className="mql-author-avatar">Q</div>
                  <div>
                    <div className="mql-author-name">
                      Quantora Quant Lab <span className="mql-verified-dot" title="Official">✓</span>
                    </div>
                    <div className="mql-author-meta">
                      {publicStrategies.length} {lang === 'es' ? 'EAs publicados' : 'published EAs'} ·{' '}
                      {RESEARCH_LAB_PIPELINE.length} {lang === 'es' ? 'en Lab 3Y' : 'in 3Y Lab'}
                    </div>
                  </div>
                </div>
                <Link to="/submit-ea" className="mql-author-card mql-author-invite">
                  <div className="mql-author-avatar invite">+</div>
                  <div>
                    <div className="mql-author-name">
                      {lang === 'es' ? 'Tu estudio MQL5 aquí' : 'Your MQL5 studio here'}
                    </div>
                    <div className="mql-author-meta">
                      {lang === 'es'
                        ? '80% para el autor · 20% plataforma · Validación 3Y'
                        : '80% author split · 20% fee · 3Y validation'}
                    </div>
                  </div>
                </Link>
              </div>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'Quantora MT5 — Marketplace of Verified Expert Advisors' },
      { name: 'description', content: t('seo.homeDescription') },
      { property: 'og:title', content: 'Quantora MT5 — Marketplace of Verified Expert Advisors' },
      { property: 'og:description', content: t('seo.homeDescription') },
    ],
  }),
  component: Home,
});
