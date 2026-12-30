/**
 * QNT-0012 · Read-only commercial server function.
 *
 * Exposes safe commercial metadata, public feature flags, current Stripe mode
 * (`test` / `live` / `unconfigured`, zero secrets), and live per-product
 * availability from the payment ledger (`products` + `product_files`).
 */
import { createServerFn } from '@tanstack/react-start';
import { getPublicFeatureFlags } from '../config';
import { getProductAvailability } from '../domain/commercial/rules';
import type { ProductStatus } from '../domain/commercial/product';
import { getPaymentLedger } from '../domain/payments/ledger';
import { STRIPE_TEST_CURRENCY, STRIPE_TEST_PRICES } from '../domain/payments/prices';
import { inspectStripeEnvironment, type StripeRuntimeMode } from '../domain/payments/stripe-env';
import { commercialCatalog, type CommercialCatalogEntry } from './catalog';

export type CommercialCatalogPayload = {
  flags: {
    authEnabled: boolean;
    paymentsEnabled: boolean;
    downloadsEnabled: boolean;
    demoMonitoringEnabled: boolean;
  };
  stripeMode: StripeRuntimeMode;
  products: CommercialCatalogEntry[];
};

export const getCommercialCatalog = createServerFn().handler(
  async (): Promise<CommercialCatalogPayload> => {
    const flags = getPublicFeatureFlags();
    const stripe = inspectStripeEnvironment();
    const ledger = await getPaymentLedger();

    const products: CommercialCatalogEntry[] = [];
    for (const entry of commercialCatalog) {
      if (!ledger) {
        products.push(entry);
        continue;
      }
      try {
        const liveState = await ledger.productState(entry.productId);
        if (!liveState) {
          products.push({
            ...entry,
            productStatus: 'coming_soon',
            commercialDownloadEnabled: false,
            availability: { canStartCheckout: false, canDownload: false, canNotify: true },
          });
          continue;
        }
        const status = liveState.status as ProductStatus;
        const downloadEnabled = liveState.commercialDownloadEnabled === true;
        const activePlans =
          status === 'available' && downloadEnabled
            ? [
                {
                  status: 'active' as const,
                  billingModel: 'purchase' as const,
                  billingInterval: 'one_time' as const,
                  priceAmountMinor: STRIPE_TEST_PRICES.purchase.amountMinor,
                  currency: STRIPE_TEST_CURRENCY,
                },
                {
                  status: 'active' as const,
                  billingModel: 'rental' as const,
                  billingInterval: 'monthly' as const,
                  priceAmountMinor: STRIPE_TEST_PRICES.rental.amountMinor,
                  currency: STRIPE_TEST_CURRENCY,
                },
              ]
            : [];
        const availability = getProductAvailability(
          { status, commercialDownloadEnabled: downloadEnabled },
          activePlans,
        );
        products.push({
          ...entry,
          productStatus: status,
          commercialDownloadEnabled: downloadEnabled,
          availability: {
            canStartCheckout: availability.canStartCheckout,
            canDownload: availability.canDownload,
            canNotify: availability.canNotify,
          },
        });
      } catch {
        products.push(entry);
      }
    }

    return {
      flags,
      stripeMode: stripe.stripeMode,
      products,
    };
  },
);
