import type { CatalogProduct } from '@/lib/marketplace-catalog';
import {
  deliveryApplies,
  estimateRoadKm,
  quoteHaulageNgn,
} from '@/lib/ogun-delivery-route';
import { formatNgn } from '@/lib/paystack-escrow';

function daysBetween(start: string, end: string) {
  if (!start || !end) return 0;
  const a = new Date(`${start}T12:00:00`).getTime();
  const b = new Date(`${end}T12:00:00`).getTime();
  return Math.max(0, Math.round((b - a) / 86400000));
}

export type PricingDraft = {
  product: CatalogProduct;
  startDate: string;
  endDate: string;
  hours: number;
  quantity: number;
  needDelivery: boolean;
  lga: string;
  routeDistanceKm?: number;
  deliveryFeeNgn?: number;
  siteLat?: number;
  siteLng?: number;
};

function deliveryLine(draft: PricingDraft): { fee: number; km: number } {
  if (!deliveryApplies(draft.product, draft.needDelivery)) return { fee: 0, km: 0 };
  const siteOverride =
    draft.siteLat != null && draft.siteLng != null
      ? { lat: draft.siteLat, lng: draft.siteLng }
      : null;
  const km =
    draft.routeDistanceKm ??
    estimateRoadKm(draft.product.location, draft.lga, siteOverride);
  const fee = draft.deliveryFeeNgn ?? quoteHaulageNgn(km, draft.product);
  return { fee, km };
}

export function calcMarketplaceAmount(draft: PricingDraft): {
  amount: number;
  breakdown: string;
  deliveryKm?: number;
  deliveryFee?: number;
} {
  const p = draft.product;
  const { fee: delivery, km } = deliveryLine(draft);
  const deliverySuffix =
    delivery > 0
      ? ` + ${formatNgn(delivery)} haulage (~${km.toFixed(1)} km)`
      : '';

  if (p.kind === 'material') {
    const qty = Math.max(p.minQty ?? 1, draft.quantity || 0);
    const unit = p.pricePerUnit ?? 0;
    return {
      amount: qty * unit + delivery,
      breakdown: `${qty} ${p.unit}${qty === 1 ? '' : 's'} × ${formatNgn(unit)}${deliverySuffix}`,
      deliveryKm: delivery ? km : undefined,
      deliveryFee: delivery || undefined,
    };
  }
  if (p.mobility === 'stationary') {
    const hrs = Math.max(1, draft.hours || 0);
    const rate = p.rateHourly ?? 0;
    return {
      amount: hrs * rate,
      breakdown: `${hrs} hour${hrs === 1 ? '' : 's'} × ${formatNgn(rate)} (fixed plant)`,
    };
  }
  const days = Math.max(1, daysBetween(draft.startDate, draft.endDate) || 1);
  const rate = p.rateDaily ?? 0;
  const caution = p.cautionFeeNgn ?? 0;
  const hire = days * rate + delivery;
  return {
    amount: hire + caution,
    breakdown: `${days} day${days === 1 ? '' : 's'} × ${formatNgn(rate)}${deliverySuffix}${caution ? ` + ${formatNgn(caution)} caution` : ''}`,
    deliveryKm: delivery ? km : undefined,
    deliveryFee: delivery || undefined,
  };
}