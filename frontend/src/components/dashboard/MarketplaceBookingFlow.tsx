'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  MessageCircle,
  Package,
  Truck,
} from 'lucide-react';
import {
  MARKETPLACE_CATALOG,
  catalogById,
  rateLabel,
  type CatalogProduct,
} from '@/lib/marketplace-catalog';
import {
  formatNgn,
  newEscrowReference,
  openPaystackEscrow,
} from '@/lib/paystack-escrow';
import { VendorChatSheet } from '@/components/dashboard/VendorChatSheet';
import { CatalogImage } from '@/components/marketplace/CatalogImage';
import { isValidCheckoutEmail, resolveCheckoutEmail } from '@/lib/checkout-email';
import { useLocale } from '@/contexts/LocaleContext';

export type BookingFlowStep = 'browse' | 'details' | 'checkout';
export type CatalogMode = 'equipment' | 'material';

export type TrackedBooking = {
  id: string;
  productId: string;
  title: string;
  vendor: string;
  customerName?: string;
  kind: 'equipment' | 'material';
  mobility?: 'stationary' | 'movable';
  summary: string;
  siteAddress: string;
  amount: number;
  status: 'Paid' | 'In progress' | 'Delivered' | 'Completed';
  paidAt: string;
  reference: string;
};

type Draft = {
  product: CatalogProduct;
  /** Equipment movable / materials */
  startDate: string;
  endDate: string;
  /** Stationary equipment — hours needed */
  hours: number;
  quantity: number;
  siteAddress: string;
  notes: string;
  needDelivery: boolean;
};

const STEPS: { id: BookingFlowStep; label: string; hint: string }[] = [
  { id: 'browse', label: 'Pick', hint: 'Choose a product' },
  { id: 'details', label: 'Details', hint: 'Dates & delivery' },
  { id: 'checkout', label: 'Pay', hint: 'Escrow checkout' },
];

export const SEED_TRACKED: TrackedBooking[] = [
  {
    id: 'trk-1',
    productId: 'excavator',
    title: '20-tonne excavator',
    vendor: 'Verified Plant Hire',
    customerName: 'Chioma Adekunle',
    kind: 'equipment',
    mobility: 'movable',
    summary: '3 days · delivered to Abeokuta site',
    siteAddress: '48 Olusegun Obasanjo Way, Abeokuta',
    amount: 255_000,
    status: 'In progress',
    paidAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    reference: 'NICE-ESC-DEMO1',
  },
  {
    id: 'trk-3',
    productId: 'compactor',
    title: 'Plate compactor (small site)',
    vendor: 'Site Tools Ogun',
    customerName: 'Kunle Adebayo',
    kind: 'equipment',
    mobility: 'movable',
    summary: '2 days · Abeokuta foundation work',
    siteAddress: 'Ibara Housing Estate, Abeokuta',
    amount: 17_000,
    status: 'Paid',
    paidAt: new Date(Date.now() - 86400000).toISOString(),
    reference: 'NICE-ESC-DEMO3',
  },
  {
    id: 'trk-2',
    productId: 'cement',
    title: 'Cement — 100 bags',
    vendor: 'Materials hub',
    customerName: 'Funmi Adeola',
    kind: 'material',
    summary: '100 bags · Ijebu-Ode delivery',
    siteAddress: 'Km 4, Ijebu-Ode express',
    amount: 720_000,
    status: 'Delivered',
    paidAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    reference: 'NICE-ESC-DEMO2',
  },
];

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function daysBetween(start: string, end: string) {
  if (!start || !end) return 0;
  const a = new Date(`${start}T12:00:00`).getTime();
  const b = new Date(`${end}T12:00:00`).getTime();
  return Math.max(0, Math.round((b - a) / 86400000));
}

