import { createFileRoute } from '@tanstack/react-router';
import { LegalShell, type LegalSection } from '../components/LegalShell';
import '../styles/app.css';

const sections: LegalSection[] = [
  {
    heading: '1. Scope & Service Status',
    body: 'Quantora MT5 (www.quantoramt5.com) publishes historical backtest analysis and MetaTrader 5 Expert Advisor (EA) software documentation. Commercial live checkout and paid binary downloads are currently disabled in production while legal, tax and licensing documentation is finalized.',
  },
  {
    heading: '2. Software License (Not Financial Advice)',
    body: 'Any future paid purchase (€300 one-time) or monthly rental (€10/month) grants a limited, non-exclusive, non-transferable license to run the compiled .ex5 software on MetaTrader 5 under the permitted activation rules. Source code (.mq5) is not included, and redistribution, reverse engineering or resale is prohibited.',
  },
  {
    heading: '3. Digital Content Withdrawal Right (EU)',
    body: 'In accordance with Directive 2011/83/EU and Article 103.m of Spain’s TRLGDCU, once live checkout opens, downloading or accessing digital software (.ex5) immediately after payment requires express prior consent acknowledging loss of the 14-day withdrawal right upon delivery. Until live payments open, no charges are processed.',
  },
  {
    heading: '4. Acceptable Use & Account Protection',
    body: 'You agree not to misuse the site, attempt unauthorized access, scrape restricted endpoints, or misrepresent Quantora metrics. Account holders are responsible for safeguarding login credentials and reporting suspected unauthorized use immediately.',
  },
  {
    heading: '5. Limitation of Liability & Updates',
    body: 'To the fullest extent permitted by applicable law, Quantora MT5 is provided “as is” without warranty of trading profitability, uninterrupted availability or error-free broker execution. Operator entity details (NIF/CIF, registered address and governing jurisdiction) will be published here and reviewed by qualified counsel before live payments are enabled.',
  },
];

export const Route = createFileRoute('/legal/terms')({
  component: () => (
    <LegalShell
      title="Terms of Use & Licensing"
      updated="2026-12-29"
      sections={sections}
    />
  ),
});
