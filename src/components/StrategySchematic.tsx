/**
 * Real IC Markets OHLC TradingView-style candlestick chart display.
 * Replaces the legacy SVG polyline diagram with high-DPI real market bars
 * rendered straight from `cache/bars/*.npz` via Matplotlib.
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

  const img = isGold
    ? '/images/charts/chart-triangle-gold.png'
    : isStoch
      ? '/images/charts/chart-stochextreme.png'
      : '/images/charts/chart-triangle-ustec.png';

  const alt = isGold
    ? 'XAUUSD M15 real OHLC candlestick chart showing triangle breakout and adaptive trailing stop'
    : isStoch
      ? 'USTEC M30/M3 real OHLC candlestick chart with computed Stochastic(14,3,3) oscillator'
      : 'USTEC M30 real OHLC candlestick chart showing triangle breakout and MFE giveback exit';

  const badge = isGold
    ? 'XAUUSD · M15'
    : isStoch
      ? 'USTEC · M30 / M3'
      : 'USTEC · M30';

  const caption = isGold
    ? lang === 'es'
      ? 'Velas reales OHLC de IC Markets con ejemplo ilustrativo de compresión triangular, stop fijo de 55 pts y trailing adaptativo (+60 / dist 25 pts).'
      : 'Real IC Markets OHLC candles with illustrative overlay of triangle compression, fixed 55-pt hard stop, and adaptive trailing (+60 / dist 25 pts).'
    : isStoch
      ? lang === 'es'
        ? 'Velas reales OHLC de IC Markets + oscilador Stochastic(14,3,3) calculado sobre los propios datos: armado en zona extrema M30, confirmación M3 y salida en K≈80.'
        : 'Real IC Markets OHLC candles + computed Stochastic(14,3,3) oscillator: M30 extreme arming, M3 confirmation entry, and exit near K=80.'
      : lang === 'es'
        ? 'Velas reales OHLC de IC Markets con ejemplo ilustrativo de ruptura triangular en USTEC M30, stop fijo de 200 pts y trailing MFE.'
        : 'Real IC Markets OHLC candles with illustrative overlay of triangle breakout on USTEC M30, fixed 200-pt hard stop, and adaptive MFE trailing.';

  return (
    <figure className="schematic-card">
      <div className="schematic-head">
        <span className="eyebrow" style={{ marginBottom: 0 }}>
          {lang === 'es'
            ? 'Gráfico real de velas (Ejemplo de operativa)'
            : 'Real OHLC Candlestick Setup'}
        </span>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span className="tf-chip">{badge}</span>
          <a
            href={img}
            target="_blank"
            rel="noopener noreferrer"
            className="risk-pill muted"
            style={{ cursor: 'pointer' }}
          >
            {lang === 'es' ? 'Ampliar ↗' : 'Zoom ↗'}
          </a>
        </div>
      </div>
      <a href={img} target="_blank" rel="noopener noreferrer" style={{ display: 'block' }}>
        <img
          src={img}
          alt={alt}
          className="tv-real-chart-img"
          loading="lazy"
        />
      </a>
      <figcaption className="schematic-cap">{caption}</figcaption>
    </figure>
  );
}
