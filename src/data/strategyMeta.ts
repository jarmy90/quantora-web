/**
 * Human-friendly presentation metadata & real IS/OOS/WF validation splits
 * layered cleanly over immutable `public-strategies/catalog.json` manifests.
 *
 * ZERO invented numbers: validation figures come directly from
 * `public-strategies/validation-splits.json` computed on real equity points.
 */
import splitsRaw from '../../public-strategies/validation-splits.json';

export type LocaleKey = 'en' | 'es';

export type ValidationSplit = {
  n: number;
  net: number;
  pf: number;
  wr: number;
  max_dd: number;
  start: string;
  end: string;
  label?: string;
};

export type StrategyValidation = {
  unit: 'usd' | 'points';
  points_count: number;
  start: string;
  end: string;
  is_60: ValidationSplit;
  oos_40: ValidationSplit;
  wf_folds: ValidationSplit[];
  monthly: { month: string; net: number }[];
  positive_months: number;
  total_months: number;
};

export type StrategyHumanMeta = {
  coverImage: string;
  category: 'breakout' | 'mean-reversion';
  timeframe: string;
  style: { en: string; es: string };
  riskLevel: 'low' | 'medium' | 'high';
  riskLabel: { en: string; es: string };
  tagline: { en: string; es: string };
  description: { en: string; es: string };
  guardrails: {
    hardSl: boolean;
    noGrid: boolean;
    noMartingale: boolean;
    costsBadge: { en: string; es: string };
    costsIncluded: boolean;
  };
  setup: {
    symbols: string;
    minDeposit: string;
    brokerNote: { en: string; es: string };
    session: { en: string; es: string };
    vpsRecommended: boolean;
  };
  plainRules: { en: string[]; es: string[] };
  plainLimitations: { en: string[]; es: string[] };
  validationNote: { en: string; es: string };
  changelog: { version: string; date: string; note: { en: string; es: string } }[];
};

export const VALIDATION_SPLITS = splitsRaw as Record<string, StrategyValidation>;

