import { useEffect, useState, type FormEvent } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Nav } from '../components/Nav';
import { Footer } from '../components/Footer';
import { getAuthStatus } from '../domain/auth/server';
import { submitEaRequest } from '../domain/submissions/server';
import { getActiveLocale, toTag } from '../i18n/locale';
import '../styles/app.css';

function SubmitEA() {
  const lang = toTag(getActiveLocale()) === 'es' ? 'es' : 'en';
  const es = lang === 'es';

  const [email, setEmail] = useState('');
  const [developerName, setDeveloperName] = useState('');
  const [eaName, setEaName] = useState('');
  const [symbols, setSymbols] = useState('');
  const [timeframe, setTimeframe] = useState('');
  const [usesMartingaleOrGrid, setUsesMartingaleOrGrid] = useState(false);
  const [description, setDescription] = useState('');
  const [backtestUrl, setBacktestUrl] = useState('');
  const [website, setWebsite] = useState(''); // honeypot

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    getAuthStatus()
      .then((res) => {
        if (!active || !res.user) return;
        if (res.user.email) setEmail((prev) => prev || res.user?.email || '');
        if (res.user.displayName) setDeveloperName((prev) => prev || res.user?.displayName || '');
      })
      .catch(() => {
        // Optional autofill only.
      });
    return () => {
      active = false;
    };
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const result = await submitEaRequest({
        data: {
          email,
          developerName,
          eaName,
          symbols,
          timeframe,
          usesMartingaleOrGrid,
          description,
          backtestUrl,
          website,
        },
      });
      if (!result.ok) {
        setError(result.message);
      } else {
        setSubmitted(true);
      }
    } catch {
      setError(
        es
          ? 'No se pudo enviar la solicitud. Comprueba tu conexión e inténtalo de nuevo.'
          : 'Could not submit your request. Check your connection and try again.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Nav />
      <main className="wrap" style={{ paddingTop: 42, paddingBottom: 72 }}>
        <section style={{ maxWidth: 820 }}>
          <div className="eyebrow">
            {es ? 'Marketplace para desarrolladores MT5' : 'MT5 Developer Marketplace'}
          </div>
          <h1 style={{ fontSize: 'clamp(34px,5vw,54px)', letterSpacing: '-.05em', margin: '12px 0' }}>
            {es ? 'Publica tu Expert Advisor en Quantora.' : 'List your Expert Advisor on Quantora.'}
          </h1>
          <p className="muted" style={{ fontSize: 16, lineHeight: 1.7 }}>
            {es
              ? 'Tú creas el bot en MQL5. Nosotros lo validamos de forma independiente (backtest 3 años, In-Sample / Out-of-Sample y Walk-Forward), lo presentamos con claridad visual estilo TradingView y gestionamos licencias, alquileres y soporte de instalación.'
              : 'You build the MQL5 bot. We run independent validation (3-year history, In-Sample / Out-of-Sample & Walk-Forward), present it with TradingView-grade visual clarity, and handle licensing, rentals and onboarding.'}
          </p>
        </section>

        <section className="steps" style={{ marginTop: 32 }}>
          <div className="card">
            <div className="step-num mono">80% / 20%</div>
            <h3>{es ? 'Comisión competitiva' : 'MQL5-aligned revenue share'}</h3>
            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.65 }}>
              {es
                ? 'Modelo alineado con MQL5 Market: 80% para el autor y 20% de comisión de plataforma por cada venta o alquiler.'
                : 'Aligned with MQL5 Market: authors keep 80%, Quantora takes a 20% marketplace commission on sales and rentals.'}
            </p>
          </div>
          <div className="card">
            <div className="step-num mono">3Y · IS/OOS · WF</div>
            <h3>{es ? 'Auditoría honesta' : 'Honest validation'}</h3>
            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.65 }}>
              {es
                ? 'Aceptamos distintos estilos (scalping, ruptura, reversión e incluso martingala si se etiqueta claramente). Mínimo orientativo: PF ≥ 1,25.'
                : 'Multiple styles accepted (scalping, breakout, mean reversion, even capped martingale with clear risk labels). Target threshold: PF ≥ 1.25.'}
            </p>
          </div>
          <div className="card">
            <div className="step-num mono">7D HOLD</div>
            <h3>{es ? 'Protección antifraude' : 'Fraud protection & payouts'}</h3>
            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.65 }}>
              {es
                ? 'Ventana de retención de 7 días para control antifraude y verificación técnica antes de liquidar cada venta.'
                : '7-day hold window for verification and refund protection before author payouts settle.'}
            </p>
          </div>
        </section>

        <section className="card" style={{ marginTop: 28 }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>
            {es ? 'Qué revisamos antes de publicar' : 'What we require before listing'}
          </div>
          <ul className="rule-list">
            <li>
              {es
                ? 'Binario .ex5 compilado sin errores en MetaTrader 5 (+ preset .set recomendado).'
                : 'Clean compiled MT5 .ex5 binary (+ recommended .set preset file).'}
            </li>
            <li>
              {es
                ? 'Reglas claras en lenguaje humano: activo, timeframe, horario, stop loss y uso o no de grid/martingala.'
                : 'Plain-language rules: instrument, timeframe, session, stop loss, and explicit grid/martingale disclosure.'}
            </li>
            <li>
              {es
                ? 'Resultado reproducible en backtest con ticks reales y costes explícitos (spread/comisión).'
                : 'Reproducible real-tick backtest results with transparent spread and commission disclosure.'}
            </li>
            <li>
              {es
                ? 'Demo gratuita para el Strategy Tester de MT5 para que el comprador pruebe antes de pagar.'
                : 'Free Strategy Tester demo so buyers can verify behavior inside MT5 before purchasing.'}
            </li>
          </ul>
        </section>

        <section className="card" id="submit-ea-form" style={{ marginTop: 28, maxWidth: 760 }}>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            {es ? 'Enviar solicitud de revisión' : 'Submit EA for review'}
          </div>
          <h2 style={{ marginTop: 4, marginBottom: 8 }}>
            {es ? 'Cuéntanos sobre tu Expert Advisor' : 'Tell us about your Expert Advisor'}
          </h2>
          <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.6, marginBottom: 18 }}>
            {es
              ? 'No subas archivos .ex5 ni código aquí: si encaja en una primera revisión, te pediremos el binario compilado por email.'
              : 'Do not upload .ex5 binaries or source code here: after initial review, we will request the compiled file by email.'}
          </p>

          {submitted ? (
            <div className="auth-success" role="status" aria-live="polite" style={{ padding: 18 }}>
              <strong>
                {es
                  ? 'Recibido — revisaremos tu EA en 5 días laborables.'
                  : 'Received — we will review your EA within 5 business days.'}
              </strong>
              <p style={{ marginTop: 8, marginBottom: 14, fontSize: 13.5 }}>
                {es
                  ? `Te escribiremos a ${email} si necesitamos el archivo .ex5 y el preset para reproducir el backtest.`
                  : `We will follow up at ${email} to request the .ex5 binary and preset for independent verification.`}
              </p>
              <div className="actions">
                <Link className="btn primary" to="/strategies">
                  {es ? 'Ver catálogo publicado' : 'Browse published catalog'}
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate>
              {/* Honeypot field — hidden from humans */}
              <div
                aria-hidden="true"
                style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}
              >
                <label htmlFor="ea-website">Website</label>
                <input
                  id="ea-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="ea-email">{es ? 'Email de contacto *' : 'Contact email *'}</label>
                <input
                  id="ea-email"
                  className="auth-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="developer@domain.com"
                />
              </div>

              <div className="auth-field">
                <label htmlFor="ea-dev">{es ? 'Nombre o alias del autor (opcional)' : 'Developer name / alias (optional)'}</label>
                <input
                  id="ea-dev"
                  className="auth-input"
                  type="text"
                  maxLength={120}
                  value={developerName}
                  onChange={(e) => setDeveloperName(e.target.value)}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="ea-name">{es ? 'Nombre del Expert Advisor *' : 'Expert Advisor name *'}</label>
                <input
                  id="ea-name"
                  className="auth-input"
                  type="text"
                  required
                  maxLength={140}
                  value={eaName}
                  onChange={(e) => setEaName(e.target.value)}
                  placeholder={es ? 'Ej.: Gold Breakout M15' : 'e.g. Gold Breakout M15'}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
                <div className="auth-field">
                  <label htmlFor="ea-symbols">{es ? 'Símbolos (opcional)' : 'Symbols (optional)'}</label>
                  <input
                    id="ea-symbols"
                    className="auth-input"
                    type="text"
                    maxLength={120}
                    value={symbols}
                    onChange={(e) => setSymbols(e.target.value)}
                    placeholder="XAUUSD, USTEC, EURUSD"
                  />
                </div>
                <div className="auth-field">
                  <label htmlFor="ea-tf">{es ? 'Timeframe (opcional)' : 'Timeframe (optional)'}</label>
                  <input
                    id="ea-tf"
                    className="auth-input"
                    type="text"
                    maxLength={60}
                    value={timeframe}
                    onChange={(e) => setTimeframe(e.target.value)}
                    placeholder="M15, M30, H1"
                  />
                </div>
              </div>

              <div className="auth-field" style={{ marginTop: 4 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={usesMartingaleOrGrid}
                    onChange={(e) => setUsesMartingaleOrGrid(e.target.checked)}
                  />
                  <span>
                    {es
                      ? '¿Usa martingala o grid? (Debemos etiquetar el riesgo claramente)'
                      : 'Uses martingale or grid? (Required for transparent risk labeling)'}
                  </span>
                </label>
              </div>

              <div className="auth-field">
                <label htmlFor="ea-desc">{es ? 'Descripción y reglas básicas *' : 'Description & core rules *'}</label>
                <textarea
                  id="ea-desc"
                  className="auth-input"
                  rows={5}
                  required
                  maxLength={4000}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    es
                      ? 'Lógica de entrada, stop loss, trailing, horario y costes aplicados en tu backtest.'
                      : 'Entry logic, stop loss, trailing rules, session window, and backtest costs applied.'
                  }
                />
                <p className="auth-hint">{description.length} / 4000</p>
              </div>

              <div className="auth-field">
                <label htmlFor="ea-url">{es ? 'Enlace al informe de backtest (opcional)' : 'Backtest report link (optional)'}</label>
                <input
                  id="ea-url"
                  className="auth-input"
                  type="url"
                  maxLength={500}
                  value={backtestUrl}
                  onChange={(e) => setBacktestUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>

              {error && (
                <p className="auth-error" role="alert" aria-live="assertive">
                  {error}
                </p>
              )}

              <div className="auth-actions" style={{ marginTop: 14 }}>
                <button type="submit" className="btn primary auth-submit" disabled={busy}>
                  {busy
                    ? es
                      ? 'Enviando…'
                      : 'Submitting…'
                    : es
                      ? 'Enviar solicitud de publicación'
                      : 'Submit EA for review'}
                </button>
                <Link className="btn" to="/strategies">
                  {es ? 'Ver catálogo publicado' : 'Browse published catalog'}
                </Link>
              </div>
              <p className="mono research-note">
                {es
                  ? 'No se cobran comisiones ni se recogen archivos .ex5 hasta completar la revisión técnica.'
                  : 'No fees or .ex5 binaries are collected until initial technical review is complete.'}
              </p>
            </form>
          )}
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
