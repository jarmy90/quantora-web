import { createFileRoute, Link } from '@tanstack/react-router';
import { Nav } from '../components/Nav';
import { Footer } from '../components/Footer';
import { getActiveLocale, toTag } from '../i18n/locale';
import '../styles/app.css';

function SubmitEA() {
  const lang = toTag(getActiveLocale()) === 'es' ? 'es' : 'en';
  return (
    <>
      <Nav />
      <main className="wrap" style={{ paddingTop: 42, paddingBottom: 72 }}>
        <section style={{ maxWidth: 820 }}>
          <div className="eyebrow">
            {lang === 'es' ? 'Marketplace para desarrolladores MT5' : 'MT5 Developer Marketplace'}
          </div>
          <h1 style={{ fontSize: 'clamp(34px,5vw,54px)', letterSpacing: '-.05em', margin: '12px 0' }}>
            {lang === 'es'
              ? 'Publica tu Expert Advisor en Quantora.'
              : 'List your Expert Advisor on Quantora.'}
          </h1>
          <p className="muted" style={{ fontSize: 16, lineHeight: 1.7 }}>
            {lang === 'es'
              ? 'Tú creas el bot en MQL5. Nosotros lo validamos de forma independiente (backtest 3 años, In-Sample / Out-of-Sample y Walk-Forward), lo presentamos con claridad visual estilo TradingView y gestionamos licencias, alquileres y soporte de instalación.'
              : 'You build the MQL5 bot. We run independent validation (3-year history, In-Sample / Out-of-Sample & Walk-Forward), present it with TradingView-grade visual clarity, and handle licensing, rentals and onboarding.'}
          </p>
        </section>

        <section className="steps" style={{ marginTop: 32 }}>
          <div className="card">
            <div className="step-num mono">80% / 20%</div>
            <h3>{lang === 'es' ? 'Comisión competitiva' : 'MQL5-aligned revenue share'}</h3>
            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.65 }}>
              {lang === 'es'
                ? 'Modelo alineado con MQL5 Market: 80% para el autor y 20% de comisión de plataforma por cada venta o alquiler.'
                : 'Aligned with MQL5 Market: authors keep 80%, Quantora takes a 20% marketplace commission on sales and rentals.'}
            </p>
          </div>
          <div className="card">
            <div className="step-num mono">3Y · IS/OOS · WF</div>
            <h3>{lang === 'es' ? 'Auditoría honesta' : 'Honest validation'}</h3>
            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.65 }}>
              {lang === 'es'
                ? 'Aceptamos distintos estilos (scalping, ruptura, reversión e incluso martingala si se etiqueta claramente). Mínimo orientativo: PF ≥ 1,25.'
                : 'Multiple styles accepted (scalping, breakout, mean reversion, even capped martingale with clear risk labels). Target threshold: PF ≥ 1.25.'}
            </p>
          </div>
          <div className="card">
            <div className="step-num mono">7D HOLD</div>
            <h3>{lang === 'es' ? 'Protección antifraude' : 'Fraud protection & payouts'}</h3>
            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.65 }}>
              {lang === 'es'
                ? 'Ventana de retención de 7 días para control antifraude y verificación técnica antes de liquidar cada venta.'
                : '7-day hold window for verification and refund protection before author payouts settle.'}
            </p>
          </div>
        </section>

        <section className="card" style={{ marginTop: 28 }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>
            {lang === 'es' ? 'Qué revisamos antes de publicar' : 'What we require before listing'}
          </div>
          <ul className="rule-list">
            <li>
              {lang === 'es'
                ? 'Binario .ex5 compilado sin errores en MetaTrader 5 (+ preset .set recomendado).'
                : 'Clean compiled MT5 .ex5 binary (+ recommended .set preset file).'}
            </li>
            <li>
              {lang === 'es'
                ? 'Reglas claras en lenguaje humano: activo, timeframe, horario, stop loss y uso o no de grid/martingala.'
                : 'Plain-language rules: instrument, timeframe, session, stop loss, and explicit grid/martingale disclosure.'}
            </li>
            <li>
              {lang === 'es'
                ? 'Resultado reproducible en backtest con ticks reales y costes explícitos (spread/comisión).'
                : 'Reproducible real-tick backtest results with transparent spread and commission disclosure.'}
            </li>
            <li>
              {lang === 'es'
                ? 'Demo gratuita para el Strategy Tester de MT5 para que el comprador pruebe antes de pagar.'
                : 'Free Strategy Tester demo so buyers can verify behavior inside MT5 before purchasing.'}
            </li>
          </ul>
          <div className="actions" style={{ marginTop: 22 }}>
            <Link className="btn primary" to="/register" search={{ returnTo: '/submit-ea' } as never}>
              {lang === 'es' ? 'Crear cuenta y apuntarme como autor' : 'Create account for author access'}
            </Link>
            <Link className="btn" to="/strategies">
              {lang === 'es' ? 'Ver catálogo publicado' : 'Browse published catalog'}
            </Link>
          </div>
          <p className="mono research-note">
            {lang === 'es'
              ? 'El portal de carga de bots externos se abrirá junto con la fase de pagos en vivo. Hoy no se recogen archivos ni comisiones todavía.'
              : 'External bot uploads open alongside live checkout. No binaries or fees are collected yet.'}
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}

export const Route = createFileRoute('/submit-ea')({
  head: () => ({
    meta: [
      { title: 'Submit Your MT5 Expert Advisor — Quantora' },
      {
        name: 'description',
        content:
          'Publish and monetize your MetaTrader 5 Expert Advisor on Quantora with independent 3-year IS/OOS/Walk-Forward validation and an 80/20 author split.',
      },
    ],
  }),
  component: SubmitEA,
});
