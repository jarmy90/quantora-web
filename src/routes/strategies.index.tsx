import { createFileRoute, Link } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { publicStrategies } from '../catalog';
import { PublicStrategyCard } from '../components/PublicStrategyCard';
import { RESEARCH_LAB_PIPELINE, STRATEGY_META } from '../data/strategyMeta';
import { fmtNum, fmtPoints, fmtSignedPoints, fmtSignedUsd, fmtUsd } from '../format';
import { t } from '../i18n';
import { getActiveLocale, toTag } from '../i18n/locale';
import { CatalogNav } from '../components/Nav';
import { Footer } from '../components/Footer';
import '../styles/app.css';

type FilterId = 'all' | 'gold' | 'nasdaq' | 'm15' | 'm30' | 'pf125';
type SortId = 'score' | 'pf' | 'trades' | 'wr';

function Catalog() {
  const lang = toTag(getActiveLocale()) === 'es' ? 'es' : 'en';
  const [filter, setFilter] = useState<FilterId>('all');
  const [sort, setSort] = useState<SortId>('score');
  const [showCompare, setShowCompare] = useState(false);

  const filtered = useMemo(() => {
    const list = publicStrategies.filter((s) => {
      const meta = STRATEGY_META[s.id];
      const pf = s.metrics?.profitFactor ?? 0;
      if (filter === 'gold') return s.instrument === 'XAUUSD';
      if (filter === 'nasdaq') return s.instrument === 'USTEC';
      if (filter === 'm15') return meta?.timeframe === 'M15';
      if (filter === 'm30') return meta?.timeframe?.includes('M30');
      if (filter === 'pf125') return pf >= 1.25;
      return true;
    });
    return [...list].sort((a, b) => {
      if (sort === 'pf') return (b.metrics?.profitFactor ?? 0) - (a.metrics?.profitFactor ?? 0);
      if (sort === 'trades') return (b.metrics?.trades ?? 0) - (a.metrics?.trades ?? 0);
      if (sort === 'wr') return (b.metrics?.winRate ?? 0) - (a.metrics?.winRate ?? 0);
      return (b.score?.value ?? 0) - (a.score?.value ?? 0);
    });
  }, [filter, sort]);

  const chips: { id: FilterId; label: string }[] = [
    { id: 'all', label: lang === 'es' ? 'Todas' : 'All' },
    { id: 'gold', label: 'Gold (XAUUSD)' },
    { id: 'nasdaq', label: 'Nasdaq-100 (USTEC)' },
    { id: 'm15', label: 'M15' },
    { id: 'm30', label: 'M30' },
    { id: 'pf125', label: 'PF ≥ 1.25' },
  ];

  return (
    <>
      <CatalogNav />
      <main id="catalog" className="wrap">
        <section className="catalog-head">
          <div className="eyebrow">{t('catalog.eyebrow')}</div>
          <h1 style={{ fontSize: 'clamp(34px,5vw,56px)', letterSpacing: '-.06em', margin: '15px 0' }}>
            {t('catalog.title')}
          </h1>
          <p className="muted" style={{ fontSize: 16, lineHeight: 1.7, maxWidth: 760 }}>
            {t('catalog.body')}
          </p>
        </section>

        <section className="real-section" style={{ marginBottom: 42 }}>
          <div className="filter-bar">
            <div className="filter-chips" role="group" aria-label={lang === 'es' ? 'Filtros' : 'Filters'}>
              {chips.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`chip-btn ${filter === c.id ? 'active' : ''}`}
                  onClick={() => setFilter(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <div className="filter-controls">
              <select
                id="catalog-sort"
                name="sort"
                className="select"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortId)}
                aria-label={lang === 'es' ? 'Ordenar por' : 'Sort by'}
              >
                <option value="score">{lang === 'es' ? 'Ordenar: Score' : 'Sort: Score'}</option>
                <option value="pf">Profit Factor</option>
                <option value="wr">{lang === 'es' ? 'Tasa de acierto' : 'Win rate'}</option>
                <option value="trades">{lang === 'es' ? 'Operaciones' : 'Trades'}</option>
              </select>
              <button
                type="button"
                className={`chip-btn ${showCompare ? 'active' : ''}`}
                onClick={() => setShowCompare((v) => !v)}
              >
                {lang === 'es' ? 'Tabla comparativa' : 'Compare table'}
              </button>
            </div>
          </div>

          {showCompare && (
            <div className="compare-wrap">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>{lang === 'es' ? 'Estrategia' : 'Strategy'}</th>
                    <th>{lang === 'es' ? 'Activo / TF' : 'Asset / TF'}</th>
                    <th>Score</th>
                    <th>PF</th>
                    <th>{lang === 'es' ? 'Neto' : 'Net'}</th>
                    <th>Max DD</th>
                    <th>{lang === 'es' ? 'Trades' : 'Trades'}</th>
                    <th>{lang === 'es' ? 'Costes' : 'Costs'}</th>
                    <th>{lang === 'es' ? 'Riesgo' : 'Risk'}</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s) => {
                    const meta = STRATEGY_META[s.id];
                    const pts = s.performanceUnit === 'points';
                    const net = pts
                      ? fmtSignedPoints(s.metrics?.netPoints ?? 0)
                      : fmtSignedUsd(s.metrics?.netUsd ?? 0);
                    const dd = pts
                      ? fmtPoints(s.metrics?.maxDrawdownPoints ?? 0)
                      : fmtUsd(s.metrics?.maxDrawdownUsd ?? 0);
                    return (
                      <tr key={s.id}>
                        <td>
                          <Link
                            to="/strategies/$id"
                            params={{ id: s.id }}
                            style={{ color: 'var(--lime)', fontWeight: 700 }}
                          >
                            {s.name}
                          </Link>
                        </td>
                        <td className="mono">{s.instrument} · {meta?.timeframe ?? '—'}</td>
                        <td className="mono">{s.score?.value ?? '—'}</td>
                        <td className="mono">{(s.metrics?.profitFactor ?? 0).toFixed(2)}</td>
                        <td className="mono" style={{ color: 'var(--green)' }}>{net}</td>
                        <td className="mono" style={{ color: 'var(--amber)' }}>{dd}</td>
                        <td className="mono">{fmtNum(s.metrics?.trades ?? 0)}</td>
                        <td>{meta?.guardrails.costsBadge[lang] ?? '—'}</td>
                        <td>
                          {meta && (
                            <span className={`risk-pill ${meta.riskLevel === 'high' ? 'warn' : 'medium'}`}>
                              {meta.riskLabel[lang]}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="grid-3">
            {filtered.map((s) => (
              <PublicStrategyCard key={s.id} s={s} />
            ))}
          </div>
          {filtered.length === 0 && (
            <p className="muted" style={{ padding: '24px 0', textAlign: 'center' }}>
              {lang === 'es'
                ? 'Ninguna estrategia coincide con ese filtro.'
                : 'No strategies match that filter.'}
            </p>
          )}
        </section>

        {/* Honest Research Lab teaser for verified 3-year tick-by-tick candidates */}
        <section className="card" style={{ marginBottom: 70, borderColor: '#2b3847' }}>
          <div className="eyebrow">
            {lang === 'es'
              ? 'Laboratorio 3 años · Próximas incorporaciones (no a la venta aún)'
              : '3-Year Research Lab · Upcoming candidates (not listed for sale yet)'}
          </div>
          <h2 style={{ fontSize: 24, margin: '8px 0 6px' }}>
            {lang === 'es'
              ? 'Sistemas probados sobre ticks reales 2023–2026'
              : 'Systems tested on 2023–2026 real tick data'}
          </h2>
          <p className="muted" style={{ fontSize: 13.5, maxWidth: 780, lineHeight: 1.65 }}>
            {lang === 'es'
              ? 'Separados del catálogo publicado mientras pasan validación final y empaquetado MT5.'
              : 'Kept strictly separate from the live catalog while completing final validation and MT5 packaging.'}
          </p>
          <div className="lab-grid">
            {RESEARCH_LAB_PIPELINE.map((item) => (
              <div className="val-split-card" key={item.id}>
                <div className="card-top-row">
                  <strong>{item.name}</strong>
                  <span className={`risk-pill ${item.risk === 'high' ? 'warn' : 'safe'}`}>
                    {item.tag[lang]}
                  </span>
                </div>
                <div className="card-meta" style={{ marginBottom: 10 }}>
                  <span className="card-meta-item">{item.market}</span>
                  <span className="card-meta-sep">·</span>
                  <span className="card-meta-item">{item.period}</span>
                </div>
                <p className="muted" style={{ fontSize: 13, lineHeight: 1.6, margin: '0 0 12px' }}>
                  {item.summary[lang]}
                </p>
                <div className="mono" style={{ fontSize: 11.5, color: '#cbd5e1', display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                  <span>DEV PF: {item.devPf}</span>
                  <span style={{ color: 'var(--green)' }}>HOLD PF: {item.holdPf}</span>
                  <span>{item.trades}</span>
                  <span style={{ color: 'var(--muted)' }}>{item.costs}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export const Route = createFileRoute('/strategies/')({
  head: () => ({
    meta: [
      { title: 'Quantora — Strategy catalog' },
      { name: 'description', content: t('seo.catalogDescription') },
      { property: 'og:title', content: 'Quantora — Strategy catalog' },
      { property: 'og:description', content: t('seo.catalogDescription') },
    ],
  }),
  component: Catalog,
});
