import { createFileRoute, Link } from '@tanstack/react-router';
import { publicStrategies } from '../catalog';
import { EquitySpark, PublicStrategyCard } from '../components/PublicStrategyCard';
import { STRATEGY_META } from '../data/strategyMeta';
import { fmtNum, fmtSignedPoints, fmtSignedUsd } from '../format';
import { t } from '../i18n';
import { getActiveLocale, toTag } from '../i18n/locale';
import { Nav } from '../components/Nav';
import { Footer } from '../components/Footer';
import '../styles/app.css';

function Home() {
  const lang = toTag(getActiveLocale()) === 'es' ? 'es' : 'en';
  const flagship =
    publicStrategies.find((s) => s.id === 'first-triangle-gold-adaptive') ?? publicStrategies[0];
  const flagMeta = flagship ? STRATEGY_META[flagship.id] : undefined;
  const flagCurve = flagship?.equity?.points.map((p) => p.equity) ?? [];
  const flagPoints = flagship?.performanceUnit === 'points';
  const flagNet = flagPoints
    ? fmtSignedPoints(flagship?.metrics?.netPoints ?? 0)
    : fmtSignedUsd(flagship?.metrics?.netUsd ?? 0);

  return (
    <>
      <Nav />
      <main>
        <section className="wrap hero">
          <div className="hero-split">
            <div>
              <div className="eyebrow">{t('home.eyebrow')}</div>
              <h1>
                {t('home.heroTitle')}
                <br />
                <span style={{ color: 'var(--lime)' }}>{t('home.heroAccent')}</span>
              </h1>
              <p className="hero-body">{t('home.heroBody')}</p>
              <div className="actions">
                <Link className="btn primary" to="/strategies">
                  {t('home.browse')}
                </Link>
                <a className="btn" href="#validation-standard">
                  {t('home.seeHow')}
                </a>
                <Link className="btn btn-tertiary" to="/how-to-install">
                  {t('nav.install')}
                </Link>
              </div>
            </div>

            {flagship && (
              <Link
                to="/strategies/$id"
                params={{ id: flagship.id }}
                className="hero-preview-card"
                aria-label={flagship.name}
              >
                <div className="hero-preview-top">
                  <div>
                    <div className="eyebrow" style={{ marginBottom: 4 }}>
                      {lang === 'es' ? 'Estrategia destacada' : 'Featured strategy'}
                    </div>
                    <strong style={{ fontSize: 19 }}>{flagship.name}</strong>
                    <div className="tag" style={{ marginTop: 3 }}>
                      {flagship.instrument} · {flagMeta?.timeframe ?? 'M15'} ·{' '}
                      {flagMeta?.style[lang] ?? ''}
                    </div>
                  </div>
                  <span className="risk-pill safe">
                    {lang === 'es' ? 'SL fijo · Sin grid' : 'Hard SL · No Grid'}
                  </span>
                </div>

                <EquitySpark points={flagCurve} id="hero-flagship" />

                <div className="hero-preview-stats">
                  <div>
                    <small>{t('detail.netResult')}</small>
                    <strong style={{ color: 'var(--green)', whiteSpace: 'nowrap' }}>{flagNet}</strong>
                  </div>
                  <div>
                    <small>Profit Factor</small>
                    <strong style={{ color: 'var(--lime)' }}>
                      {(flagship.metrics?.profitFactor ?? 0).toFixed(2)}
                    </strong>
                  </div>
                  <div>
                    <small>{t('detail.totalTrades')}</small>
                    <strong>{fmtNum(flagship.metrics?.trades ?? 0)}</strong>
                  </div>
                </div>
                <div style={{ marginTop: 12, fontSize: 12, color: 'var(--cyan)', fontWeight: 700 }}>
                  {lang === 'es'
                    ? 'Ver curva, drawdown y validación IS/OOS/WF →'
                    : 'Inspect equity, drawdown & IS/OOS/WF →'}
                </div>
              </Link>
            )}
          </div>

          <div className="fact-band">
            <div className="fact-item">
              <span className="fact-dot" aria-hidden="true" />
              <span>{t('home.fact1')}</span>
            </div>
            <div className="fact-item">
              <span className="fact-dot" aria-hidden="true" />
              <span>{lang === 'es' ? 'Validación IS / OOS / Walk-Forward' : 'IS / OOS / Walk-Forward checks'}</span>
            </div>
            <div className="fact-item">
              <span className="fact-dot" aria-hidden="true" />
              <span>{t('home.fact3')}</span>
            </div>
            <div className="fact-item">
              <span className="fact-dot" aria-hidden="true" />
              <span>{t('home.fact4')}</span>
            </div>
          </div>
        </section>

        {publicStrategies.length > 0 && (
          <section id="catalog" className="section wrap">
            <div className="eyebrow">{t('home.realStrategies')}</div>
            <h2>{t('catalog.title')}</h2>
            <p className="section-intro">{t('home.realStrategiesBody')}</p>
            <div className="grid-3" style={{ marginTop: 25 }}>
              {publicStrategies.map((s) => (
                <PublicStrategyCard key={s.id} s={s} />
              ))}
            </div>
            <div style={{ marginTop: 24 }}>
              <Link className="btn primary" to="/strategies">
                {t('home.compare')} →
              </Link>
            </div>
          </section>
        )}

        <section id="validation-standard" className="section wrap">
          <div className="eyebrow">
            {lang === 'es' ? 'Nuestro estándar de validación' : 'Our validation standard'}
          </div>
          <h2>
            {lang === 'es'
              ? 'Tres pruebas transparentes antes de confiar en un bot.'
              : 'Three transparent checks before trusting any bot.'}
          </h2>
          <p className="section-intro">
            {lang === 'es'
              ? 'No escondemos los tramos flojos ni el sobreajuste. Mostramos exactamente cómo se comporta cada Expert Advisor fuera de muestra.'
              : 'We never hide weak periods or curve-fitting. Every Expert Advisor exposes how it behaves out of sample.'}
          </p>
          <div className="steps" style={{ marginTop: 28 }}>
            <div className="card">
              <div className="step-num mono">01</div>
              <h3>{lang === 'es' ? 'Backtest de 3 años' : '3-Year Backtest'}</h3>
              <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.65 }}>
                {lang === 'es'
                  ? 'Probamos en múltiples regímenes de mercado (alcista, bajista y lateral) usando ticks reales y costes transparentes.'
                  : 'Tested across bull, bear and sideways regimes using real ticks and transparent cost disclosures.'}
              </p>
            </div>
            <div className="card">
              <div className="step-num mono">02</div>
              <h3>In-Sample / Out-of-Sample</h3>
              <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.65 }}>
                {lang === 'es'
                  ? 'Separamos el 60% inicial (desarrollo) del 40% final (no visto) para detectar si un resultado fue casualidad.'
                  : 'We split the first 60% (development) from the unseen final 40% to catch lucky curve-fitting early.'}
              </p>
            </div>
            <div className="card">
              <div className="step-num mono">03</div>
              <h3>Walk-Forward</h3>
              <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.65 }}>
                {lang === 'es'
                  ? 'Dividimos la curva en ventanas sucesivas para comprobar si el sistema es consistente a lo largo del tiempo.'
                  : 'We check rolling chronological windows so consistency matters more than one outlier month.'}
              </p>
            </div>
          </div>
          <div className="workflow-close">
            <p>{t('home.workflowClose')}</p>
          </div>
        </section>

        <section className="section wrap easy-home">
          <div className="eyebrow">{t('easy.homeEyebrow')}</div>
          <h2>{t('easy.homeTitle')}</h2>
          <p className="section-intro">{t('easy.homeBody')}</p>
          <div className="steps" style={{ marginTop: 28 }}>
            {[
              ['01', 'easy.homeStep1', 'easy.downloadTitle'],
              ['02', 'easy.homeStep2', 'easy.installTitle'],
              ['03', 'easy.homeStep3', 'easy.testTitle'],
            ].map(([n, title, body]) => (
              <div className="card easy-step-card" key={n}>
                <div className="step-num mono">{n}</div>
                <h3 style={{ fontSize: 17, margin: '10px 0 4px' }}>
                  {t(title as Parameters<typeof t>[0])}
                </h3>
                <p className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>
                  {t(body as Parameters<typeof t>[0])}
                </p>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 22 }}>
            <Link className="btn primary" to="/how-to-install">
              {t('easy.homeCta')} →
            </Link>
          </div>
        </section>

        <section id="trust" className="section wrap">
          <div className="card" style={{ borderColor: '#34472a', background: '#101710' }}>
            <div className="eyebrow">{t('trust.eyebrow')}</div>
            <h2 style={{ fontSize: 24 }}>{t('trust.title')}</h2>
            <p className="muted" style={{ maxWidth: 760, lineHeight: 1.7 }}>
              {t('trust.body')}
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'Quantora — Expert Advisors you can understand' },
      { name: 'description', content: t('seo.homeDescription') },
      { property: 'og:title', content: 'Quantora — Expert Advisors you can understand' },
      { property: 'og:description', content: t('seo.homeDescription') },
    ],
  }),
  component: Home,
});
