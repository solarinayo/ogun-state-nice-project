import type { CouponDustCoupon, CouponStop } from '@/components/ui/coupon-dust-checkout';

const OGUN: CouponStop[] = [
  [0, '#0AA516'],
  [0.45, '#15492D'],
  [1, '#F8BB86'],
];

const FOREST: CouponStop[] = [
  [0, '#15492D'],
  [0.5, '#0AA516'],
  [1, '#a8efb4'],
];

const WARM: CouponStop[] = [
  [0, '#F8BB86'],
  [0.5, '#f6c9ec'],
  [1, '#eef3c4'],
];

/** Marketplace promo tickets for escrow checkout (demo — not billing yet). */
export const OGUN_ESCROW_COUPONS: CouponDustCoupon[] = [
  { code: 'SOURCEAM10', percent: 10, tint: OGUN },
  { code: 'CLUSTER5', percent: 5, tint: FOREST },
  { code: 'WARM15', percent: 15, tint: WARM },
];

export const OGUN_ESCROW_SHIPPING: [string, string, number][] = [
  ['Standard delivery', '3–5 working days', 0],
  ['Express (LGA)', '1–2 working days', 12_500],
];