export const STRATEGY_META: Record<string, StrategyHumanMeta> = {
  'first-triangle-gold-adaptive': {
    coverImage: '/images/ea-triangle-gold.jpg',
    category: 'breakout',
    timeframe: 'M15',
    style: { en: 'Breakout · Adaptive Trailing', es: 'Ruptura · Trailing adaptativo' },
    riskLevel: 'medium',
    riskLabel: { en: 'Medium Risk', es: 'Riesgo medio' },
    tagline: {
      en: 'Disciplined triangle breakout on Gold (XAUUSD M15) with hard stop and adaptive trailing.',
      es: 'Ruptura disciplinada en oro (XAUUSD M15) con stop fijo y trailing adaptativo.',
    },
    description: {
      en: 'Systematic breakout Expert Advisor for Gold (XAUUSD, M15). Enters on the first alternating triangle signal, protects every trade with a fixed 55-point stop loss, activates trailing protection at +60 points (trails by 25 points), or exits on an opposite signal. Built for traders who prefer clear rules over grid or martingale systems.',
      es: 'Expert Advisor sistemático de ruptura para Oro (XAUUSD, M15). Entra en la primera señal de triángulo alternante, protege cada operación con un stop fijo de 55 puntos, activa el trailing a +60 puntos (distancia 25 puntos) o cierra ante señal opuesta. Pensado para traders que buscan reglas claras sin grid ni martingala.',
    },
    guardrails: {
      hardSl: true,
      noGrid: true,
      noMartingale: true,
      costsBadge: { en: 'Gross · excl. broker costs', es: 'Bruto · sin costes bróker' },
      costsIncluded: false,
    },
    setup: {
      symbols: 'XAUUSD / XAUUSDm / GOLD',
      minDeposit: '$1,000+ (micro lots)',
      brokerNote: {
        en: 'ECN / Raw spread broker recommended due to M15 execution sensitivity.',
        es: 'Bróker ECN / Raw spread recomendado por sensibilidad de ejecución en M15.',
      },
      session: { en: '24h (00:00–24:00 server time)', es: '24h (00:00–24:00 hora servidor)' },
      vpsRecommended: true,
    },
    plainRules: {
      en: [
        'Direction: Long & Short (follows the first alternating triangle breakout on M15).',
        'Hard Stop Loss: Fixed 55 points on every trade — no averaging or doubling down.',
        'Adaptive Trailing Stop: Activates after +60 points in profit, trailing price by 25 points.',
        'Exit: Hits trailing stop, hard SL, or reverses/closes on the opposite triangle signal.',
        'Operating window: 24 hours a day (00:00–24:00 broker server time).',
        'Backtest modeling: Real ticks (203 closed trades; 1 open at end excluded from metrics).',
      ],
      es: [
        'Dirección: Compras y ventas (primera señal de triángulo alternante en M15).',
        'Stop Loss fijo: 55 puntos en cada operación — sin promediar ni doblar lotes.',
        'Trailing adaptativo: Se activa al alcanzar +60 puntos y sigue al precio a 25 puntos.',
        'Salida: Al tocar trailing, stop fijo o ante señal opuesta.',
        'Horario: 24 horas (00:00–24:00 hora del servidor del bróker).',
        'Modelado: Ticks reales (203 operaciones cerradas; 1 abierta al final excluida).',
      ],
    },
    plainLimitations: {
      en: [
        'Results are reported in price points (not USD); actual €/$ PnL depends on broker contract size and lot sizing.',
        'Broker commissions, spreads, slippage and swap are not yet deducted from this supplied export.',
        '1-year history (Jul 2025 – Aug 2026); 3-year tick-level re-validation with raw commissions is queued.',
        'Selected configuration (variant 174 of 378) comes from owner-supplied data — review OOS & Walk-Forward tabs carefully.',
      ],
      es: [
        'Los resultados se muestran en puntos (no en USD); el PnL real en €/$ depende del tamaño de contrato y lote.',
        'Comisiones, spread, deslizamiento y swap no están descontados en esta exportación.',
        'Histórico de 1 año (jul 2025 – ago 2026); pendiente re-validación a 3 años con comisiones Raw.',
        'Configuración seleccionada (variante 174 de 378) sobre datos aportados — revisa las pestañas IS/OOS y Walk-Forward.',
      ],
    },
    validationNote: {
      en: 'Even on the 1-year supplied curve, out-of-sample performance held up strongly (IS PF 2.06 vs OOS PF 1.72; all 3 walk-forward windows profitable at PF 1.76–2.00; 11 of 14 months positive). Next milestone: 3-year tick-by-tick re-test including Raw broker commissions.',
      es: 'Incluso en el año suministrado, el tramo fuera de muestra (OOS) se sostuvo con solidez (IS PF 2,06 vs OOS PF 1,72; las 3 ventanas Walk-Forward positivas entre PF 1,76–2,00; 11 de 14 meses en positivo). Siguiente hito: re-test de 3 años tick a tick con comisiones Raw.',
    },
    changelog: [
      {
        version: '1.00',
        date: '2026-09-22',
        note: {
          en: 'Initial publication with 203 closed-trade real-tick history and IS/OOS/WF breakdown.',
          es: 'Publicación inicial con 203 operaciones en ticks reales y desglose IS/OOS/WF.',
        },
      },
    ],
  },

  'first-triangle-adaptive': {
    coverImage: '/images/ea-triangle-ustec.jpg',
    category: 'breakout',
    timeframe: 'M30',
    style: { en: 'Breakout · Index Momentum', es: 'Ruptura · Momentum en índice' },
    riskLevel: 'medium',
    riskLabel: { en: 'Medium Risk', es: 'Riesgo medio' },
    tagline: {
      en: 'Rules-based breakout EA on Nasdaq-100 (USTEC M30) net of $1.20/trade commission.',
      es: 'EA sistemático de ruptura en Nasdaq-100 (USTEC M30) neto de comisión ($1,20/op).',
    },
    description: {
      en: 'Systematic breakout Expert Advisor for Nasdaq-100 (USTEC, M30). Takes the first alternating triangle signal with a fixed 200-point protective stop and manages winners using an adaptive giveback trailing exit or opposite signal. Reported metrics already include $1.20 per trade commission.',
      es: 'Expert Advisor sistemático de ruptura para Nasdaq-100 (USTEC, M30). Toma la primera señal de triángulo alternante con stop protector fijo de 200 puntos y gestiona ganancias con salida trailing adaptativa o señal opuesta. Las métricas ya descuentan $1,20 de comisión por operación.',
    },
    guardrails: {
      hardSl: true,
      noGrid: true,
      noMartingale: true,
      costsBadge: { en: 'Net of $1.20/trade comm.', es: 'Neto de $1,20/op comisión' },
      costsIncluded: true,
    },
    setup: {
      symbols: 'USTEC / NAS100 / NDX / US100',
      minDeposit: '$5,000+ (due to $4,475 hist. DD)',
      brokerNote: {
        en: 'Low-spread CFD index broker required; verify point value (1 pt = $1 vs $10).',
        es: 'Bróker CFD de índice con spread bajo; verificar valor del punto antes de operar.',
      },
      session: { en: 'Extended index session (M30)', es: 'Sesión extendida de índice (M30)' },
      vpsRecommended: true,
    },
    plainRules: {
      en: [
        'Direction: Long & Short on the first alternating triangle signal (USTEC M30).',
        'Hard Stop Loss: Fixed 200-point stop on every single position.',
        'Adaptive Trailing Exit: Locks in favorable excursions dynamically or closes on opposite signal.',
        'Costs: Includes $1.20/trade commission in the reported USD equity curve.',
        'Zero grid, zero martingale, zero averaging down.',
      ],
      es: [
        'Dirección: Compras y ventas en la primera señal de triángulo alternante (USTEC M30).',
        'Stop Loss fijo: 200 puntos en cada operación.',
        'Salida adaptativa: Protege parte del recorrido favorable o cierra ante señal opuesta.',
        'Costes: Descuenta $1,20 de comisión por operación en la curva de capital USD.',
        'Sin grid, sin martingala y sin promediar pérdidas.',
      ],
    },
    plainLimitations: {
      en: [
        '1-year single-market sample (Aug 2025 – Aug 2026, 145 closed trades).',
        'Source max drawdown reached $4,474.80 (closed-trade equity DD: $4,151.50) — conservative position sizing is essential.',
        'Reconstructed from owner-supplied trade history; 3-year tick-by-tick reproduction is pending.',
      ],
      es: [
        'Muestra de 1 año en un solo mercado (ago 2025 – ago 2026, 145 operaciones cerradas).',
        'Drawdown máximo en informe fuente de $4.474,80 (curva cerrada: $4.151,50) — requiere gestión conservadora del lotaje.',
        'Reconstruido sobre historial aportado; pendiente reproducción a 3 años tick a tick.',
      ],
    },
    validationNote: {
      en: 'Remarkably stable between in-sample and out-of-sample (IS PF 1.25 vs OOS PF 1.27), with all 3 walk-forward windows positive (PF 1.28, 1.10, 1.39) and 9 of 13 months profitable. Modest edge means discipline on broker costs matters.',
      es: 'Muy estable entre dentro y fuera de muestra (IS PF 1,25 vs OOS PF 1,27), con las 3 ventanas Walk-Forward en positivo (PF 1,28 · 1,10 · 1,39) y 9 de 13 meses rentables. Al ser un edge moderado, cuidar spread y costes es clave.',
    },
    changelog: [
      {
        version: '1.00',
        date: '2026-09-22',
        note: {
          en: 'Initial publication (145 closed trades, net of $1.20/trade commission).',
          es: 'Publicación inicial (145 operaciones, neto de $1,20/op comisión).',
        },
      },
    ],
  },

  'stochextreme-adaptive': {
    coverImage: '/images/ea-stochextreme.jpg',
    category: 'mean-reversion',
    timeframe: 'M30 / M3',
    style: { en: 'Mean Reversion · Intraday', es: 'Reversión · Intradía' },
    riskLevel: 'high',
    riskLabel: { en: 'Higher Risk · Monitor OOS', es: 'Riesgo alto · Vigilar OOS' },
    tagline: {
      en: 'High-frequency stochastic reversal model on Nasdaq-100 (M30 setup, M3 confirmation).',
      es: 'Modelo intradía de reversión estocástica en Nasdaq-100 (M30 + confirmación M3).',
    },
    description: {
      en: 'Intraday mean-reversion Expert Advisor for Nasdaq-100 (USTEC). Arms on extreme M30 stochastic levels, confirms entries on M3, blocks midday/overnight sessions, and applies a 100-point hard stop. Disclosed transparently: recent out-of-sample performance slowed sharply compared with earlier months.',
      es: 'Expert Advisor intradía de reversión a la media para Nasdaq-100 (USTEC). Prepara señal en extremos estocásticos M30, confirma en M3, evita mediodía/nocturno y aplica stop fijo de 100 puntos. Transparencia total: el tramo fuera de muestra reciente se enfrió frente al inicio.',
    },
    guardrails: {
      hardSl: true,
      noGrid: true,
      noMartingale: true,
      costsBadge: { en: 'Gross · excl. broker costs', es: 'Bruto · sin costes bróker' },
      costsIncluded: false,
    },
    setup: {
      symbols: 'USTEC / NAS100 / NDX / US100',
      minDeposit: '$5,000+ (hist. DD 26.5%)',
      brokerNote: {
        en: 'Requires tight spreads due to ~34 trades/month; avoid high-spread accounts.',
        es: 'Requiere spreads ajustados por ~34 operaciones/mes; evitar cuentas caras.',
      },
      session: {
        en: 'Filtered: 03:00–11:30 & 14:00–18:00 ET (blocks midday & overnight)',
        es: 'Filtrado: 03:00–11:30 y 14:00–18:00 ET (sin mediodía ni nocturno)',
      },
      vpsRecommended: true,
    },
    plainRules: {
      en: [
        'Signal setup: Arms when stochastic hits extreme overbought/oversold on M30.',
        'Entry confirmation: Triggers only after M3 confirmation in the reversal direction.',
        'Hard Stop Loss: Fixed 100-point intrabar stop on every trade.',
        'Target / Exit: Closes when smoothed M30 stochastic returns to 80 (buys) or 20 (sells).',
        'Session filter: Active 03:00–11:30 & 14:00–18:00 ET; skips midday chop & overnight.',
      ],
      es: [
        'Preparación: Se arma cuando el estocástico toca zona extrema en M30.',
        'Confirmación: Entra únicamente tras confirmación en M3 en sentido contrario.',
        'Stop Loss fijo: 100 puntos intravela en todas las operaciones.',
        'Salida: Cierra cuando el estocástico M30 suavizado vuelve a 80 (largos) o 20 (cortos).',
        'Filtro horario: Opera 03:00–11:30 y 14:00–18:00 ET; bloquea mediodía y noche.',
      ],
    },
    plainLimitations: {
      en: [
        'High drawdown (26.53% / $4,690) and modest PF (1.15) BEFORE broker commissions/spreads.',
        'Out-of-sample degradation: OOS 40% dropped to PF 1.03 and Walk-Forward Window 3 was negative (PF 0.95).',
        'Kept visible for radical transparency — Quantora does not hide weaker periods.',
      ],
      es: [
        'Drawdown alto (26,53% / $4.690) y PF ajustado (1,15) ANTES de comisiones y spreads.',
        'Degradación fuera de muestra: OOS 40% bajó a PF 1,03 y la ventana 3 Walk-Forward fue negativa (PF 0,95).',
        'Visible por transparencia radical — Quantora no oculta los tramos débiles.',
      ],
    },
    validationNote: {
      en: 'Honest warning: trade-level PF is 1.15 before costs. On the daily mark-to-market curve (353 intervals), In-Sample showed PF 1.27 while Out-of-Sample weakened to PF 1.06 and Window 3 lost -$699 (PF 0.95). Recommended only for demo evaluation.',
      es: 'Aviso honesto: el PF por operación es 1,15 antes de costes. Sobre la curva diaria mark-to-market (353 tramos), In-Sample dio PF 1,27 mientras Out-of-Sample bajó a PF 1,06 y la ventana 3 perdió -$699 (PF 0,95). Solo recomendable para pruebas en demo.',
    },
    changelog: [
      {
        version: '1.00',
        date: '2026-09-22',
        note: {
          en: 'Initial publication (421 trades, daily mark-to-market curve, zero costs applied).',
          es: 'Publicación inicial (421 operaciones, curva diaria mark-to-market sin costes).',
        },
      },
    ],
  },
};