function calcAmount(draft: Draft): { amount: number; breakdown: string } {
  const p = draft.product;
  if (p.kind === 'material') {
    const qty = Math.max(p.minQty ?? 1, draft.quantity || 0);
    const unit = p.pricePerUnit ?? 0;
    const delivery = draft.needDelivery ? 15_000 : 0;
    return {
      amount: qty * unit + delivery,
      breakdown: `${qty} ${p.unit}${qty === 1 ? '' : 's'} × ${formatNgn(unit)}${delivery ? ` + ${formatNgn(delivery)} delivery` : ''}`,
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
  const delivery = draft.needDelivery ? 25_000 : 0;
  return {
    amount: days * rate + delivery,
    breakdown: `${days} day${days === 1 ? '' : 's'} × ${formatNgn(rate)}${delivery ? ` + ${formatNgn(delivery)} delivery / return` : ''}`,
  };
}

export function MarketplaceBookingFlow({
  q,
  mode,
  userName,
  userEmail,
  initialProductId,
  onToast,
  onConsumedInitial,
  onPaid,
}: {
  q: string;
  /** Machines = bookings. Materials = marketplace. */
  mode: CatalogMode;
  userName: string;
  userEmail?: string;
  initialProductId?: string | null;
  onToast: (msg: string) => void;
  onConsumedInitial?: () => void;
  onPaid: (booking: TrackedBooking) => void;
}) {
  const [step, setStep] = useState<BookingFlowStep>('browse');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [chatProduct, setChatProduct] = useState<CatalogProduct | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [checkoutEmail, setCheckoutEmail] = useState(() => resolveCheckoutEmail(userEmail, userName));
  const { locale, t } = useLocale();
  const isMachines = mode === 'equipment';

  useEffect(() => {
    setCheckoutEmail(resolveCheckoutEmail(userEmail, userName));
  }, [userEmail, userName]);

  // Clear draft when switching Bookings ↔ Marketplace
  useEffect(() => {
    setStep('browse');
    setDraft(null);
    setChatOpen(false);
  }, [mode]);

  const email = checkoutEmail.trim();

  useEffect(() => {
    if (!initialProductId) return;
    const product = catalogById(initialProductId);
    if (!product || product.kind !== mode) {
      onConsumedInitial?.();
      return;
    }
    startDetails(product);
    onConsumedInitial?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialProductId, mode]);

  const products = useMemo(() => {
    const hay = q.trim().toLowerCase();
    return MARKETPLACE_CATALOG.filter((p) => {
      if (p.kind !== mode) return false;
      if (!hay) return true;
      return `${p.title} ${p.blurb} ${p.vendor} ${p.location} ${p.tag}`.toLowerCase().includes(hay);
    });
  }, [mode, q]);

  const pricing = draft ? calcAmount(draft) : null;

  function startDetails(product: CatalogProduct) {
    const start = todayIso();
    setDraft({
      product,
      startDate: start,
      endDate: start,
      hours: product.mobility === 'stationary' ? 8 : 1,
      quantity: product.minQty ?? 1,
      siteAddress: '48 Olusegun Obasanjo Way, Abeokuta, Ogun State',
      notes: '',
      needDelivery: product.kind === 'material' || product.mobility === 'movable',
    });
    setStep('details');
    setChatProduct(product);
    setChatOpen(true);
  }

  const pay = useCallback(async () => {
    if (!draft || !pricing || busy) return;
    if (!isValidCheckoutEmail(email)) {
      onToast('Enter a valid email for Paystack receipt');
      return;
    }
    setBusy(true);
    try {
      const reference = newEscrowReference();
      const purpose = draft.product.kind === 'material' ? 'material_order' : 'equipment_booking';
      const receipt = await openPaystackEscrow({
        purpose,
        reference,
        amountNgn: pricing.amount,
        email,
        itemTitle: draft.product.title,
        vendorName: draft.product.vendor,
      });
      const entry: TrackedBooking = {
        id: `trk-${Date.now()}`,
        productId: draft.product.id,
        title: draft.product.title,
        vendor: draft.product.vendor,
        customerName: userName,
        kind: draft.product.kind,
        mobility: draft.product.mobility,
        summary: pricing.breakdown,
        siteAddress: draft.siteAddress,
        amount: pricing.amount,
        status: 'Paid',
        paidAt: receipt.paidAt,
        reference: receipt.escrowId,
      };
      onPaid(entry);
      onToast('Payment secured in escrow — open Tracking to follow progress.');
      setDraft(null);
      setStep('browse');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Payment failed';
      if (msg !== 'Payment window closed') onToast(msg);
    } finally {
      setBusy(false);
    }
  }, [busy, draft, email, onPaid, onToast, pricing, userName]);

  const stepIndex = STEPS.findIndex((s) => s.id === step);

  return (
    <div className="flex w-full flex-col gap-5">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--fy-faint)]">
            {isMachines ? t('market.equipment') : t('market.materials')}
          </p>
          <h1
            id={isMachines ? 'fy-h-tasks' : 'fy-h-marketplace'}
            className="mt-1 text-[28px] font-semibold tracking-[-0.03em] text-foreground sm:text-[32px]"
          >
            {isMachines ? t('market.bookings') : t('market.marketplace')}
          </h1>
          <p className="mt-1.5 max-w-xl text-[15px] text-muted-foreground">
            {isMachines
              ? 'Hire machines — set dates or hours, pay escrow, then follow progress in Tracking.'
              : 'Source materials — chat the vendor for price, order with delivery, then track.'}
          </p>
        </div>
        <ol className="flex flex-wrap gap-2" aria-label="Flow steps">
          {STEPS.map((s, i) => {
            const on = s.id === step;
            const done = i < stepIndex;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  disabled={s.id !== 'browse' && !draft}
                  onClick={() => {
                    if (s.id === 'browse') setStep('browse');
                    else if (s.id === 'details' && draft) setStep('details');
                    else if (s.id === 'checkout' && draft) setStep('checkout');
                  }}
                  className={`fy-focus inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors ${
                    on
                      ? 'fy-primary text-white'
                      : done
                        ? 'bg-[var(--fy-soft)] text-[var(--fy-text)]'
                        : 'bg-card text-muted-foreground shadow-[inset_0_0_0_1.5px_var(--fy-line)]'
                  }`}
                >
                  <span
                    className={`grid h-5 w-5 place-items-center rounded-full text-[11px] ${
                      on || done ? 'bg-white/20 text-inherit' : 'bg-muted'
                    }`}
                  >
                    {done ? <Check className="h-3 w-3" /> : i + 1}
                  </span>
                  {s.label}
                </button>
              </li>
            );
          })}
        </ol>
      </header>

      <AnimatePresence mode="wait">
        {step === 'browse' ? (
          <motion.section
            key="browse"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="grid gap-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[13px] font-medium text-muted-foreground">
                {isMachines ? t('market.hireList') : t('market.materialList')}
              </p>
              <p className="text-[13px] text-muted-foreground">{products.length} listings</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {products.map((p) => (
                <article
                  key={p.id}
                  className="group flex min-w-0 flex-col overflow-hidden rounded-[22px] border border-[var(--border)] bg-card shadow-[var(--fy-shadow)]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                    <CatalogImage
                      productId={p.id}
                      src={p.imageSrc}
                      alt={p.imageAlt}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-card/95 px-2.5 py-1 text-[11px] font-semibold shadow-sm">
                      {p.kind === 'equipment'
                        ? p.mobility === 'stationary'
                          ? t('market.fixedHour')
                          : t('market.mobileDay')
                        : t('market.material')}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
                    <h2 className="text-[17px] font-semibold tracking-[-0.02em]">{p.title}</h2>
                    <p className="text-[13.5px] text-muted-foreground">{p.blurb}</p>
                    <p className="mt-auto flex items-center gap-1.5 pt-2 text-[12.5px] text-[var(--fy-faint)]">
                      <MapPin className="h-3.5 w-3.5" />
                      {p.location} · {p.vendor}
                    </p>
                    <div className="flex flex-col gap-2 border-t border-border pt-3">
                      <span className="text-[14px] font-semibold text-[var(--fy-text)]">{rateLabel(p)}</span>
                      <button
                        type="button"
                        onClick={() => startDetails(p)}
                        className="fy-primary fy-focus inline-flex h-12 w-full items-center justify-center gap-2 rounded-full px-4 text-[15px] font-semibold"
                      >
                        {p.kind === 'material' ? t('market.order') : t('market.book')}
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            {products.length === 0 ? (
              <p className="rounded-[18px] border border-dashed border-[var(--border)] px-4 py-10 text-center text-[14px] text-[var(--fy-faint)]">
                No listings match your search.
              </p>
            ) : null}
          </motion.section>
        ) : null}

        {step === 'details' && draft ? (
          <motion.section
            key="details"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]"
          >
            <div className="rounded-[24px] border border-[var(--border)] bg-card p-5 shadow-[var(--fy-shadow)] sm:p-6">
              <button
                type="button"
                onClick={() => setStep('browse')}
                className="fy-focus mb-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" />
                Change product
              </button>
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="h-28 w-full overflow-hidden rounded-[16px] bg-muted sm:h-32 sm:w-40 sm:flex-none">
                  <CatalogImage
                    productId={draft.product.id}
                    src={draft.product.imageSrc}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="text-[22px] font-semibold tracking-[-0.02em]">{draft.product.title}</h2>
                  <p className="mt-1 text-[14px] text-muted-foreground">{draft.product.blurb}</p>
                  <p className="mt-2 text-[13px] font-semibold text-[var(--fy-text)]">{rateLabel(draft.product)}</p>
                  <p className="mt-2 text-[13px] text-muted-foreground">{t('market.chatAfterBook')}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setChatProduct(draft.product);
                      setChatOpen(true);
                    }}
                    className="fy-focus mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border-2 border-[#0AA516] bg-[#0AA516]/10 px-4 text-[14px] font-semibold text-[#15492D] sm:w-auto"
                  >
                    <MessageCircle className="h-4 w-4 text-[#0AA516]" />
                    {t('market.chatVendor')}
                  </button>
                </div>
              </div>

              <div className="mt-6 grid gap-4">
                {draft.product.kind === 'equipment' && draft.product.mobility === 'stationary' ? (
                  <label className="grid gap-1.5">
                    <span className="flex items-center gap-1.5 text-[13px] font-semibold">
                      <Clock className="h-4 w-4 text-[var(--fy-mark)]" />
                      Hours needed
                    </span>
                    <p className="text-[12.5px] text-muted-foreground">
                      Fixed plant stays on site — billed per operating hour.
                    </p>
                    <input
                      type="number"
                      min={1}
                      max={240}
                      value={draft.hours}
                      onChange={(e) =>
                        setDraft({ ...draft, hours: Math.max(1, Number(e.target.value) || 1) })
                      }
                      className="fy-focus h-12 rounded-2xl border-0 bg-muted px-4 text-[15px] outline-none"
                    />
                    <label className="mt-1 grid gap-1.5">
                      <span className="text-[13px] font-semibold">Preferred start date</span>
                      <input
                        type="date"
                        value={draft.startDate}
                        onChange={(e) => setDraft({ ...draft, startDate: e.target.value })}
                        className="fy-focus h-12 rounded-2xl border-0 bg-muted px-4 text-[15px] outline-none"
                      />
                    </label>
                  </label>
                ) : null}

                {draft.product.kind === 'equipment' && draft.product.mobility === 'movable' ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="grid gap-1.5">
                      <span className="flex items-center gap-1.5 text-[13px] font-semibold">
                        <CalendarDays className="h-4 w-4 text-[var(--fy-mark)]" />
                        Delivery / start
                      </span>
                      <input
                        type="date"
                        value={draft.startDate}
                        onChange={(e) => setDraft({ ...draft, startDate: e.target.value })}
                        className="fy-focus h-12 rounded-2xl border-0 bg-muted px-4 text-[15px] outline-none"
                      />
                    </label>
                    <label className="grid gap-1.5">
                      <span className="flex items-center gap-1.5 text-[13px] font-semibold">
                        <Truck className="h-4 w-4 text-[var(--fy-mark)]" />
                        Return date
                      </span>
                      <input
                        type="date"
                        value={draft.endDate}
                        min={draft.startDate}
                        onChange={(e) => setDraft({ ...draft, endDate: e.target.value })}
                        className="fy-focus h-12 rounded-2xl border-0 bg-muted px-4 text-[15px] outline-none"
                      />
                    </label>
                    <p className="sm:col-span-2 text-[12.5px] text-muted-foreground">
                      Movable machines are charged per day from delivery through return.
                    </p>
                    <label className="sm:col-span-2 flex items-center gap-3 rounded-2xl bg-muted px-4 py-3">
                      <input
                        type="checkbox"
                        checked={draft.needDelivery}
                        onChange={(e) => setDraft({ ...draft, needDelivery: e.target.checked })}
                        className="h-4 w-4 accent-[var(--fy-700)]"
                      />
                      <span className="text-[14px] font-medium">Include site delivery & return haulage</span>
                    </label>
                  </div>
                ) : null}

                {draft.product.kind === 'material' ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="grid gap-1.5">
                      <span className="flex items-center gap-1.5 text-[13px] font-semibold">
                        <Package className="h-4 w-4 text-[var(--fy-mark)]" />
                        Quantity ({draft.product.unit})
                      </span>
                      <input
                        type="number"
                        min={draft.product.minQty ?? 1}
                        value={draft.quantity}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            quantity: Math.max(draft.product.minQty ?? 1, Number(e.target.value) || 1),
                          })
                        }
                        className="fy-focus h-12 rounded-2xl border-0 bg-muted px-4 text-[15px] outline-none"
                      />
                    </label>
                    <label className="grid gap-1.5">
                      <span className="text-[13px] font-semibold">Needed by</span>
                      <input
                        type="date"
                        value={draft.startDate}
                        onChange={(e) => setDraft({ ...draft, startDate: e.target.value })}
                        className="fy-focus h-12 rounded-2xl border-0 bg-muted px-4 text-[15px] outline-none"
                      />
                    </label>
                    <label className="sm:col-span-2 flex items-center gap-3 rounded-2xl bg-muted px-4 py-3">
                      <input
                        type="checkbox"
                        checked={draft.needDelivery}
                        onChange={(e) => setDraft({ ...draft, needDelivery: e.target.checked })}
                        className="h-4 w-4 accent-[var(--fy-700)]"
                      />
                      <span className="text-[14px] font-medium">Deliver to site</span>
                    </label>
                  </div>
                ) : null}

                <label className="grid gap-1.5">
                  <span className="flex items-center gap-1.5 text-[13px] font-semibold">
                    <MapPin className="h-4 w-4 text-[var(--fy-mark)]" />
                    Site / delivery address
                  </span>
                  <textarea
                    rows={2}
                    value={draft.siteAddress}
                    onChange={(e) => setDraft({ ...draft, siteAddress: e.target.value })}
                    className="fy-focus resize-none rounded-2xl border-0 bg-muted px-4 py-3 text-[15px] outline-none"
                  />
                </label>

                <label className="grid gap-1.5">
                  <span className="text-[13px] font-semibold">Notes for vendor (optional)</span>
                  <input
                    value={draft.notes}
                    onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                    placeholder="Operator needed, access notes…"
                    className="fy-focus h-12 rounded-2xl border-0 bg-muted px-4 text-[15px] outline-none"
                  />
                </label>
              </div>
            </div>

            <aside className="rounded-[24px] border border-[var(--border)] bg-card p-5 shadow-[var(--fy-shadow)] sm:p-6 xl:sticky xl:top-2 xl:self-start">
              <h3 className="text-[16px] font-semibold">Order summary</h3>
              <ul className="mt-4 grid gap-3 text-[14px]">
                <li className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Vendor</span>
                  <span className="text-right font-medium">{draft.product.vendor}</span>
                </li>
                <li className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Billing</span>
                  <span className="text-right font-medium">{pricing?.breakdown}</span>
                </li>
                <li className="flex justify-between gap-3 border-t border-border pt-3 text-[18px] font-semibold">
                  <span>Total</span>
                  <span className="text-[var(--fy-text)]">{formatNgn(pricing?.amount ?? 0)}</span>
                </li>
              </ul>
              <button
                type="button"
                disabled={!draft.siteAddress.trim()}
                onClick={() => setStep('checkout')}
                className="fy-primary fy-focus mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-[15px] font-semibold disabled:opacity-50"
              >
                {t('market.continuePay')}
                <ArrowRight className="h-4 w-4" />
              </button>
            </aside>
          </motion.section>
        ) : null}

        {step === 'checkout' && draft && pricing ? (
          <motion.section
            key="checkout"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mx-auto grid w-full max-w-3xl gap-4"
          >
            <button
              type="button"
              onClick={() => setStep('details')}
              className="fy-focus inline-flex w-fit items-center gap-1.5 text-[13px] font-semibold text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Edit details
            </button>

            <div className="rounded-[24px] border border-[var(--border)] bg-card p-5 shadow-[var(--fy-shadow)] sm:p-7">
              <div className="flex items-start gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-700)]">
                  <CreditCard className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-[20px] font-semibold tracking-[-0.02em]">{t('market.escrowCheckout')}</h2>
                  <p className="mt-1 text-[14px] text-muted-foreground">{t('market.paystackHint')}</p>
                </div>
              </div>

              <label className="mt-5 grid gap-1.5 text-[14px]">
                <span className="font-semibold text-foreground">{t('market.paystackEmail')}</span>
                <input
                  type="email"
                  value={checkoutEmail}
                  onChange={(e) => setCheckoutEmail(e.target.value)}
                  autoComplete="email"
                  className="fy-focus h-12 rounded-2xl border border-[var(--border)] bg-card px-4 text-[15px] outline-none focus:border-[#0AA516] focus:ring-2 focus:ring-[#0AA516]/25"
                />
              </label>

              <dl className="mt-6 grid gap-3 rounded-[18px] bg-muted p-4 text-[14px] sm:grid-cols-2">
                <div>
                  <dt className="text-[12px] text-muted-foreground">Item</dt>
                  <dd className="mt-0.5 font-semibold">{draft.product.title}</dd>
                </div>
                <div>
                  <dt className="text-[12px] text-muted-foreground">Vendor</dt>
                  <dd className="mt-0.5 font-semibold">{draft.product.vendor}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[12px] text-muted-foreground">Site</dt>
                  <dd className="mt-0.5 font-medium">{draft.siteAddress}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[12px] text-muted-foreground">Charges</dt>
                  <dd className="mt-0.5 font-medium">{pricing.breakdown}</dd>
                </div>
              </dl>

              <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-border pt-5">
                <div>
                  <p className="text-[12px] text-muted-foreground">Amount due</p>
                  <p className="text-[28px] font-semibold tracking-[-0.03em] text-[var(--fy-text)]">
                    {formatNgn(pricing.amount)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void pay()}
                  className="fy-primary fy-focus inline-flex h-12 min-w-[180px] items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold disabled:opacity-60"
                >
                  {busy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Opening Paystack…
                    </>
                  ) : (
                    <>
                      {t('market.paySecure')}
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>

      <VendorChatSheet
        product={chatProduct}
        open={chatOpen}
        locale={locale}
        onClose={() => setChatOpen(false)}
        onToast={onToast}
        showBookAction={false}
      />
    </div>
  );
}
