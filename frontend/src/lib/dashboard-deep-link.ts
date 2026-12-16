import type { NiceBoardView } from '@/components/dashboard/NiceDashboard';

const VIEWS = new Set<string>([
  'dashboard',
  'tasks',
  'marketplace',
  'orders',
  'incoming',
  'settings',
  'sell',
  'listing',
  'checkout',
  'calendar',
  'analytics',
  'team',
  'help',
  'products',
  'approvals',
  'moderation',
  'incoming-quotes',
  'quotations',
]);

type SearchParamsLike = { get(name: string): string | null };

export function parseDashboardDeepLink(params: SearchParamsLike | null | undefined) {
  const rawView = params?.get('view');
  const view = rawView && VIEWS.has(rawView) ? (rawView as NiceBoardView) : null;
  const q = params?.get('q')?.trim() ?? '';
  const loc = params?.get('loc')?.trim() ?? '';
  const product = params?.get('product')?.trim() ?? '';
  return { view, q, loc, product: product || null };
}

export function dashboardHref(input: {
  view: 'tasks' | 'marketplace' | 'dashboard';
  q?: string;
  loc?: string;
  product?: string;
}) {
  const p = new URLSearchParams();
  p.set('view', input.view);
  if (input.q) p.set('q', input.q);
  if (input.loc) p.set('loc', input.loc);
  if (input.product) p.set('product', input.product);
  return `/dashboard?${p.toString()}`;
}

export function loginThenDashboard(dest: string) {
  return `/login/customer?next=${encodeURIComponent(dest)}`;
}