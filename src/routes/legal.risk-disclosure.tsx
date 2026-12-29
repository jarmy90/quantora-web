import { createFileRoute } from '@tanstack/react-router';
import { LegalShell, type LegalSection } from '../components/LegalShell';
import '../styles/app.css';

const sections: LegalSection[] = [
  {
    heading: '1. Substantial Risk of Capital Loss',
    body: 'Trading leveraged CFDs, forex, indices, gold and cryptocurrencies involves a high risk of losing money rapidly due to leverage. You should only trade with risk capital you can afford to lose entirely. Past or backtested performance is never indicative of future results.',
  },
  {
    heading: '2. Historical Backtests Are Not Live Trading',
    body: 'Metrics, equity curves, drawdown panels and walk-forward windows on Quantora MT5 are generated from historical data exports and research simulations. They are subject to selection bias, regime shifts and ideal execution assumptions. Even strategies that perform well in Out-of-Sample testing can lose money immediately in live markets.',
  },
  {
    heading: '3. Costs, Slippage & Tail Events',
    body: 'Real execution faces bid/ask spreads, commissions, overnight swaps, gaps, slippage and liquidity shocks. Some strategies in our Research Lab are explicitly marked as high-risk (including capped martingale recovery), which can exhibit high win rates alongside severe single-sequence tail losses.',
  },
  {
    heading: '4. Automated Software & Broker Risk',
    body: 'Expert Advisors depend on MetaTrader 5, broker connectivity, VPS uptime, correct symbol suffixes and accurate user lot-sizing. Software defects, disconnects or misconfiguration can trigger unintended orders or losses. Always evaluate every EA on a demo account first.',
  },
  {
    heading: '5. User Responsibility',
    body: 'You are solely responsible for verifying symbol specifications, contract sizes, broker conditions, position sizing and legal eligibility in your country before running any automated strategy.',
  },
];

export const Route = createFileRoute('/legal/risk-disclosure')({
  component: () => (
    <LegalShell
      title="Risk Disclosure"
      updated="2026-12-29"
      sections={sections}
    />
  ),
});
