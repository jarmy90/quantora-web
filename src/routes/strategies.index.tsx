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
      <main id="catalog" className="mql-page">
        <div className="wrap" style={{ paddingTop: 28, paddingBottom: 60 }}>
          <section className="mql-store-head" style={{ marginBottom: 18 }}>
            <div className="eyebrow" style={{ color: 'var(--mql-green)' }}>{t('catalog.eyebrow')}</div>
            <h1 className="mql-store-title" style={{ fontSize: 'clamp(28px,4vw,38px)', marginTop: 6 }}>
              {t('catalog.title')}
            </h1>
            <p className="mql-store-desc">{t('catalog.body')}</p>
          </section>

          <section className="mql-panel" style={{ marginBottom: 28 }}>
            <div className="filter-bar">
              <div className="filter-chips" role="group" aria-label={lang === 'es' ? 'Filtros' : 'Filters'}>
                {chips.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`mql-pill ${filter === c.id ? 'active' : ''}`}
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
                  className={`mql-pill ${showCompare ? 'active' : ''}`}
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
                      <th>Trades</th>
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
                              style={{ color: '#0b5cad', fontWeight: 700 }}
                            >
                              {s.name}
                            </Link>
                          </td>
                          <td className="mono">{s.instrument} · {meta?.timeframe ?? '—'}</td>
                          <td className="mono">{s.score?.value ?? '—'}</td>
                          <td className="mono">{(s.metrics?.profitFactor ?? 0).toFixed(2)}</td>
                          <td className="mono" style={{ color: '#0d8a3f', fontWeight: 700 }}>{net}</td>
                          <td className="mono" style={{ color: '#b45309' }}>{dd}</td>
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

            <div className="mql-grid">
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

          <section className="mql-panel">
            <div className="mql-row-head" style={{ marginBottom: 14 }}>
              <h2>
                <span>{lang === 'es' ? 'Laboratorio 3 años · Ticks reales 2023–2026' : '3-Year Research Lab · 2023–2026 Real Ticks'}</span>{' '}
                <span className="mql-lab-badge">
                  {lang === 'es' ? 'No a la venta aún' : 'Not listed for sale yet'}
                </span>
              </h2>
            </div>
            <div className="mql-grid">
              {RESEARCH_LAB_PIPELINE.map((item) => (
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
                        <strong className={Number(item.devPf) >= 1.25 ? 'is-good' : 'is-warn'}>{item.devPf}</strong>
                      </div>
                      <div>
                        <small>HOLD PF</small>
                        <strong className={Number(item.holdPf) >= 1.25 ? 'is-good' : Number(item.holdPf) >= 1 ? 'is-warn' : 'is-bad'}>{item.holdPf}</strong>
                      </div>
                      <div>
                        <small>FWD</small>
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
        </div>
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
