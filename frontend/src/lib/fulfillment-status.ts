import type { TrackedBooking } from '@/components/dashboard/MarketplaceBookingFlow';

export const FULFILLMENT_PIPELINE = ['Paid', 'In progress', 'Delivered', 'Completed'] as const;

export type FulfillmentRole = 'customer' | 'vendor';

export function nextFulfillmentStatus(
  current: TrackedBooking['status'],
  role: FulfillmentRole,
): TrackedBooking['status'] | null {
  if (role === 'vendor') {
    if (current === 'Paid') return 'In progress';
    if (current === 'In progress') return 'Delivered';
    return null;
  }
  if (current === 'Delivered') return 'Completed';
  return null;
}

export function advanceActionLabel(current: TrackedBooking['status'], role: FulfillmentRole) {
  const next = nextFulfillmentStatus(current, role);
  if (!next) return null;
  if (role === 'vendor') {
    if (next === 'In progress') return 'Mark in progress on site';
    if (next === 'Delivered') return 'Mark delivered / handover done';
  }
  return 'Confirm completion & release escrow';
}