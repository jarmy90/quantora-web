import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { getCommercialCatalog } from '../commercial/server';
import { t } from '../i18n';
import { getActiveLocale, toTag } from '../i18n/locale';
import '../styles/app.css';

/**
 * `/checkout/success` — informational only.
 *
 * This page NEVER grants access: paid/active state comes exclusively from
 * the signed Stripe webhook. It only confirms the session ended and points
 * the visitor to their account, where entitlements appear after the webhook.
 */
function CheckoutSuccess() {
  const lang = toTag(getActiveLocale()) === 'es' ? 'es' : 'en';
  const [stripeMode, setStripeMode] = useState<'live' | 'test' | 'unconfigured'>('unconfigured');
  const [checked, setChecked] = useState(false);

  if (!checked) {
    setChecked(true);
    void (async () => {
      try {
        const catalog = await getCommercialCatalog();
        setStripeMode(catalog.stripeMode);
      } catch {
        // Keep safe default
      }
    })();
  }

  const isLive = stripeMode === 'live';

  return (
    <main className="wrap" style={{ textAlign: 'center', padding: '90px 0' }}>
      <div className="eyebrow">
        {isLive
          ? lang === 'es'
            ? 'Pago procesado con Stripe'
            : 'Processed via Stripe'
          : t('checkout.testBadge')}
      </div>
      <h1 style={{ fontSize: 'clamp(30px,5vw,52px)', margin: '14px 0' }}>
        {isLive
          ? lang === 'es'
            ? 'Pago recibido'
            : 'Payment received'
          : t('checkout.successTitle')}
      </h1>
      <p className="muted" style={{ maxWidth: 520, margin: '0 auto 24px' }}>
        {isLive
          ? lang === 'es'
            ? 'Tu pago ha sido enviado a Stripe. El acceso y la descarga .ex5 aparecen en tu cuenta en cuanto se confirma el webhook firmado; esta página por sí sola no concede acceso.'
            : 'Your payment was submitted to Stripe. Access and your protected .ex5 download appear in your account once the signed webhook confirms settlement — this page alone grants nothing.'
          : t('checkout.successBody')}
      </p>
      <Link className="btn primary" to="/account">
        {t('checkout.goAccount')}
      </Link>
    </main>
  );
}

export const Route = createFileRoute('/checkout/success')({ component: CheckoutSuccess });
