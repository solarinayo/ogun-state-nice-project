'use client';

import { MapPin, Package, Truck } from 'lucide-react';
import { formatNgn } from '@/lib/paystack-escrow';
import type { TrackedBooking } from '@/components/dashboard/MarketplaceBookingFlow';
import { FULFILLMENT_PIPELINE, type FulfillmentRole } from '@/lib/fulfillment-status';
import { useLocale } from '@/contexts/LocaleContext';

function statusTone(status: TrackedBooking['status']) {
  if (status === 'Completed' || status === 'Delivered') {
    return 'text-[var(--fy-text)] bg-[var(--fy-soft)]';
  }
  if (status === 'In progress') return 'text-[var(--fy-amber)] bg-[var(--fy-amber-bg)]';
  return 'text-[var(--fy-mark)] bg-[var(--fy-soft)]';
}

function advanceLabel(status: TrackedBooking['status'], role: FulfillmentRole, tr: (k: string) => string) {
  if (role === 'vendor') {
    if (status === 'Paid') return tr('track.advance.inProgress');
    if (status === 'In progress') return tr('track.advance.delivered');
    return null;
  }
  if (status === 'Delivered') return tr('track.advance.complete');
  return null;
}

export function TrackingView({
  q,
  items,
  role = 'customer',
  onAdvance,
  onBookMachine,
  onShopMaterials,
}: {
  q: string;
  items: TrackedBooking[];
  role?: FulfillmentRole;
  onAdvance?: (id: string) => void;
  onBookMachine: () => void;
  onShopMaterials: () => void;
}) {
  const { t } = useLocale();
  const hay = q.trim().toLowerCase();
  const shown = items.filter((item) => {
    if (!hay) return true;
    return `${item.title} ${item.vendor} ${item.customerName ?? ''} ${item.summary} ${item.status} ${item.reference}`
      .toLowerCase()
      .includes(hay);
  });

  const title = role === 'vendor' ? t('track.vendorTitle') : t('track.title');
  const subtitle = role === 'vendor' ? t('track.sub.vendor') : t('track.sub.customer');

  return (
    <div className="flex w-full flex-col gap-5">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--fy-faint)]">
          {role === 'vendor' ? t('track.vendorOrders') : t('track.ordersHires')}
        </p>
        <h1
          id="fy-h-orders"
          className="mt-1 text-[28px] font-semibold tracking-[-0.03em] text-foreground sm:text-[32px]"
        >
          {title}
        </h1>
        <p className="mt-1.5 max-w-xl text-[15px] text-muted-foreground">{subtitle}</p>
      </header>

      {role === 'customer' ? (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onBookMachine}
            className="fy-ghost fy-focus inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold"
          >
            <Truck className="h-4 w-4" />
            {t('track.bookMachine')}
          </button>
          <button
            type="button"
            onClick={onShopMaterials}
            className="fy-primary fy-focus inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold"
          >
            <Package className="h-4 w-4" />
            {t('track.shopMaterials')}
          </button>
        </div>
      ) : null}

      {shown.length === 0 ? (
        <div className="rounded-[22px] border border-dashed border-[var(--border)] px-5 py-12 text-center">
          <p className="font-semibold text-foreground">{t('track.nothing')}</p>
          <p className="mt-1 text-[14px] text-muted-foreground">
            {role === 'vendor' ? t('track.empty.vendor') : t('track.empty.customer')}
          </p>
        </div>
      ) : (
        <ul className="grid gap-3 xl:grid-cols-2">
          {shown.map((item) => {
            const current = FULFILLMENT_PIPELINE.indexOf(item.status);
            const action = onAdvance ? advanceLabel(item.status, role, t) : null;
            return (
              <li
                key={item.id}
                className="rounded-[22px] border border-[var(--border)] bg-card p-5 shadow-[var(--fy-shadow)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--fy-faint)]">
                      {item.kind === 'equipment' ? t('track.machineHire') : t('track.materialOrder')}
                    </p>
                    <h3 className="mt-0.5 truncate text-[16px] font-semibold">{item.title}</h3>
                    <p className="mt-1 text-[13px] text-muted-foreground">{item.vendor}</p>
                    {item.customerName && role === 'vendor' ? (
                      <p className="mt-1 text-[12px] text-[var(--fy-faint)]">
                        {t('track.customerLabel')} · {item.customerName}
                      </p>
                    ) : null}
                  </div>
                  <span
                    className={`flex-none rounded-md px-2 py-0.5 text-[11px] font-semibold shadow-[inset_0_0_0_1px_currentColor] ${statusTone(item.status)}`}
                  >
                    {t(`track.status.${item.status}`)}
                  </span>
                </div>
                <p className="mt-3 text-[13.5px] text-muted-foreground">{item.summary}</p>
                <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-[var(--fy-faint)]">
                  <MapPin className="h-3.5 w-3.5" />
                  {item.siteAddress}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[13px]">
                  <span className="font-semibold text-[var(--fy-text)]">{formatNgn(item.amount)}</span>
                  <span className="text-[var(--fy-faint)]">{item.reference}</span>
                </div>
                <ol className="mt-4 flex gap-1.5" aria-label="Progress">
                  {FULFILLMENT_PIPELINE.map((s, i) => (
                    <li
                      key={s}
                      className={`h-1.5 flex-1 rounded-full ${i <= current ? 'bg-[var(--fy-700)]' : 'bg-muted'}`}
                      title={t(`track.status.${s}`)}
                    />
                  ))}
                </ol>
                <ul className="mt-2 flex justify-between text-[10px] text-[var(--fy-faint)]">
                  {FULFILLMENT_PIPELINE.map((s) => (
                    <li key={s}>{t(`track.status.${s}`)}</li>
                  ))}
                </ul>
                {action && onAdvance ? (
                  <button
                    type="button"
                    onClick={() => onAdvance(item.id)}
                    className="fy-primary fy-focus mt-4 inline-flex h-10 w-full items-center justify-center rounded-full text-[13px] font-semibold"
                  >
                    {action}
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}