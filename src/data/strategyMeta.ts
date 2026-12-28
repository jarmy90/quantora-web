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

/** Verified 3-year local tick-level candidates & audited rejections in Research Lab (NOT live products yet). */
export type LabStatus = 'verified' | 'caution' | 'rejected';

export type ResearchLabItem = {
  id: string;
  coverImage: string;
  chartImage: string;
  hasCurve: boolean;
  category: 'breakout' | 'mean-reversion';
  instrument: string;
  timeframe: string;
  status: LabStatus;
  statusLabel: { en: string; es: string };
  name: string;
  market: string;
  period: { en: string; es: string };
  devPf: string;
  holdPf: string;
  fwdPf: string;
  monthsPos: string;
  trades: string;
  costs: { en: string; es: string };
  risk: 'low' | 'medium' | 'high';
  noMartingale: boolean;
  tag: { en: string; es: string };
  summary: { en: string; es: string };
  verdict: { en: string; es: string };
  rules: { en: string[]; es: string[] };
  risks: { en: string[]; es: string[] };
  metricsTable: { label: { en: string; es: string }; dev: string; hold: string; fwd: string }[];
  eaBinary?: string;
};

export const RESEARCH_LAB_PIPELINE: ResearchLabItem[] = [
  {
    id: 'xau-volcrush-nom1',
    coverImage: '/images/ea-volcrush-xau.jpg',
    chartImage: '/images/charts/chart-volcrush-xau.png',
    hasCurve: false,
    category: 'mean-reversion',
    instrument: 'XAUUSD',
    timeframe: 'Ticks 3Y',
    status: 'verified',
    statusLabel: { en: 'Top 3Y Candidate', es: 'Top Candidato 3A' },
    name: 'VolCrush XAUUSD (Sosnoff)',
    market: 'Gold · XAUUSD',
    period: { en: '2023-07 → 2026-11 (168.7M ticks)', es: '2023-07 → 2026-11 (168.7M ticks)' },
    devPf: '2.76',
    holdPf: '2.92',
    fwdPf: '2.44',
    monthsPos: '26/34',
    trades: '142 (DEV+HOLD)',
    costs: { en: 'Raw $0.07/oz + real spread', es: 'Com. Raw $0.07/oz + spread real' },
    risk: 'medium',
    noMartingale: true,
    eaBinary: 'Sosnoff_VolSurface_EA.ex5',
    tag: { en: 'No Grid · No Martingale', es: 'Sin Grid · Sin Martingala' },
    summary: {
      en: 'Mean-reversion on volatility crush after panic drops in Gold — held PF 2.92 (HOLD, t=2.61) during Gold’s -7% 2026 crash, net of Raw commissions.',
      es: 'Reversión tras caídas de pánico y desplome de volatilidad en oro — sostuvo PF 2,92 (HOLD, t=2,61) en el crash del -7% de 2026, neto de comisión Raw.',
    },
    verdict: {
      en: 'Strongest validated edge in the entire 5-market research lab. All 27 plateau cells stayed profitable across both DEV and HOLD with zero indicators.',
      es: 'El edge más sólido de toda la investigación en 5 mercados. Las 27 celdas de la meseta fueron rentables en DEV y HOLD sin un solo indicador técnico.',
    },
    rules: {
      en: [
        'Regime: RVR_60 ≥ 75 (high realized volatility vs same hour over prior 40 days).',
        'Entry: Long after a 60-minute panic drop ≤ −2.5 × σ60 (excludes rollover & 15–17h US macro in noM1).',
        'Vol-Crush Exit: Closes when rv_5m / rv_60m ≤ 0.75 (median hold 7–8 min) or TP at 50% rebound.',
        'Protection: 4σ catastrophic hard stop on broker server; zero grid, zero martingale.',
      ],
      es: [
        'Régimen: RVR_60 ≥ 75 (volatilidad realizada alta frente a la misma hora de los 40 días previos).',
        'Entrada: Largo tras caída de pánico de 60 min ≤ −2,5 × σ60 (evita rollover y macro EE. UU. 15–17h en noM1).',
        'Salida Vol-Crush: Cierra al caer rv_5m / rv_60m ≤ 0,75 (mediana 7–8 min) o TP al 50% del rebote.',
        'Protección: Stop catastrófico 4σ en servidor; sin grid ni martingala.',
      ],
    },
    risks: {
      en: [
        'Ultra-short hold times (median 7–8 min) require VPS near broker LD4 — manual execution is impractical.',
        'Forward sample covers only 1 week (7 trades, PF 2.44); 60–90 days of micro/demo forward required before scaling.',
      ],
      es: [
        'Duración mediana muy corta (7–8 min): requiere VPS cercano al bróker LD4, inviable a mano.',
        'El tramo forward solo cubre 1 semana (7 ops, PF 2,44); requiere 60–90 días en demo/micro antes de escalar.',
      ],
    },
    metricsTable: [
      { label: { en: 'Trades', es: 'Operaciones' }, dev: '99', hold: '43', fwd: '7' },
      { label: { en: 'Win Rate', es: 'Acierto' }, dev: '67.7%', hold: '65.1%', fwd: '71.4%' },
      { label: { en: 'Profit Factor (net $0.07/oz)', es: 'Profit Factor (neto $0.07/oz)' }, dev: '2.76', hold: '2.92', fwd: '2.44' },
      { label: { en: 'Total Return (R)', es: 'Retorno total (R)' }, dev: '+13.43R', hold: '+6.78R', fwd: '+0.95R' },
      { label: { en: 'Max Drawdown (R)', es: 'Drawdown máx. (R)' }, dev: '1.79R', hold: '1.31R', fwd: '0.66R' },
      { label: { en: 't-statistic', es: 'Estadístico t' }, dev: '3.78', hold: '2.61', fwd: '0.93' },
    ],
  },
  {
    id: 'xau-canal-m3',
    coverImage: '/images/ea-xau-canal.jpg',
    chartImage: '/images/charts/chart-xau-canal.png',
    hasCurve: false,
    category: 'mean-reversion',
    instrument: 'XAUUSD',
    timeframe: 'M3 / M5',
    status: 'verified',
    statusLabel: { en: '3Y Low-Lot Tested', es: 'Test 3A Lote Bajo' },
    name: 'Gold Canal M3 (Linear / Mart3)',
    market: 'Gold · XAUUSD',
    period: { en: '2023-07 → 2026-11 (3Y+ real data)', es: '2023-07 → 2026-11 (3+ años reales)' },
    devPf: '1.65',
    holdPf: '2.47',
    fwdPf: '0 caps',
    monthsPos: '—',
    trades: '339 (Linear L144)',
    costs: { en: 'Linear 0.01/0.02/0.03 · Mart3 0.04', es: 'Lineal 0.01/0.02/0.03 · Mart3 0.04' },
    risk: 'medium',
    noMartingale: false,
    tag: { en: 'Linear 0.03 or Mart3 · 0 Caps', es: 'Lineal 0.03 o Mart3 · 0 Topes' },
    summary: {
      en: 'Gold channel reversal with controlled 3-step recovery. Linear 0.01/0.02/0.03 delivered DEV PF 1.65 & HOLD PF 2.47 with zero caps hit in 3 years.',
      es: 'Reversión en canal de oro con recuperación controlada en 3 pasos. La variante lineal 0.01/0.02/0.03 logró DEV PF 1,65 y HOLD PF 2,47 sin tocar tope en 3 años.',
    },
    verdict: {
      en: 'Promising Gold channel variants (linear 0.03 & Mart3 L72 max 0.04 lot). Needs standalone trade-by-trade tick CSV export & MT5 Strategy Tester package before live listing.',
      es: 'Variantes muy sólidas en oro (lineal 0,03 y Mart3 L72 máx. 0,04 lotes). Falta exportar curva operación a operación tick a tick y empaquetado MT5 final.',
    },
    rules: {
      en: [
        'Channel: Dynamic L144 (or fast L72) Gold price channel with slope/H4 trend alignment.',
        'Linear Mode (safest): Steps 0.01 → 0.02 → 0.03 lots (DEV PF 1.65, HOLD PF 2.47, DD €463).',
        'Mart3 L72 Mode (higher freq.): Max 0.04 lots (DEV PF 2.20, HOLD PF 2.00, DD €921, 0 caps).',
        'Strict hard leg cap — zero unlimited martingale.',
      ],
      es: [
        'Canal: Canal dinámico L144 (o rápido L72) en oro alineado con pendiente/tendencia H4.',
        'Modo Lineal (más seguro): Escalado 0,01 → 0,02 → 0,03 lotes (DEV PF 1,65, HOLD PF 2,47, DD €463).',
        'Modo Mart3 L72 (más ops): Máx. 0,04 lotes (DEV PF 2,20, HOLD PF 2,00, DD €921, 0 topes).',
        'Tope estricto de patas — sin martingala ilimitada.',
      ],
    },
    risks: {
      en: [
        'Multi-leg recovery strategies amplify drawdown during extreme trend breakouts (L72 Mart4 hit 3–5 caps in HOLD).',
        'Current results come from study CSVs; standalone real-tick MT5 EA audit is required prior to sale.',
      ],
      es: [
        'Las recuperaciones multi-pata amplifican el drawdown en rupturas extremas (L72 Mart4 tocó 3–5 topes en HOLD).',
        'Datos actuales procedentes de CSV de estudio; requiere auditoría EA tick a tick en MT5 antes de vender.',
      ],
    },
    metricsTable: [
      { label: { en: 'Linear L144 · Trades', es: 'Lineal L144 · Ops' }, dev: '210', hold: '129', fwd: '0 caps' },
      { label: { en: 'Linear L144 · PF', es: 'Lineal L144 · PF' }, dev: '1.65', hold: '2.47', fwd: '—' },
      { label: { en: 'Linear L144 · PnL / DD', es: 'Lineal L144 · PnL / DD' }, dev: '+€1,177 / €310', hold: '+€2,981 / €463', fwd: '—' },
      { label: { en: 'L72 Mart3 (0.04) · PF', es: 'L72 Mart3 (0.04) · PF' }, dev: '2.20', hold: '2.00', fwd: '0 caps' },
      { label: { en: 'L72 Mart3 (0.04) · Win Rate', es: 'L72 Mart3 (0.04) · Acierto' }, dev: '88.3%', hold: '88.8%', fwd: '—' },
      { label: { en: 'L72 Mart3 · PnL / DD', es: 'L72 Mart3 · PnL / DD' }, dev: '+€2,429 / €214', hold: '+€3,844 / €921', fwd: '—' },
    ],
  },
  {
    id: 'micro-ny-open-ustec',
    coverImage: '/images/ea-micro-ny.jpg',
    chartImage: '/images/charts/chart-micro-ny.png',
    hasCurve: true,
    category: 'breakout',
    instrument: 'USTEC',
    timeframe: 'M5 / M1',
    status: 'caution',
    statusLabel: { en: 'Research · Weak FWD', es: 'Lab · FWD Débil' },
    name: 'NY Open Micro (USTEC)',
    market: 'Nasdaq-100 · USTEC',
    period: { en: '2023-11 → 2026-12 (265.2M ticks)', es: '2023-11 → 2026-12 (265.2M ticks)' },
    devPf: '1.37',
    holdPf: '1.55',
    fwdPf: '0.22',
    monthsPos: '24/37',
    trades: '466 (DEV+HOLD)',
    costs: { en: 'Real bid/ask spread (M1 ticks)', es: 'Spread real bid/ask (ticks M1)' },
    risk: 'medium',
    noMartingale: true,
    tag: { en: 'No Martingale · FWD Warning', es: 'Sin Martingala · Aviso FWD' },
    summary: {
      en: '5-minute NY cash open breakout (16:30 server) with tight SL & 60m time exit. Strong 3Y curve (+5,137 pts, t=3.06), but recent 12-trade FWD failed.',
      es: 'Ruptura de los primeros 5 min de apertura NY (16:30 servidor) con SL ajustado y salida 60 min. Fuerte curva 3A (+5.137 pts, t=3,06), pero FWD reciente falló.',
    },
    verdict: {
      en: 'Honest status: solid 3-year statistical curve (PF 1.44, RF 6.78, t=3.06), but NOT cleared for live sale yet because the latest forward month lost (-695 pts, 12 trades).',
      es: 'Estado honesto: sólida curva estadística a 3 años (PF 1,44, RF 6,78, t=3,06), pero NO liberado para venta aún porque el último mes forward perdió (-695 pts, 12 ops).',
    },
    rules: {
      en: [
        'Window: Captures the NYSE cash open 5-minute range (16:30–16:35 broker server / 09:30 ET).',
        'Entry: Breakout of opening range with tight structural SL; max ~0.61 trades/day.',
        'Exit: Time exit after 60 minutes or hard stop — zero averaging, zero grid.',
      ],
      es: [
        'Ventana: Captura el rango de los primeros 5 min de apertura contado NYSE (16:30–16:35 servidor / 09:30 ET).',
        'Entrada: Ruptura del rango con SL ajustado; frecuencia ~0,61 ops/día.',
        'Salida: Cierre por tiempo a 60 minutos o stop fijo — sin promediar ni grid.',
      ],
    },
    risks: {
      en: [
        'Recent forward month (Nov–Dec 2026) dropped to PF 0.22 (2 wins / 12 trades).',
        '52% of HOLD profit concentrated in a single strong trend month.',
      ],
      es: [
        'El último mes forward (nov–dic 2026) cayó a PF 0,22 (2 aciertos / 12 ops).',
        'El 52% del beneficio de HOLD se concentró en un único mes de tendencia fuerte.',
      ],
    },
    metricsTable: [
      { label: { en: 'Trades', es: 'Operaciones' }, dev: '309', hold: '157', fwd: '12' },
      { label: { en: 'Combined PF (3Y)', es: 'PF Combinado (3A)' }, dev: '1.44 (total)', hold: '1.55', fwd: '0.22' },
      { label: { en: 'Net Result (pts)', es: 'Resultado neto (pts)' }, dev: '+5,137 total', hold: '—', fwd: '-695.5' },
      { label: { en: 'Max Drawdown', es: 'Drawdown máx.' }, dev: '757.4 pts', hold: '—', fwd: '635.8 pts' },
      { label: { en: 't-statistic (combined)', es: 'Estadístico t (comb.)' }, dev: '3.06', hold: '—', fwd: '—' },
      { label: { en: 'Recovery Factor', es: 'Factor de recuperación' }, dev: '6.78', hold: '—', fwd: '-1.09' },
    ],
  },
  {
    id: 'btc-canal-m5-cap4',
    coverImage: '/images/ea-btc-canal.jpg',
    chartImage: '/images/charts/chart-btc-canal.png',
    hasCurve: true,
    category: 'mean-reversion',
    instrument: 'BTCUSD',
    timeframe: 'M5',
    status: 'caution',
    statusLabel: { en: '⚠️ Martingale Cap 4', es: '⚠️ Martingala Tope 4' },
    name: 'BTC Canal M5 (Cap 4)',
    market: 'Crypto · BTCUSD M5',
    period: { en: '2023-11 → 2026-12 (302.7M ticks)', es: '2023-11 → 2026-12 (302.7M ticks)' },
    devPf: '1.23',
    holdPf: '5.93',
    fwdPf: '3/3 wins',
    monthsPos: '31/37',
    trades: '188 sequences',
    costs: { en: 'Real bid/ask spread', es: 'Spread real bid/ask' },
    risk: 'high',
    noMartingale: false,
    eaBinary: 'BTC_Canal_M5_Niveles_FIXED.ex5',
    tag: { en: '⚠️ Martingale (Cap 4 · Max -15.5R)', es: '⚠️ Martingala (Tope 4 · Peor -15,5R)' },
    summary: {
      en: 'Channel reversal with capped 4-leg martingale (1+2+4+8). High 94.7% win rate hides rare −15.51R tail hits; leg 1 alone is PF 1.05.',
      es: 'Reversión en canal con martingala limitada a 4 patas (1+2+4+8). Su 94,7% de acierto oculta golpes de cola de −15,51R; la 1ª pata sola da PF 1,05.',
    },
    verdict: {
      en: 'Extreme risk disclosure: leg 1 has no standalone edge (PF 1.05, t=0.54). Cap-4 martingale looks great in HOLD (PF 5.93), but breaks with 50 pts slippage & suffers −15.5R tail losses.',
      es: 'Aviso de riesgo extremo: la 1ª pata sola no tiene ventaja (PF 1,05, t=0,54). Con tope 4 luce bien en HOLD (PF 5,93), pero rompe con 50 pts de slippage y tiene golpes de −15,5R.',
    },
    rules: {
      en: [
        'Channel: High/Low of last 144 M5 bars (12h), width 500–1,500 pts, min 2 touches per side.',
        'Leg 1: Enters long near upper 5% after 0.30W pullback; SL at S, TP = entry + W.',
        'Martingale Cap 4: Flips & doubles (1+2+4+8) if opposite boundary hits; max 72h per leg.',
      ],
      es: [
        'Canal: Máx/Mín de las últimas 144 velas M5 (12h), ancho 500–1.500 pts, mín. 2 toques por lado.',
        'Pata 1: Compra en el 5% superior tras retroceso de 0,30W; SL en S, TP = entrada + W.',
        'Martingala Tope 4: Gira y dobla (1+2+4+8) si toca el borde opuesto; máx. 72h por pata.',
      ],
    },
    risks: {
      en: [
        'Tail loss risk: 7 sequences hit the cap, losing up to −15.51R (−19,834 pts) in a single sequence.',
        'Slippage sensitive: at 50 pts/fill slippage, Cap-4 PF drops below 1.0 (0.96).',
      ],
      es: [
        'Riesgo de cola: 7 secuencias tocaron el tope perdiendo hasta −15,51R (−19.834 pts) en una sola secuencia.',
        'Sensible al slippage: con 50 pts/ejecución el PF cae por debajo de 1,0 (0,96).',
      ],
    },
    metricsTable: [
      { label: { en: 'Sequences (Cap 4)', es: 'Secuencias (Tope 4)' }, dev: '113', hold: '72', fwd: '3' },
      { label: { en: 'Win Rate', es: 'Acierto' }, dev: '92.0%', hold: '98.6%', fwd: '100%' },
      { label: { en: 'Profit Factor', es: 'Profit Factor' }, dev: '1.23', hold: '5.93', fwd: '∞' },
      { label: { en: 'Total Return (R)', es: 'Retorno total (R)' }, dev: '+13.7R', hold: '+58.1R', fwd: '+3.1R' },
      { label: { en: 'Worst Sequence', es: 'Peor secuencia' }, dev: '-15.51R', hold: '-15.06R', fwd: '+1.01R' },
      { label: { en: 'Leg 1 alone (no mart.)', es: '1ª pata sola (sin mart.)' }, dev: 'PF 1.03', hold: 'PF 1.14', fwd: 'PF 0.38' },
    ],
  },
  {
    id: 'cola-h4-ustec',
    coverImage: '/images/ea-cola-h4.jpg',
    chartImage: '/images/charts/chart-cola-h4.png',
    hasCurve: true,
    category: 'mean-reversion',
    instrument: 'USTEC',
    timeframe: 'H4',
    status: 'rejected',
    statusLabel: { en: '❌ Rejected OOS', es: '❌ Rechazado OOS' },
    name: 'Cola H4 Rejection (USTEC)',
    market: 'Nasdaq-100 · USTEC',
    period: { en: '2023-11 → 2026-11 (872 real trades)', es: '2023-11 → 2026-11 (872 ops reales)' },
    devPf: '1.28',
    holdPf: '0.97',
    fwdPf: 'p=0.82',
    monthsPos: '23/36',
    trades: '872 (DEV+HOLD)',
    costs: { en: 'Real bid/ask spread (ticks)', es: 'Spread real bid/ask (ticks)' },
    risk: 'high',
    noMartingale: true,
    tag: { en: '❌ Failed OOS · Transparency Archive', es: '❌ Falló OOS · Archivo Transparencia' },
    summary: {
      en: 'Dominant rejection-wick reversal on H4. Published ONLY as radical transparency: DEV PF 1.28 collapsed to HOLD PF 0.97 (failed placebo test, p=0.82).',
      es: 'Reversión por cola de rechazo en H4. Publicado SOLO por transparencia radical: DEV PF 1,28 cayó a HOLD PF 0,97 (no bate al azar, p=0,82).',
    },
    verdict: {
      en: 'Rejected — NOT FOR SALE. Event study showed rejection wicks underperform random entries after 4 bars. DEV profits came purely from Nasdaq’s 2024 bull drift.',
      es: 'Rechazado — NO ESTÁ A LA VENTA. El estudio de evento demostró que la cola rinde menos que el azar tras 4 velas. El beneficio en DEV vino del sesgo alcista del Nasdaq en 2024.',
    },
    rules: {
      en: [
        'Signal: H4 candle with rejection wick ≥ 50% of range and body ≤ 50%.',
        'Entry: Counter-wick on next H4 open; SL at wick extreme + 0.10 ATR.',
        'Exit: 1.0× ATR trailing stop or 12-bar (48h) time stop.',
      ],
      es: [
        'Señal: Vela H4 con cola ≥ 50% del rango y cuerpo ≤ 50%.',
        'Entrada: En contra de la cola al open siguiente; SL en extremo + 0,10 ATR.',
        'Salida: Trailing 1,0× ATR o tiempo máx. 12 velas (48h).',
      ],
    },
    risks: {
      en: [
        'Failed out-of-sample completely: PF 0.97 (with trailing) and PF 0.83 (without trailing).',
        '45 of 48 grid cells deteriorated from first half to second half of DEV.',
      ],
      es: [
        'Falló completamente fuera de muestra: PF 0,97 (con trailing) y PF 0,83 (sin trailing).',
        '45 de 48 celdas de la parrilla empeoraron de la 1ª a la 2ª mitad del DEV.',
      ],
    },
    metricsTable: [
      { label: { en: 'Trades (trail 1.0 ATR)', es: 'Operaciones (trail 1,0 ATR)' }, dev: '581', hold: '291', fwd: '—' },
      { label: { en: 'Win Rate', es: 'Acierto' }, dev: '32.0%', hold: '23.1%', fwd: '—' },
      { label: { en: 'Profit Factor', es: 'Profit Factor' }, dev: '1.28', hold: '0.97', fwd: '—' },
      { label: { en: 'Net Result (pts)', es: 'Resultado neto (pts)' }, dev: '+6,205', hold: '-530', fwd: '—' },
      { label: { en: 'Max Drawdown (pts)', es: 'Drawdown máx. (pts)' }, dev: '1,564', hold: '3,847', fwd: '—' },
      { label: { en: 'Random Placebo p-value', es: 'Test placebo p-valor' }, dev: 'p = 0.12', hold: 'p = 0.82', fwd: 'FAIL' },
    ],
  },
];
