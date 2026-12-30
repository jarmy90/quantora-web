/**
 * Checkout CTAs — supports both Stripe Test Mode and Live Mode when enabled
 * via the server-only PAYMENTS_ENABLED flag. Enforces explicit EU digital
 * content withdrawal waiver (Directive 2011/83/EU / TRLGDCU Art. 103.m)
 * before starting Stripe Checkout. Client never sends prices.
 */
import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { t } from '../i18n';
import { getActiveLocale, toTag } from '../i18n/locale';
import { createTestCheckoutSession } from '../domain/payments/server';

export function CheckoutCtas({
  productId,
  stripeMode,
}: {
  productId: string;
  stripeMode?: 'live' | 'test' | 'unconfigured';
}) {
  const lang = toTag(getActiveLocale()) === 'es' ? 'es' : 'en';
  const [busy, setBusy] = useState<'purchase' | 'rental' | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start(billingModel: 'purchase' | 'rental') {
    if (!accepted) {
      setError(
        lang === 'es'
          ? 'Confirma primero las condiciones de descarga digital para continuar.'
          : 'Please accept the digital delivery terms before continuing.',
      );
      return;
    }
    setBusy(billingModel);
    setError(null);
    try {
      const result = await createTestCheckoutSession({ data: { productId, billingModel } });
      if (!result.ok) {
        setError(t(result.error === 'auth_required' ? 'checkout.signInRequired' : 'checkout.unavailable'));
        return;
      }
      window.location.href = result.url;
    } catch {
      setError(t('checkout.unavailable'));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #e2e8f0' }} aria-label="Stripe Checkout">
      {stripeMode === 'test' && (
        <div
          className="mono"
          style={{
            fontSize: 10.5,
            fontWeight: 700,
            color: '#92400e',
            background: '#fef3c7',
            border: '1px solid #fcd34d',
            borderRadius: 6,
            padding: '4px 8px',
            marginBottom: 10,
            textAlign: 'center',
          }}
        >
          {lang === 'es' ? 'MODO TEST — SIN CARGO REAL' : 'TEST MODE — NO REAL CHARGE'}
        </div>
      )}
      <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 11.5, lineHeight: 1.5, color: '#475569', marginBottom: 10, cursor: 'pointer' }}>
        <input
          type="checkbox"
          checked={accepted}
          onChange={(e) => setAccepted(e.target.checked)}
          style={{ marginTop: 3 }}
        />
        <span>
          {lang === 'es' ? (
            <>
              Acepto los <Link to="/legal/terms" style={{ color: '#0b5cad', textDecoration: 'underline' }}>Términos</Link> y el acceso inmediato al binario digital (.ex5), reconociendo la pérdida del derecho de desistimiento de 14 días tras la descarga (art. 103.m TRLGDCU).
            </>
          ) : (
            <>
              I accept the <Link to="/legal/terms" style={{ color: '#0b5cad', textDecoration: 'underline' }}>Terms</Link> and request immediate access to the digital .ex5 download, waiving the 14-day EU withdrawal right upon delivery (Directive 2011/83/EU).
            </>
          )}
        </span>
      </label>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button
          type="button"
          className="btn primary"
          style={{ width: '100%', textAlign: 'center' }}
          disabled={busy !== null}
          onClick={() => void start('rental')}
        >
          {busy === 'rental'
            ? t('checkout.redirecting')
            : lang === 'es'
              ? 'Alquilar ahora — €10/mes'
              : 'Rent Now — €10/mo'}
        </button>
        <button
          type="button"
          className="btn"
          style={{ width: '100%', textAlign: 'center' }}
          disabled={busy !== null}
          onClick={() => void start('purchase')}
        >
          {busy === 'purchase'
            ? t('checkout.redirecting')
            : lang === 'es'
              ? 'Comprar licencia — €300'
              : 'Buy Lifetime — €300'}
        </button>
      </div>
      {error && (
        <p role="alert" style={{ fontSize: 12, color: '#b91c1c', margin: '10px 0 0', fontWeight: 600 }}>
          {error}
        </p>
      )}
    </div>
  );
}
