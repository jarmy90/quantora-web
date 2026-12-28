# QUANTORA MT5 — Master Plan (TradingView Visuals × MQL5 Conversion × 3Y Validation)

**Fecha:** 2026-12-28  
**Repo:** `https://github.com/jarmy90/quantora-web` (rama de trabajo actual: `feat/phase1-p0-and-ux`)  
**Producción actual:** `https://www.quantoramt5.com/` (`PAYMENTS_ENABLED=false`)

---

## 1. Posicionamiento
Ser el marketplace de referencia en español e inglés para **alquiler y compra de Expert Advisors (MT5)** orientado a traders de nivel bajo-medio: **la claridad visual de TradingView Scripts** + **la estructura de confianza y conversión de MQL5 Market**, sin banners engañosos ni jerga de programador.

## 2. Fases de Ejecución

### Fase 1 (`P0` — Completada en `feat/phase1-p0-and-ux`)
- H1 corregido en EN/ES (`"Find an Expert Advisor you can understand."` / `"Encuentra un Expert Advisor y compruébalo."`).
- Eliminados errores visibles de codificación (`â†’`, `owner\u2019s`, ``).
- Localización 100% español en tarjetas y fichas (títulos, descripciones, fechas, `al mes`, guardrails).
- Enums internos traducidos a lenguaje claro (`M15`, `M30`, `Hard SL`, `No Grid`, `No Martingale`, costes).
- Navbar global restaurada en páginas de detalle.
- 7 cajas vacías `"Not available"` colapsadas en 1 banner honesto.

### Fase 2 (`P1` — Completada en `feat/phase1-p0-and-ux`)
- Hero en 2 columnas con tarjeta insignia y vista previa de curva real.
- Cuadrícula equilibrada de 3 columnas (`grid-3`), métricas `2×3` en móvil, chips de filtro (`Gold`, `Nasdaq-100`, `M15`, `M30`, `PF ≥ 1.25`), ordenación y tabla comparativa lado a lado.
- Gráficos duales interactivos **Equity + Underwater Drawdown** (ejes, fechas, tooltip, toggle `USD/PTS` vs `%`).
- Pestañas estilo TradingView (`Resumen` \| `Curva y Drawdown` \| `Validación IS/OOS/WF` \| `Reglas y Setup` \| `Cambios`).
- Barra lateral fija estilo MQL5 Market con escalado lógico de alquiler (`€29/mes · €69/3m · €119/6m · €199/año` vs compra `€349` `[HIPÓTESIS]`, claramente marcado hasta activar pagos).
- **Validación real IS/OOS/Walk-Forward** calculada en `public-strategies/validation-splits.json` sin inventar datos.

### Fase 3 (Siguiente ola técnica — `0 €`)
1. **Backtesting tick-a-tick de 3 años (`2023–2026`):** Usando los CSV reales en `C:\Users\hp\Downloads\backtesting\` (`USTEC`, `XAUUSD`, `BTCUSD`, `US500`, `EURUSD`), incorporar progresivamente **Sosnoff VolCrush (`XAUUSD`, HOLD `PF 2.92` con comisión `$0.07/oz`)** y **BTC Canal M5 (`Cap 4`, etiquetado `⚠️ Martingala / Riesgo Alto`)**, y re-ejecutar `First Triangle` sobre 3 años cuando esté el `.mq5` exacto.
2. **Capturas reales anotadas de MT5:** 1–3 capturas de gráfico mostrando entrada, SL y trailing por cada EA + 3 capturas reales en `/how-to-install`.
3. **Demos gratuitas `.ex5` para Strategy Tester:** permitir probar cada bot en el tester de MT5 antes de pagar (como en MQL5 Market).
4. **Limpieza de peso del repo (`119 MB`):** sacar los `.zip` heredados fuera de Git (o LFS/releases) cuando el propietario confirme respaldo externo.

### Fase 4 (Pagos reales, Terceros y Marketing)
1. **Marketplace de terceros (`/submit-ea`):** formulario de envío de bots MT5 externos → Quantora realiza backtest independiente de 3 años + IS/OOS/WF → publica bajo comisión **`20%`** (benchmark MQL5 Market + retención de 7 días antifraude).
2. **Activación Stripe Live (`PAYMENTS_ENABLED=true`):** *Escalado obligatorio al propietario (Categoría A/B)* para fijar precios definitivos, términos, política de reembolsos y entidad fiscal/facturación.
3. **Marketing orgánico:** vídeos cortos de 60s mostrando pruebas en MT5 Strategy Tester, scripts educativos en TradingView, comparativas SEO (`best mt5 expert advisor xauusd / ustec`).
