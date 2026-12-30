import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { getCommercialCatalog } from '../commercial/server';
import { t } from '../i18n';
import { getActiveLocale, toTag } from '../i18n/locale';
import '../styles/app.css';

/** `/checkout/cancel` — the session was cancelled; nothing was charged. */
function CheckoutCancel() {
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

  return (
    <main className="wrap" style={{ textAlign: 'center', padding: '90px 0' }}>
      <div className="eyebrow">
        {stripeMode === 'live'
          ? lang === 'es'
            ? 'Checkout cancelado'
            : 'Checkout cancelled'
          : t('checkout.testBadge')}
      </div>
      <h1 style={{ fontSize: 'clamp(30px,5vw,52px)', margin: '14px 0' }}>{t('checkout.cancelTitle')}</h1>
      <p className="muted" style={{ maxWidth: 520, margin: '0 auto 24px' }}>
        {stripeMode === 'live'
          ? lang === 'es'
            ? 'No se realizó ningún cargo. Puedes retomar la compra o alquiler en cualquier momento desde la ficha de la estrategia.'
            : 'Nothing was charged. You can restart checkout from the strategy page at any time.'
          : t('checkout.cancelBody')}
      </p>
      <Link className="btn primary" to="/strategies">
        {t('detail.backCatalog')}
      </Link>
    </main>
  );
}

export const Route = createFileRoute('/checkout/cancel')({ component: CheckoutCancel });
