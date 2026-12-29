import { createFileRoute } from '@tanstack/react-router';
import { LegalShell, type LegalSection } from '../components/LegalShell';
import '../styles/app.css';

const sections: LegalSection[] = [
  {
    heading: '1. Data We Process (GDPR / RGPD)',
    body: 'Quantora MT5 uses Supabase Auth for optional user accounts (/register and /login). When you create an account, we process your email address, authentication tokens and essential session metadata solely to authenticate your session and prepare future license management. We do not sell personal data.',
  },
  {
    heading: '2. Legal Basis & Processors',
    body: 'Processing is based on contract performance or pre-contractual request (GDPR Art. 6(1)(b)) and legitimate interest in service security (Art. 6(1)(f)). Technical processors used to operate the site include Vercel (hosting/SSR) and Supabase (authentication/database). When live Stripe payments are enabled, Stripe will act as payment processor.',
  },
  {
    heading: '3. Cookies & Local Storage',
    body: 'This site currently uses strictly necessary technical cookies only: HttpOnly session cookies for authenticated users (Supabase Auth) and the language preference cookie (quantora_locale). Under EU ePrivacy / Spanish LSSI-CE Art. 22.2, strictly necessary cookies do not require prior advertising consent. No third-party ad pixels or tracking cookies are loaded. If optional analytics or advertising cookies are added later, a consent banner will be deployed first.',
  },
  {
    heading: '4. Your Rights & Data Retention',
    body: 'Under the GDPR, you may request access, rectification, erasure, restriction, objection or portability of your personal data, and lodge a complaint with the Spanish Data Protection Agency (AEPD, www.aepd.es). Account records are retained while your account remains active or as required by applicable law.',
  },
  {
    heading: '5. Pre-Launch Controller Identification',
    body: 'Formal Data Controller identity (full legal name / company name, NIF/CIF, postal address in Spain and dedicated privacy email) must be finalized and reviewed by legal counsel before enabling commercial checkout or third-party analytics.',
  },
];

export const Route = createFileRoute('/legal/privacy')({
  component: () => (
    <LegalShell
      title="Privacy & Cookies Policy"
      updated="2026-12-29"
      sections={sections}
    />
  ),
});
