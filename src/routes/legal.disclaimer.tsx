import { createFileRoute } from '@tanstack/react-router';
import { LegalShell, type LegalSection } from '../components/LegalShell';
import '../styles/app.css';

const sections: LegalSection[] = [
  {
    heading: '1. General Disclaimer',
    body: 'Quantora MT5 publishes technical documentation, historical backtest exports, real-tick research studies and MetaTrader 5 software evaluations. Unless explicitly linked to a verified live account, all performance metrics, charts and validation splits shown on this site represent historical backtests or research simulations — NOT live trading results.',
  },
  {
    heading: '2. No Investment, Financial, Legal or Tax Advice',
    body: 'Nothing on this website constitutes investment advice, portfolio management, trading signals, legal advice or tax advice. Content is provided strictly for informational and software-evaluation purposes and is not a recommendation or solicitation to buy or sell any financial instrument.',
  },
  {
    heading: '3. Backtest Exports vs. Live Execution',
    body: 'Historical backtests (including real-tick studies and owner-supplied exports) cannot guarantee future performance. Live trading introduces variable spreads, commissions, slippage, swap/financing, latency, requotes and broker-specific symbol differences that can materially change outcomes — including turning positive backtests into losses.',
  },
  {
    heading: '4. Explicit Research Transparency',
    body: 'Quantora labels whether each dataset includes broker commissions or excludes them, separates In-Sample vs Out-of-Sample checks, flags higher-risk methods (such as capped martingale) and publishes rejected strategies in the 3-Year Research Lab transparency archive.',
  },
  {
    heading: '5. Pre-Launch Legal Review',
    body: 'This disclaimer reflects Quantora MT5’s current software-only model. Final operator entity disclosures, regulatory perimeter confirmation (non-advisory software) and jurisdiction terms must be verified by qualified Spanish/EU counsel before live commercial billing opens.',
  },
];

export const Route = createFileRoute('/legal/disclaimer')({
  component: () => (
    <LegalShell
      title="Disclaimer"
      updated="2026-12-29"
      sections={sections}
    />
  ),
});
