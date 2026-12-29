/**
 * TradingView-inspired interactive analytics visuals for Quantora MT5.
 * Uses strictly real equity points & computed validation splits — zero fake data.
 */
import { useState } from 'react';
import type { EquityPoint } from '../domain/types';
import type { StrategyValidation } from '../data/strategyMeta';
import { fmtDate, fmtNum, fmtPct, fmtPoints, fmtSignedPoints, fmtSignedUsd, fmtUsd } from '../format';

const CYAN = '#0284c7';
const LIME = '#0d8a3f';
const RED = '#dc2626';
const GREEN = '#0d8a3f';
const AMBER = '#b45309';

function fmtVal(v: number, unit: 'usd' | 'points' | 'R', signed = false): string {
  if (unit === 'R') return `${signed && v >= 0 ? '+' : ''}${v.toFixed(2)} R`;
  if (unit === 'points') return signed ? fmtSignedPoints(v) : fmtPoints(v);
  return signed ? fmtSignedUsd(v) : fmtUsd(v);
}

/**
 * Dual-panel interactive Equity Curve + Underwater Drawdown chart
 * with Y-axis labels, X-axis dates, crosshair tooltip, and value/% toggle.
 */
export function InteractiveEquityDrawdownChart({
  points,
  unit,
  lang,
}: {
  points: EquityPoint[];
  unit: 'usd' | 'points' | 'R';
  lang: 'en' | 'es';
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [mode, setMode] = useState<'abs' | 'pct'>('abs');

  if (points.length < 2) {
    return <p className="muted">{lang === 'es' ? 'Sin datos de curva.' : 'No curve data available.'}</p>;
  }

  // Build underwater drawdown array
  let peak = points[0].equity;
  const enriched = points.map((p) => {
    if (p.equity > peak) peak = p.equity;
    const ddAbs = p.drawdown !== undefined ? Math.abs(p.drawdown) : Math.max(0, peak - p.equity);
    const ddPct = peak > 0 ? (ddAbs / peak) * 100 : 0;
    const base = Math.max(1, Math.abs(points[0].equity) > 100 ? Math.abs(points[0].equity) : Math.max(...points.map((x) => Math.abs(x.equity)), 1));
    const eqPct = ((p.equity - points[0].equity) / base) * 100;
    return { ...p, ddAbs, ddPct, eqPct };
  });

  const eqVals = enriched.map((p) => (mode === 'abs' ? p.equity : p.eqPct));
  const minEq = Math.min(...eqVals);
  const maxEq = Math.max(...eqVals);
  const eqRange = maxEq - minEq || 1;

  const ddVals = enriched.map((p) => (mode === 'abs' ? p.ddAbs : p.ddPct));
  const maxDd = Math.max(...ddVals, 1);

  const W = 760;
  const H_EQ = 210;
  const H_DD = 74;
  const PAD_L = 68;
  const PAD_R = 16;
  const PAD_T = 14;
  const PAD_B = 22;
  const chartW = W - PAD_L - PAD_R;

  const xAt = (i: number) => PAD_L + (i / (enriched.length - 1)) * chartW;
  const yEq = (v: number) => PAD_T + ((maxEq - v) / eqRange) * (H_EQ - PAD_T - 12);
  const yDd = (d: number) => 6 + (d / maxDd) * (H_DD - 14);

  const eqLine = enriched.map((p, i) => `${xAt(i).toFixed(1)},${yEq(mode === 'abs' ? p.equity : p.eqPct).toFixed(1)}`).join(' ');
  const ddLine = enriched.map((p, i) => `${xAt(i).toFixed(1)},${yDd(mode === 'abs' ? p.ddAbs : p.ddPct).toFixed(1)}`).join(' ');

  const active = hoverIdx !== null ? enriched[Math.min(enriched.length - 1, Math.max(0, hoverIdx))] : enriched[enriched.length - 1];
  const activeIdx = hoverIdx !== null ? Math.min(enriched.length - 1, Math.max(0, hoverIdx)) : null;

  const handleMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * W;
    const frac = (relX - PAD_L) / Math.max(1, chartW);
    const idx = Math.round(frac * (enriched.length - 1));
    setHoverIdx(Math.min(enriched.length - 1, Math.max(0, idx)));
  };

  const midIdx = Math.floor((enriched.length - 1) / 2);
  const fmtAxis = (v: number) =>
    mode === 'pct'
      ? `${v >= 0 ? '+' : ''}${v.toFixed(0)}%`
      : unit === 'R'
        ? `${v.toFixed(0)}R`
        : unit === 'points'
          ? `${fmtNum(v)}`
          : `$${Math.abs(v) >= 1000 ? `${(v / 1000).toFixed(1)}k` : fmtNum(v)}`;

  return (
    <div className="tv-chart-wrap">
      <div className="tv-chart-header">
        <div className="tv-chart-readout">
          <span className="tv-readout-date mono">{fmtDate(active.timestamp)}</span>
          <span className="tv-readout-val" style={{ color: active.equity >= 0 ? GREEN : RED }}>
            {mode === 'abs' ? fmtVal(active.equity, unit, true) : `${active.eqPct >= 0 ? '+' : ''}${active.eqPct.toFixed(1)}%`}
          </span>
          <span className="tv-readout-dd" style={{ color: AMBER }}>
            DD: {mode === 'abs' ? `-${fmtVal(active.ddAbs, unit)}` : `-${active.ddPct.toFixed(1)}%`}
          </span>
        </div>
        <div className="tv-mode-toggle" role="group" aria-label={lang === 'es' ? 'Unidad del gráfico' : 'Chart unit'}>
          <button type="button" className={mode === 'abs' ? 'active' : ''} onClick={() => setMode('abs')}>
            {unit === 'R' ? 'R' : unit === 'points' ? 'PTS' : 'USD'}
          </button>
          <button type="button" className={mode === 'pct' ? 'active' : ''} onClick={() => setMode('pct')}>
            %
          </button>
        </div>
      </div>

      {/* Main equity panel */}
      <svg
        viewBox={`0 0 ${W} ${H_EQ}`}
        className="tv-svg-main"
        onMouseMove={handleMove}
        onMouseLeave={() => setHoverIdx(null)}
        role="img"
        aria-label={lang === 'es' ? 'Curva de capital interactiva' : 'Interactive equity curve'}
      >
        <defs>
          <linearGradient id="tvEqFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={CYAN} stopOpacity="0.28" />
            <stop offset="100%" stopColor={CYAN} stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {[0, 0.33, 0.66, 1].map((t) => {
          const val = maxEq - t * eqRange;
          const y = yEq(val);
          return (
            <g key={t}>
              <line x1={PAD_L} x2={W - PAD_R} y1={y} y2={y} stroke="#e2e8f0" strokeDasharray="3 4" />
              <text x={PAD_L - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#64748b" fontFamily="DM Mono, monospace">
                {fmtAxis(val)}
              </text>
            </g>
          );
        })}
        <polygon fill="url(#tvEqFill)" points={`${xAt(0).toFixed(1)},${H_EQ - 12} ${eqLine} ${xAt(enriched.length - 1).toFixed(1)},${H_EQ - 12}`} />
        <polyline fill="none" stroke={CYAN} strokeWidth="2.1" points={eqLine} strokeLinejoin="round" />
        {activeIdx !== null && (
          <>
            <line x1={xAt(activeIdx)} x2={xAt(activeIdx)} y1={PAD_T} y2={H_EQ - 12} stroke="#94a3b8" strokeDasharray="3 3" />
            <circle cx={xAt(activeIdx)} cy={yEq(mode === 'abs' ? active.equity : active.eqPct)} r="4.5" fill={LIME} stroke="#ffffff" strokeWidth="2" />
          </>
        )}
      </svg>

      {/* Underwater drawdown panel */}
      <div className="tv-dd-label mono">{lang === 'es' ? 'DRAWDOWN (CAÍDA DESDE PICO)' : 'UNDERWATER DRAWDOWN'}</div>
      <svg
        viewBox={`0 0 ${W} ${H_DD + PAD_B}`}
        className="tv-svg-dd"
        onMouseMove={handleMove}
        onMouseLeave={() => setHoverIdx(null)}
        aria-label={lang === 'es' ? 'Panel de drawdown' : 'Drawdown panel'}
      >
        <defs>
          <linearGradient id="tvDdFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={RED} stopOpacity="0.06" />
            <stop offset="100%" stopColor={RED} stopOpacity="0.34" />
          </linearGradient>
        </defs>
        <line x1={PAD_L} x2={W - PAD_R} y1={6} y2={6} stroke="#cbd5e1" />
        <text x={PAD_L - 8} y={10} textAnchor="end" fontSize="9.5" fill="#64748b" fontFamily="DM Mono, monospace">
          0
        </text>
        <text x={PAD_L - 8} y={H_DD - 4} textAnchor="end" fontSize="9.5" fill={RED} fontFamily="DM Mono, monospace">
          -{mode === 'pct' ? `${maxDd.toFixed(0)}%` : fmtAxis(maxDd)}
        </text>
        <polygon fill="url(#tvDdFill)" points={`${xAt(0).toFixed(1)},6 ${ddLine} ${xAt(enriched.length - 1).toFixed(1)},6`} />
        <polyline fill="none" stroke={RED} strokeWidth="1.4" points={ddLine} />
        {activeIdx !== null && (
          <line x1={xAt(activeIdx)} x2={xAt(activeIdx)} y1={6} y2={H_DD - 4} stroke="#94a3b8" strokeDasharray="3 3" />
        )}
        {/* X-axis dates */}
        <text x={PAD_L} y={H_DD + 14} textAnchor="start" fontSize="10" fill="#64748b" fontFamily="DM Mono, monospace">
          {fmtDate(enriched[0].timestamp)}
        </text>
        <text x={xAt(midIdx)} y={H_DD + 14} textAnchor="middle" fontSize="10" fill="#64748b" fontFamily="DM Mono, monospace">
          {fmtDate(enriched[midIdx].timestamp)}
        </text>
        <text x={W - PAD_R} y={H_DD + 14} textAnchor="end" fontSize="10" fill="#64748b" fontFamily="DM Mono, monospace">
          {fmtDate(enriched[enriched.length - 1].timestamp)}
        </text>
      </svg>
    </div>
  );
}

/**
 * In-Sample / Out-of-Sample & 3-Window Walk-Forward honest validation panel.
 */
export function ValidationPanel({
  validation,
  note,
  lang,
}: {
  validation: StrategyValidation;
  note: string;
  lang: 'en' | 'es';
}) {
  const { is_60, oos_40, wf_folds, unit } = validation;
  const oosHeldUp = oos_40.pf >= 1.2 && oos_40.net > 0;
  const wfPositiveCount = wf_folds.filter((w) => w.net > 0).length;

  return (
    <div className="validation-wrap">
      <div className="val-callout">
        <div>
          <span className="eyebrow">{lang === 'es' ? 'Transparencia de validación' : 'Validation transparency'}</span>
          <p style={{ margin: '6px 0 0', fontSize: 13.5, lineHeight: 1.65, color: '#334155' }}>{note}</p>
        </div>
        <span className={`risk-pill ${oosHeldUp ? 'safe' : 'warn'}`}>
          {oosHeldUp
            ? lang === 'es'
              ? 'OOS consistente'
              : 'OOS consistent'
            : lang === 'es'
              ? 'OOS debilitado'
              : 'OOS weakened'}
        </span>
      </div>

      {/* Step 1: Visual explainer */}
      <div className="val-explain-grid">
        <div className="val-explain-card">
          <div className="mono val-step-tag">01 · {lang === 'es' ? 'HISTÓRICO 3 AÑOS' : '3-YEAR STANDARD'}</div>
          <h4>{lang === 'es' ? 'Objetivo de muestra larga' : 'Multi-regime history'}</h4>
          <p>
            {lang === 'es'
              ? `Esta ficha muestra hoy el histórico suministrado (${validation.start} → ${validation.end}). Re-test de 3 años tick a tick en curso.`
              : `Current sheet displays supplied history (${validation.start} → ${validation.end}). 3-year tick-by-tick re-test is in progress.`}
          </p>
        </div>
        <div className="val-explain-card">
          <div className="mono val-step-tag">02 · IN-SAMPLE / OOS</div>
          <h4>{lang === 'es' ? 'Prueba fuera de muestra' : 'Out-of-sample check'}</h4>
          <p>
            {lang === 'es'
              ? 'El 60% inicial se compara frente al 40% final no usado para ajustar reglas. Así se detecta el sobreajuste.'
              : 'First 60% is compared against the final unseen 40% to catch curve-fitting early.'}
          </p>
        </div>
        <div className="val-explain-card">
          <div className="mono val-step-tag">03 · WALK-FORWARD</div>
          <h4>{lang === 'es' ? 'Estabilidad por ventanas' : 'Rolling window consistency'}</h4>
          <p>
            {lang === 'es'
              ? `${wfPositiveCount} de ${wf_folds.length} ventanas cronológicas terminaron en positivo. Buscamos sistemas estables, no un solo mes de suerte.`
              : `${wfPositiveCount} of ${wf_folds.length} chronological windows closed positive. Consistency beats a single lucky month.`}
          </p>
        </div>
      </div>

      {/* Step 2: IS vs OOS side by side */}
      <div className="val-split-grid">
        {[
          { title: lang === 'es' ? 'In-Sample (60% inicial)' : 'In-Sample (first 60%)', data: is_60, accent: CYAN },
          { title: lang === 'es' ? 'Out-of-Sample (40% final)' : 'Out-of-Sample (final 40%)', data: oos_40, accent: oosHeldUp ? GREEN : AMBER },
        ].map((box) => (
          <div className="val-split-card" key={box.title}>
            <div className="val-split-top">
              <strong>{box.title}</strong>
              <span className="mono" style={{ fontSize: 11, color: 'var(--muted)' }}>
                {box.data.start} → {box.data.end}
              </span>
            </div>
            <div className="val-split-metrics">
              <div>
                <small>Profit Factor</small>
                <strong style={{ color: box.data.pf >= 1.25 ? GREEN : box.data.pf >= 1 ? AMBER : RED }}>
                  {box.data.pf.toFixed(2)}
                </strong>
              </div>
              <div>
                <small>{lang === 'es' ? 'Resultado neto' : 'Net result'}</small>
                <strong style={{ color: box.data.net >= 0 ? GREEN : RED }}>{fmtVal(box.data.net, unit, true)}</strong>
              </div>
              <div>
                <small>{lang === 'es' ? 'Acierto' : 'Win rate'}</small>
                <strong>{fmtPct(box.data.wr)}</strong>
              </div>
              <div>
                <small>Max DD</small>
                <strong style={{ color: AMBER }}>{fmtVal(box.data.max_dd, unit)}</strong>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Step 3: 3-Window Walk-Forward bars */}
      <div className="wf-panel">
        <div className="eyebrow" style={{ marginBottom: 12 }}>
          {lang === 'es' ? 'Ventanas cronológicas (Walk-Forward 3×)' : 'Chronological Windows (3× Walk-Forward)'}
        </div>
        <div className="wf-grid">
          {wf_folds.map((w, i) => {
            const pctWidth = Math.min(100, Math.max(8, (w.pf / 2.5) * 100));
            const color = w.pf >= 1.25 ? GREEN : w.pf >= 1 ? AMBER : RED;
            return (
              <div className="wf-card" key={w.label ?? i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <strong>{lang === 'es' ? `Ventana ${i + 1}` : w.label ?? `Window ${i + 1}`}</strong>
                  <span className="mono" style={{ color, fontWeight: 700, fontSize: 13 }}>
                    PF {w.pf.toFixed(2)}
                  </span>
                </div>
                <div className="wf-bar-track">
                  <div className="wf-bar-fill" style={{ width: `${pctWidth}%`, background: color }} />
                </div>
                <div className="mono" style={{ fontSize: 11, color: 'var(--muted)', display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <span style={{ whiteSpace: 'nowrap' }}>{w.start} → {w.end}</span>
                  <span style={{ color: w.net >= 0 ? GREEN : RED, fontWeight: 700, whiteSpace: 'nowrap' }}>{fmtVal(w.net, unit, true)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step 4: Monthly Returns Heatmap */}
      <div className="wf-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
          <div className="eyebrow" style={{ marginBottom: 0 }}>
            {lang === 'es' ? 'Resultados mensuales' : 'Monthly Returns'}
          </div>
          <span className="mono" style={{ fontSize: 11.5, color: 'var(--muted)' }}>
            {validation.positive_months}/{validation.total_months}{' '}
            {lang === 'es' ? 'meses positivos' : 'positive months'}
          </span>
        </div>
        <div className="month-grid">
          {validation.monthly.map((mo) => (
            <div className={`month-cell ${mo.net > 0 ? 'pos' : mo.net < 0 ? 'neg' : 'flat'}`} key={mo.month}>
              <span className="mono month-label">{mo.month}</span>
              <strong className="mono">{fmtVal(mo.net, unit, true)}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