/** Proposed MQL5-style rental tiers (preview — checkout gated by server flag). */
export const RENTAL_TIERS = [
  { id: '1m', months: 1, priceEur: 29, savePct: 0 },
  { id: '3m', months: 3, priceEur: 69, savePct: 21 },
  { id: '6m', months: 6, priceEur: 119, savePct: 32 },
  { id: '12m', months: 12, priceEur: 199, savePct: 43 },
] as const;

export const BUYOUT_PRICE_EUR = 349;

/** Verified 3-year local tick-level candidates in Research Lab (NOT live products yet). */
export const RESEARCH_LAB_PIPELINE = [
  {
    id: 'xau-volcrush-nom1',
    coverImage: '/images/ea-volcrush-xau.jpg',
    category: 'mean-reversion' as const,
    instrument: 'XAUUSD',
    timeframe: 'Ticks 3Y',
    name: 'VolCrush XAUUSD (Lab)',
    market: 'Gold · XAUUSD',
    period: { en: '2023-07 → 2026-11 (3Y+ real ticks)', es: '2023-07 → 2026-11 (3+ años, ticks reales)' },
    devPf: '2.76',
    holdPf: '2.92',
    fwdPf: '2.44',
    monthsPos: '26/34',
    trades: '142 (DEV+HOLD)',
    costs: { en: 'Raw $0.07/oz + real spread', es: 'Com. Raw $0.07/oz + spread real' },
    risk: 'medium' as const,
    noMartingale: true,
    tag: { en: 'No Grid · No Martingale', es: 'Sin Grid · Sin Martingala' },
    summary: {
      en: 'Mean-reversion on volatility crush after panic drops in Gold — held PF 2.92 (HOLD, t=2.61) and 26/34 positive months net of Raw commissions.',
      es: 'Reversión tras caídas de pánico y desplome de volatilidad en oro — sostuvo PF 2,92 (HOLD, t=2,61) y 26/34 meses positivos neto de comisión Raw.',
    },
  },
  {
    id: 'btc-canal-m5-cap4',
    coverImage: '/images/ea-btc-canal.jpg',
    category: 'mean-reversion' as const,
    instrument: 'BTCUSD',
    timeframe: 'M5',
    name: 'BTC Canal M5 (Cap 4)',
    market: 'Crypto · BTCUSD M5',
    period: { en: '2023-11 → 2026-12 (302.7M ticks)', es: '2023-11 → 2026-12 (302.7M ticks)' },
    devPf: '1.23',
    holdPf: '5.93',
    fwdPf: '3/3 wins',
    monthsPos: '—',
    trades: '188 sequences',
    costs: { en: 'Real bid/ask spread', es: 'Spread real bid/ask' },
    risk: 'high' as const,
    noMartingale: false,
    tag: { en: '⚠️ Martingale (Cap 4 · Max -15.5R)', es: '⚠️ Martingala (Tope 4 · Peor -15,5R)' },
    summary: {
      en: 'Channel reversal with capped 4-leg martingale (1+2+4+8). High 94.7% win rate carries large tail losses (worst -15.51R) — labeled upfront.',
      es: 'Reversión en canal con martingala limitada a 4 patas (1+2+4+8). Acierto del 94,7% a cambio de pérdidas extremas (peor -15,51R) — etiquetado claramente.',
    },
  },
];
