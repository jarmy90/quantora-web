/**
 * QNT-0012 · Safe commercial catalog.
 *
 * Derived from the published public strategies AND verified 3Y Lab EAs that
 * have compiled `.ex5` binaries uploaded to private storage (`ea-vault`).
 * Exposes only commercially safe fields: productId, strategyId, displayName,
 * productStatus, deliveryFormat, commercialDownloadEnabled and derived
 * availability. No sources, paths, vault references, filenames, hashes,
 * sourceArchive or credentials ever cross this boundary.
 */
import { publicStrategies } from '../catalog';
import { RESEARCH_LAB_PIPELINE } from '../data/strategyMeta';
import { getProductAvailability } from '../domain/commercial/rules';
import type { ProductStatus } from '../domain/commercial/product';

export type CommercialCatalogEntry = {
  productId: string;
  strategyId: string;
  displayName: string;
  productStatus: ProductStatus;
  deliveryFormat: 'ex5';
  commercialDownloadEnabled: boolean;
  availability: {
    canStartCheckout: boolean;
    canDownload: boolean;
    canNotify: boolean;
  };
};

export function buildCommercialCatalog(): CommercialCatalogEntry[] {
  const byProductId = new Map<string, CommercialCatalogEntry>();

  for (const strategy of publicStrategies) {
    if (!strategy.productId || !strategy.productStatus) continue;
    const status = strategy.productStatus as ProductStatus;
    const availability = getProductAvailability(
      {
        status,
        commercialDownloadEnabled: strategy.commercialDownloadEnabled === true,
      },
      [],
    );
    byProductId.set(strategy.productId, {
      productId: strategy.productId,
      strategyId: strategy.id,
      displayName: strategy.name,
      productStatus: status,
      deliveryFormat: 'ex5',
      commercialDownloadEnabled: strategy.commercialDownloadEnabled === true,
      availability: {
        canStartCheckout: availability.canStartCheckout,
        canDownload: availability.canDownload,
        canNotify: availability.canNotify,
      },
    });
  }

  for (const labItem of RESEARCH_LAB_PIPELINE) {
    if (labItem.status === 'rejected' || !labItem.eaBinary) continue;
    if (byProductId.has(labItem.id)) continue;
    const status: ProductStatus = 'coming_soon';
    const availability = getProductAvailability(
      { status, commercialDownloadEnabled: false },
      [],
    );
    byProductId.set(labItem.id, {
      productId: labItem.id,
      strategyId: labItem.id,
      displayName: labItem.name,
      productStatus: status,
      deliveryFormat: 'ex5',
      commercialDownloadEnabled: false,
      availability: {
        canStartCheckout: availability.canStartCheckout,
        canDownload: availability.canDownload,
        canNotify: availability.canNotify,
      },
    });
  }

  return [...byProductId.values()].sort((a, b) => a.productId.localeCompare(b.productId));
}

/** Snapshot evaluated once at module load from the versioned public catalog. */
export const commercialCatalog: CommercialCatalogEntry[] = buildCommercialCatalog();
