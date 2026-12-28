/**
 * Clean TradingView-style illustrative SVG schematic showing HOW each strategy
 * operates at a glance (Entry -> Hard SL -> Trailing Activation -> Exit).
 * Always explicitly labeled as an illustrative diagram (never live candles).
 */
export function StrategySchematic({
  strategyId,
  lang,
}: {
  strategyId: string;
  lang: 'en' | 'es';
}) {
  const isGold = strategyId === 'first-triangle-gold-adaptive';
  const isStoch = strategyId === 'stochextreme-adaptive';

  if (isStoch) {
    return (
      <figure className="schematic-card">
        <div className="schematic-head">
          <span className="eyebrow" style={{ marginBottom: 0 }}>
            {lang === 'es' ? 'Esquema visual de entrada y salida' : 'Visual entry & exit schematic'}
          </span>
          <span className="risk-pill muted">
            {lang === 'es' ? 'Diagrama ilustrativo' : 'Illustrative diagram'}
          </span>
        </div>
        <svg viewBox="0 0 680 190" className="schematic-svg" role="img" aria-label="StochExtreme schematic">
          <rect width="680" height="190" rx="8" fill="#090e14" />
          {/* Oversold zone */}
          <rect x="20" y="135" width="640" height="36" fill="rgba(74,222,128,0.08)" />
          <line x1="20" y1="135" x2="660" y2="135" stroke="#4ade8044" strokeDasharray="4 4" />
          <text x="28" y="150" fontSize="10" fill="#4ade80" fontFamily="DM Mono, monospace">M30 STOCH EXTREME</text>
          {/* Overbought exit zone */}
          <rect x="20" y="20" width="640" height="32" fill="rgba(114,217,255,0.08)" />
          <line x1="20" y1="52" x2="660" y2="52" stroke="#72d9ff44" strokeDasharray="4 4" />
          <text x="28" y="39" fontSize="10" fill="#72d9ff" fontFamily="DM Mono, monospace">TARGET: K = 80 (BUY) / 20 (SELL)</text>
          {/* Price path */}
          <polyline
            fill="none"
            stroke="#c9ff5a"
            strokeWidth="2.5"
            strokeLinejoin="round"
            points="40,78 120,104 190,148 250,130 330,112 420,76 510,50 610,64"
          />
          {/* Stop line */}
          <line x1="230" y1="168" x2="430" y2="168" stroke="#ff7185" strokeWidth="1.5" strokeDasharray="4 3" />
          <text x="235" y="182" fontSize="10" fill="#ff7185" fontFamily="DM Mono, monospace">
            {lang === 'es' ? 'SL fijo: 100 pts' : 'Hard SL: 100 pts'}
          </text>
          {/* Markers */}
          <circle cx="190" cy="148" r="5" fill="#e0a860" />
          <text x="155" y="124" fontSize="10" fill="#e0a860" fontFamily="Manrope, sans-serif" fontWeight="700">
            1. {lang === 'es' ? 'Armado M30' : 'M30 Arm'}
          </text>
          <circle cx="250" cy="130" r="6" fill="#4ade80" stroke="#080b10" strokeWidth="2" />
          <text x="262" y="130" fontSize="10.5" fill="#4ade80" fontFamily="Manrope, sans-serif" fontWeight="700">
            2. {lang === 'es' ? 'Entrada M3' : 'M3 Confirm'}
          </text>
          <circle cx="510" cy="50" r="6" fill="#72d9ff" stroke="#080b10" strokeWidth="2" />
          <text x="480" y="72" fontSize="10.5" fill="#72d9ff" fontFamily="Manrope, sans-serif" fontWeight="700">
            3. {lang === 'es' ? 'Salida K=80' : 'Exit K=80'}
          </text>
        </svg>
        <figcaption className="schematic-cap">
          {lang === 'es'
            ? 'Busca extremos estocásticos en M30, confirma giro en M3, protege con stop fijo de 100 pts y cierra al volver al extremo opuesto.'
            : 'Waits for M30 stochastic extremes, confirms reversal on M3, protects with a 100-pt stop, and exits back at the opposite level.'}
        </figcaption>
      </figure>
    );
  }

  // Breakout triangle schematic (Gold M15 & USTEC M30)
  const slText = isGold ? '55 pts' : '200 pts';
  const trailText = isGold
    ? lang === 'es'
      ? 'Trailing: +60 / dist 25 pts'
      : 'Trail: +60 / dist 25 pts'
    : lang === 'es'
      ? 'Trailing adaptativo MFE'
      : 'Adaptive MFE trailing';
  const tf = isGold ? 'XAUUSD M15' : 'USTEC M30';

  return (
    <figure className="schematic-card">
      <div className="schematic-head">
        <span className="eyebrow" style={{ marginBottom: 0 }}>
          {lang === 'es' ? 'Esquema visual de entrada y salida' : 'Visual entry & exit schematic'}
        </span>
        <span className="risk-pill muted">
          {tf} · {lang === 'es' ? 'Diagrama ilustrativo' : 'Illustrative diagram'}
        </span>
      </div>
      <svg viewBox="0 0 680 190" className="schematic-svg" role="img" aria-label={`${tf} breakout schematic`}>
        <rect width="680" height="190" rx="8" fill="#090e14" />
        {/* Triangle consolidation lines */}
        <line x1="40" y1="78" x2="235" y2="108" stroke="#72d9ff55" strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1="40" y1="152" x2="235" y2="122" stroke="#72d9ff55" strokeWidth="1.5" strokeDasharray="4 4" />
        <text x="48" y="66" fontSize="10" fill="#72d9ff" fontFamily="DM Mono, monospace">
          {lang === 'es' ? 'COMPRESIÓN / TRIÁNGULO' : 'TRIANGLE COMPRESSION'}
        </text>
        {/* Hard SL zone */}
        <line x1="230" y1="158" x2="430" y2="158" stroke="#ff7185" strokeWidth="1.6" strokeDasharray="5 3" />
        <text x="234" y="174" fontSize="10" fill="#ff7185" fontFamily="DM Mono, monospace">
          Hard SL: {slText}
        </text>
        {/* Trailing line */}
        <polyline
          fill="none"
          stroke="#e0a860"
          strokeWidth="1.6"
          strokeDasharray="4 3"
          points="360,118 430,96 510,66 565,58"
        />
        <text x="366" y="135" fontSize="10" fill="#e0a860" fontFamily="DM Mono, monospace">
          {trailText}
        </text>
        {/* Simulated breakout path */}
        <polyline
          fill="none"
          stroke="#c9ff5a"
          strokeWidth="2.5"
          strokeLinejoin="round"
          points="45,120 95,88 140,136 185,104 225,120 265,98 340,78 415,52 505,36 565,58 625,84"
        />
        {/* Entry dot */}
        <circle cx="250" cy="107" r="6" fill="#4ade80" stroke="#080b10" strokeWidth="2" />
        <text x="220" y="92" fontSize="10.5" fill="#4ade80" fontFamily="Manrope, sans-serif" fontWeight="700">
          1. {lang === 'es' ? 'Entrada ruptura' : 'Breakout entry'}
        </text>
        {/* Trail activation dot */}
        <circle cx="385" cy="63" r="5" fill="#e0a860" stroke="#080b10" strokeWidth="2" />
        <text x="348" y="45" fontSize="10" fill="#e0a860" fontFamily="Manrope, sans-serif" fontWeight="700">
          2. {lang === 'es' ? 'Activa trailing' : 'Trail activates'}
        </text>
        {/* Exit dot */}
        <circle cx="565" cy="58" r="6" fill="#72d9ff" stroke="#080b10" strokeWidth="2" />
        <text x="530" y="38" fontSize="10.5" fill="#72d9ff" fontFamily="Manrope, sans-serif" fontWeight="700">
          3. {lang === 'es' ? 'Salida protegida' : 'Protected exit'}
        </text>
      </svg>
      <figcaption className="schematic-cap">
        {lang === 'es'
          ? `Entra en la primera señal de ruptura alternante (${tf}), fija stop duro (${slText}), protege el beneficio con trailing y cierra en retroceso o señal opuesta.`
          : `Enters on the first alternating breakout signal (${tf}), locks a hard stop (${slText}), trails winners, and exits on pullback or opposite signal.`}
      </figcaption>
    </figure>
  );
}
