import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { getCommercialCatalog } from '../commercial/server';
import { CheckoutCtas } from '../components/CheckoutCtas';
import { BUYOUT_PRICE_EUR, RENTAL_TIERS, RESEARCH_LAB_PIPELINE } from '../data/strategyMeta';
import labCurvesRaw from '../data/labCurves.json';
import { InteractiveEquityDrawdownChart } from '../components/AnalyticsCharts';
import { getActiveLocale, toTag } from '../i18n/locale';
import { Nav } from '../components/Nav';
import { Footer } from '../components/Footer';
import '../styles/app.css';

type LabCurve = {
  points: { t: string; eq: number; dd: number }[];
  net: number;
  max_dd: number;
  monthly: { month: string; net: number }[];
  unit: string;
  pos_months: number;
  total_months: number;
};

const LAB_CURVES = labCurvesRaw as Record<string, LabCurve>;

function LabDetail() {
  const { id } = Route.useParams();
  const lang = toTag(getActiveLocale()) === 'es' ? 'es' : 'en';
  const item = RESEARCH_LAB_PIPELINE.find((x) => x.id === id);
  const [canCheckout, setCanCheckout] = useState(false);
  const [stripeMode, setStripeMode] = useState<'live' | 'test' | 'unconfigured'>('unconfigured');
  const [checked, setChecked] = useState(false);

  if (item && item.status !== 'rejected' && item.eaBinary && !checked) {
    setChecked(true);
    void (async () => {
      try {
        const catalog = await getCommercialCatalog();
        const entry = catalog.products.find((p) => p.productId === item.id);
        setStripeMode(catalog.stripeMode);
        if (catalog.flags.paymentsEnabled && entry?.availability.canStartCheckout) {
          setCanCheckout(true);
        }
      } catch {
        // Keep preview state if server check fails
      }
    })();
  }

  if (!item) {
    return (
      <>
        <Nav />
        <main className="wrap" style={{ padding: '80px 0', textAlign: 'center' }}>
          <h1>{lang === 'es' ? 'Informe no encontrado' : 'Lab report not found'}</h1>
          <Link to="/" className="btn primary" style={{ marginTop: 16 }}>
            {lang === 'es' ? 'Volver al Market' : 'Back to Market'}
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  const curve = LAB_CURVES[item.id];
  const statusClass =
    item.status === 'verified' ? 'safe' : item.status === 'rejected' ? 'warn' : 'medium';

  const chartPoints = curve
    ? curve.points.map((p) => ({
        timestamp: `${p.t}T00:00:00Z`,
        equity: p.eq,
        drawdown: p.dd,
      }))
    : [];

  return (
    <>
      <Nav />
      <main className="mql-page">
        <div className="wrap" style={{ paddingTop: 22, paddingBottom: 60 }}>
          <Link to="/" className="muted" style={{ fontSize: 13 }}>
            ← {lang === 'es' ? 'Volver al Market' : 'Back to Market'}
          </Link>

          <div className="mql-detail-head" style={{ marginTop: 14 }}>
            <div className="mql-detail-cover">
              <img src={item.coverImage} alt={item.name} />
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 8 }}>
                <span className="badge">{item.market}</span>
                <span className="tf-chip">{item.timeframe}</span>
                <span className={`risk-pill ${statusClass}`}>{item.statusLabel[lang]}</span>
                <span className={`risk-pill ${item.noMartingale ? 'safe' : 'warn'}`}>{item.tag[lang]}</span>
                {item.eaBinary && <span className="mono risk-pill muted">{item.eaBinary}</span>}
              </div>
              <h1 style={{ fontSize: 'clamp(26px,4vw,40px)', letterSpacing: '-.04em', margin: '0 0 8px' }}>
                {item.name}
              </h1>
              <p className="muted" style={{ fontSize: 14.5, lineHeight: 1.65, margin: 0, maxWidth: 820 }}>
                {item.verdict[lang]}
              </p>
              <div className="mono" style={{ fontSize: 11.5, color: '#64748b', marginTop: 8 }}>
                {item.period[lang]} · {item.costs[lang]}
              </div>
            </div>
          </div>

          <div
            className="monitor-strip"
            style={
              item.status === 'rejected'
                ? { background: '#fef2f2', borderColor: '#fca5a5', color: '#991b1b' }
                : undefined
            }
          >
            <strong>
              {item.status === 'rejected'
                ? lang === 'es'
                  ? 'ARCHIVO DE TRANSPARENCIA — NO ESTÁ A LA VENTA'
                  : 'TRANSPARENCY ARCHIVE — NOT FOR SALE'
                : item.status !== 'rejected' && item.eaBinary
                  ? lang === 'es'
                    ? 'BINARIO .EX5 COMPILADO Y AUDITADO (3 AÑOS REAL-TICK)'
                    : 'VERIFIED .EX5 BINARY — 3-YEAR REAL-TICK AUDIT'
                  : lang === 'es'
                    ? 'LABORATORIO 3 AÑOS — PREVIEW DE VALIDACIÓN'
                    : '3-YEAR RESEARCH LAB — PREVIEW ONLY'}
            </strong>
            <span>
              {item.status === 'rejected'
                ? lang === 'es'
                  ? 'Publicamos también las estrategias que fallaron fuera de muestra.'
                  : 'We transparently publish strategies that failed out-of-sample checks.'
                : item.status !== 'rejected' && item.eaBinary
                  ? canCheckout
                    ? lang === 'es'
                      ? 'Checkout Stripe activo con entrega protegida en /account. Empieza siempre en cuenta demo.'
                      : 'Stripe checkout active with protected .ex5 delivery in /account. Always test on demo first.'
                    : lang === 'es'
                      ? 'El archivo compilado .ex5 ya está listo en bóveda privada; activación comercial final de cobros en curso.'
                      : 'Compiled .ex5 binary is stored in our private vault; final live billing activation in progress.'
                  : lang === 'es'
                    ? 'Aún no está a la venta; pasa por empaquetado MT5 y forward demo antes de comercializarse.'
                    : 'Not yet listed for checkout; completing MT5 packaging and demo forward first.'}
            </span>
          </div>

          {item.status !== 'rejected' && item.eaBinary && (
            <section className="mql-panel" style={{ marginTop: 18 }} aria-label="License and access">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 320px' }}>
                  <div className="eyebrow" style={{ marginBottom: 6 }}>
                    {lang === 'es' ? 'Licencia y descarga MT5' : 'MT5 License & Protected Download'}
                  </div>
                  <h2 style={{ fontSize: 22, margin: '0 0 6px' }}>
                    {lang === 'es'
                      ? `€${RENTAL_TIERS[0].priceEur}/mes alquiler · €${BUYOUT_PRICE_EUR} compra única`
                      : `€${RENTAL_TIERS[0].priceEur}/mo rental · €${BUYOUT_PRICE_EUR} lifetime license`}
                  </h2>
                  <p className="muted" style={{ fontSize: 13.5, margin: 0, lineHeight: 1.6 }}>
                    {lang === 'es'
                      ? 'Entrega instantánea del binario .ex5 mediante enlace firmado de 5 minutos en /account tras la confirmación del webhook de Stripe. Sin permanencia en alquiler.'
                      : 'Protected .ex5 download via 5-minute signed URL in /account immediately after Stripe webhook confirmation. Cancel monthly rental anytime.'}
                  </p>
                </div>
                <div style={{ flex: '0 1 340px', width: '100%' }}>
                  {canCheckout ? (
                    <CheckoutCtas productId={item.id} stripeMode={stripeMode} />
                  ) : (
                    <>
                      <Link
                        className="btn primary"
                        style={{ width: '100%', textAlign: 'center' }}
                        to="/register"
                        search={{ returnTo: `/lab/${item.id}` } as never}
                      >
                        {lang === 'es' ? 'Crear cuenta — Acceso inmediato' : 'Create account — Ready for launch'}
                      </Link>
                      <p className="mono" style={{ fontSize: 10.5, color: 'var(--muted)', margin: '8px 0 0' }}>
                        {lang === 'es'
                          ? 'SKU verificado con binario .ex5 en bóveda privada. Cobros reales pendientes de activación final.'
                          : 'Verified SKU with .ex5 binary in private vault. Live billing pending final activation.'}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* REAL IC MARKETS OHLC CHART */}
          <figure className="schematic-card" style={{ marginTop: 18 }}>
            <div className="schematic-head">
              <span className="eyebrow" style={{ marginBottom: 0 }}>
                {lang === 'es' ? 'Gráfico real de velas (OHLC IC Markets)' : 'Real OHLC Candlestick Setup (IC Markets)'}
              </span>
              <a
                href={item.chartImage}
                target="_blank"
                rel="noopener noreferrer"
                className="risk-pill muted"
              >
                {lang === 'es' ? 'Ampliar ↗' : 'Zoom ↗'}
              </a>
            </div>
            <a href={item.chartImage} target="_blank" rel="noopener noreferrer" style={{ display: 'block' }}>
              <img src={item.chartImage} alt={item.name} className="tv-real-chart-img" />
            </a>
            <figcaption className="schematic-cap">{item.summary[lang]}</figcaption>
          </figure>

          {/* VERIFIED DEV / HOLD / FWD TABLE */}
          <section className="mql-panel" style={{ marginTop: 18 }}>
            <div className="eyebrow" style={{ marginBottom: 10 }}>
              {lang === 'es' ? 'Resultados auditados (DEV vs HOLD vs FWD)' : 'Audited Metrics (DEV vs HOLD vs FWD)'}
            </div>
            <div className="compare-wrap compare-wrap-compact" style={{ marginBottom: 0 }}>
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>{lang === 'es' ? 'Métrica' : 'Metric'}</th>
                    <th>DEV</th>
                    <th>HOLD (OOS)</th>
                    <th>FORWARD</th>
                  </tr>
                </thead>
                <tbody>
                  {item.metricsTable.map((row) => (
                    <tr key={row.label.en}>
                      <td><strong>{row.label[lang]}</strong></td>
                      <td className="mono">{row.dev}</td>
                      <td className="mono" style={{ fontWeight: 700 }}>{row.hold}</td>
                      <td className="mono">{row.fwd}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* REAL INTERACTIVE EQUITY + DRAWDOWN CURVE (when CSV curve exists) */}
          {curve && chartPoints.length >= 2 && (
            <>
              <section className="mql-panel" style={{ marginTop: 18 }}>
                <div className="eyebrow" style={{ marginBottom: 10 }}>
                  {lang === 'es'
                    ? `Curva real acumulada (${curve.unit}) y Drawdown`
                    : `Actual Cumulative Curve (${curve.unit}) & Drawdown`}
                </div>
                <InteractiveEquityDrawdownChart
                  points={chartPoints}
                  unit={curve.unit === 'R' ? 'R' : 'points'}
                  lang={lang}
                />
                <p className="muted" style={{ fontSize: 12, marginTop: 10 }}>
                  {lang === 'es'
                    ? `Unidad: ${curve.unit} · Neto acumulado: ${curve.net > 0 ? '+' : ''}${curve.net} ${curve.unit} · Drawdown máx.: ${curve.max_dd} ${curve.unit} · ${curve.pos_months}/${curve.total_months} meses positivos.`
                    : `Unit: ${curve.unit} · Cumulative net: ${curve.net > 0 ? '+' : ''}${curve.net} ${curve.unit} · Max DD: ${curve.max_dd} ${curve.unit} · ${curve.pos_months}/${curve.total_months} positive months.`}
                </p>
              </section>

              <section className="mql-panel" style={{ marginTop: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
                  <div className="eyebrow" style={{ marginBottom: 0 }}>
                    {lang === 'es' ? 'Resultados mensuales reales' : 'Actual Monthly Returns'}
                  </div>
                  <span className="mono" style={{ fontSize: 11.5, color: '#64748b' }}>
                    {curve.pos_months}/{curve.total_months} {lang === 'es' ? 'meses positivos' : 'positive months'}
                  </span>
                </div>
                <div className="month-grid">
                  {curve.monthly.map((mo) => (
                    <div className={`month-cell ${mo.net > 0 ? 'pos' : mo.net < 0 ? 'neg' : 'flat'}`} key={mo.month}>
                      <span className="mono month-label">{mo.month}</span>
                      <strong className="mono">
                        {mo.net > 0 ? '+' : ''}{mo.net.toFixed(curve.unit === 'R' ? 2 : 0)} {curve.unit}
                      </strong>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* Rules & Risks side by side */}
          <div className="lab-grid" style={{ marginTop: 18 }}>
            <section className="mql-panel">
              <div className="eyebrow" style={{ marginBottom: 10 }}>
                {lang === 'es' ? 'Reglas simuladas (sin lookahead)' : 'Simulated Rules (No Lookahead)'}
              </div>
              <ul className="rule-list">
                {item.rules[lang].map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </section>
            <section className="mql-panel">
              <div className="eyebrow" style={{ marginBottom: 10, color: '#b45309' }}>
                {lang === 'es' ? 'Riesgos y limitaciones honestas' : 'Honest Risks & Limitations'}
              </div>
              <ul className="rule-list">
                {item.risks[lang].map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

export const Route = createFileRoute('/lab/$id')({
  head: ({ match }) => {
    const item = RESEARCH_LAB_PIPELINE.find((x) => x.id === match.params.id);
    const title = item ? `${item.name} — Quantora 3Y Lab` : 'Quantora 3Y Lab';
    return {
      meta: [
        { title },
        { name: 'description', content: item ? item.summary.en : '3-Year real-tick Quantora MT5 research report.' },
      ],
    };
  },
  component: LabDetail,
});
