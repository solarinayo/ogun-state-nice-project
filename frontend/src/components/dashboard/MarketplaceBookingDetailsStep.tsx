'use client';

import dynamic from 'next/dynamic';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShieldCheck,
  Truck,
  UserCircle2,
} from 'lucide-react';
import { CautionFeeNotice } from '@/components/marketplace/CautionFeeNotice';
import { CatalogImage } from '@/components/marketplace/CatalogImage';
import { useLocale } from '@/contexts/LocaleContext';
import { rateLabel, type CatalogProduct } from '@/lib/marketplace-catalog';
import { formatNgn } from '@/lib/paystack-escrow';
import { niceFieldClass, niceInputClass, niceLabelClass } from '@/lib/nice-form';
import { OGUN_LGAS } from '@/lib/ogun-locations';
import { deliveryApplies } from '@/lib/ogun-delivery-route';

const DeliveryRouteMap = dynamic(
  () =>
    import('@/components/dashboard/DeliveryRouteMap').then((m) => ({
      default: m.DeliveryRouteMap,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="h-[280px] animate-pulse rounded-[22px] border border-[var(--border)] bg-muted" />
    ),
  },
);

export type DeliveryWindow = 'morning' | 'afternoon' | 'evening' | 'flexible';

export type BookingDraft = {
  product: CatalogProduct;
  startDate: string;
  endDate: string;
  hours: number;
  quantity: number;
  siteAddress: string;
  notes: string;
  needDelivery: boolean;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  companyOrProject: string;
  siteContactName: string;
  siteContactPhone: string;
  lga: string;
  deliveryWindow: DeliveryWindow;
  needOperator: boolean;
  powerAvailable: boolean;
  siteAccessNotes: string;
  offloadAtSite: boolean;
  termsAccepted: boolean;
  routeDistanceKm?: number;
  deliveryFeeNgn?: number;
  siteLat?: number;
  siteLng?: number;
};

export type DetailStep = 'booking' | 'site' | 'confirm';

export function OnboardProgress({
  label,
  index,
  total,
  stepLabel,
}: {
  label: string;
  index: number;
  total: number;
  stepLabel: (key: string, vars?: Record<string, string>) => string;
}) {
  return (
    <div className="mb-6" aria-live="polite">
      <div className="mb-2 flex items-center justify-between text-[12px]">
        <strong className="text-foreground">{label}</strong>
        <span className="font-medium text-muted-foreground">
          {stepLabel('booking.stepOf', { index: String(index), total: String(total) })}
        </span>
      </div>
      <div className="flex gap-1.5" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => {
          const n = i + 1;
          const cls =
            n < index ? 'bg-[#0AA516]' : n === index ? 'bg-[#15492D]' : 'bg-muted';
          return <span key={n} className={`h-1 flex-1 rounded-full ${cls}`} />;
        })}
      </div>
    </div>
  );
}

export function MarketplaceBookingDetailsStep({
  draft,
  setDraft,
  detailStep,
  detailIndex,
  pricing,
  bookLabel,
  checkoutEmail,
  onCheckoutEmailChange,
  paystackEmailLocked,
  paying,
  payLabel,
  onChatVendor,
  onBack,
  onNext,
}: {
  draft: BookingDraft;
  setDraft: (d: BookingDraft) => void;
  detailStep: DetailStep;
  detailIndex: number;
  pricing: { amount: number; breakdown: string } | null;
  bookLabel: string;
  checkoutEmail: string;
  onCheckoutEmailChange: (email: string) => void;
  paystackEmailLocked: boolean;
  paying?: boolean;
  payLabel: string;
  onChatVendor: () => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const { t } = useLocale();
  const stepCopy: Record<DetailStep, { title: string; sub: string }> = {
    booking: { title: t('booking.step.contact.title'), sub: t('booking.step.contact.sub') },
    site: { title: t('booking.step.site.title'), sub: t('booking.step.site.sub') },
    confirm: { title: t('booking.step.review.title'), sub: t('booking.step.review.sub') },
  };
  const copy = stepCopy[detailStep];
  const p = draft.product;
  const showWindow =
    draft.needDelivery || p.kind === 'material' || p.mobility === 'movable';
  const showRouteMap = deliveryApplies(p, draft.needDelivery);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <OnboardProgress label={copy.title} index={detailIndex} total={3} stepLabel={t} />

      <div className="mb-5 flex gap-3 rounded-[16px] border border-[var(--border)] bg-card p-3">
        <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-muted">
          <CatalogImage
            productId={p.id}
            src={p.imageSrc}
            alt=""
            kind={p.kind}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0 flex-1 text-[13px]">
          <p className="font-semibold leading-snug">{p.title}</p>
          <p className="text-muted-foreground">{rateLabel(p)}</p>
          {p.cautionFeeNgn ? (
            <p className="mt-2 text-[13px] font-bold leading-snug text-[#15492D]">
              {t('caution.refundable', { amount: formatNgn(p.cautionFeeNgn) })}
            </p>
          ) : null}
        </div>
      </div>

      <h2 className="text-[26px] font-bold tracking-[-0.04em]">{copy.title}</h2>
      <p className="mt-2 text-[14px] text-muted-foreground">{copy.sub}</p>

      <div className="mt-6 grid gap-4">
        {detailStep === 'booking' ? (
          <>
            <div className="flex items-start gap-3 rounded-2xl border border-[#0AA516]/25 bg-[#0AA516]/[0.06] px-4 py-3.5 text-[13px] leading-relaxed text-[#15492D]">
              <UserCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0AA516]" aria-hidden />
              <p>
                <strong className="font-semibold">{t('booking.fromAccount')}</strong> {t('booking.fromAccountBody')}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 sm:col-span-2 lg:col-span-1">
                <span className="text-[13px] font-semibold">{t('booking.fullName')}</span>
                <input
                  value={draft.contactName}
                  onChange={(e) => setDraft({ ...draft, contactName: e.target.value })}
                  autoComplete="name"
                  className={niceInputClass({})}
                />
              </label>
              <label className="grid gap-1.5 sm:col-span-2 lg:col-span-1">
                <span className="flex items-center gap-1.5 text-[13px] font-semibold">
                  <Phone className="h-3.5 w-3.5" />
                  {t('booking.phone')}
                </span>
                <input
                  type="tel"
                  placeholder="0803 000 0000"
                  value={draft.contactPhone}
                  onChange={(e) => setDraft({ ...draft, contactPhone: e.target.value })}
                  autoComplete="tel"
                  className={niceInputClass({})}
                />
              </label>
              <label className="grid gap-1.5 sm:col-span-2 lg:col-span-1">
                <span className="text-[13px] font-semibold">{t('booking.email')}</span>
                <input
                  type="email"
                  value={draft.contactEmail}
                  onChange={(e) => setDraft({ ...draft, contactEmail: e.target.value })}
                  autoComplete="email"
                  className={niceInputClass({})}
                />
              </label>
              <label className="grid gap-1.5 sm:col-span-2 lg:col-span-1">
                <span className="text-[13px] font-semibold">{t('booking.project')}</span>
                <input
                  placeholder={t('booking.projectPlaceholder')}
                  value={draft.companyOrProject}
                  onChange={(e) => setDraft({ ...draft, companyOrProject: e.target.value })}
                  className={niceInputClass({})}
                />
              </label>
            </div>

            <div className="border-t border-border pt-6">
              <p className="mb-4 text-[13px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                {t('booking.schedule')}
              </p>
            {p.kind === 'equipment' && p.mobility === 'stationary' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5">
                  <span className="flex items-center gap-1 text-[13px] font-semibold">
                    <Clock className="h-4 w-4" />
                    {t('booking.hours')}
                  </span>
                  <input
                    type="number"
                    min={1}
                    value={draft.hours}
                    onChange={(e) =>
                      setDraft({ ...draft, hours: Math.max(1, Number(e.target.value) || 1) })
                    }
                    className={niceInputClass({})}
                  />
                </label>
                <label className="grid gap-1.5">
                  <span className="text-[13px] font-semibold">{t('booking.start')}</span>
                  <input
                    type="date"
                    value={draft.startDate}
                    onChange={(e) => setDraft({ ...draft, startDate: e.target.value })}
                    className={niceInputClass({})}
                  />
                </label>
              </div>
            ) : null}

            {p.kind === 'equipment' && p.mobility === 'movable' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5">
                  <span className="text-[13px] font-semibold">{t('booking.start')}</span>
                  <input
                    type="date"
                    value={draft.startDate}
                    onChange={(e) => setDraft({ ...draft, startDate: e.target.value })}
                    className={niceInputClass({})}
                  />
                </label>
                <label className="grid gap-1.5">
                  <span className="flex items-center gap-1 text-[13px] font-semibold">
                    <Truck className="h-4 w-4" />
                    {t('booking.return')}
                  </span>
                  <input
                    type="date"
                    value={draft.endDate}
                    min={draft.startDate}
                    onChange={(e) => setDraft({ ...draft, endDate: e.target.value })}
                    className={niceInputClass({})}
                  />
                </label>
                <label className="sm:col-span-2 flex items-center gap-3 rounded-2xl bg-muted px-3 py-2.5 text-[14px]">
                  <input
                    type="checkbox"
                    checked={draft.needDelivery}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        needDelivery: e.target.checked,
                        routeDistanceKm: undefined,
                        deliveryFeeNgn: undefined,
                      })
                    }
                    className="accent-[#0AA516]"
                  />
                  {t('booking.deliveryReturn')}
                </label>
                <label className="sm:col-span-2 flex items-center gap-3 rounded-2xl bg-muted px-3 py-2.5 text-[14px]">
                  <input
                    type="checkbox"
                    checked={draft.needOperator}
                    onChange={(e) => setDraft({ ...draft, needOperator: e.target.checked })}
                    className="accent-[#0AA516]"
                  />
                  {t('booking.needOperator')}
                </label>
                {p.cautionFeeNgn ? (
                  <CautionFeeNotice amountNgn={p.cautionFeeNgn} className="sm:col-span-2" />
                ) : null}
              </div>
            ) : null}

            {p.kind === 'material' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5">
                  <span className="flex items-center gap-1 text-[13px] font-semibold">
                    <Package className="h-4 w-4" />
                    {t('booking.qty', { unit: p.unit ?? '' })}
                  </span>
                  <input
                    type="number"
                    min={p.minQty ?? 1}
                    value={draft.quantity}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        quantity: Math.max(p.minQty ?? 1, Number(e.target.value) || 1),
                      })
                    }
                    className={niceInputClass({})}
                  />
                </label>
                <label className="grid gap-1.5">
                  <span className="text-[13px] font-semibold">{t('booking.byDate')}</span>
                  <input
                    type="date"
                    value={draft.startDate}
                    onChange={(e) => setDraft({ ...draft, startDate: e.target.value })}
                    className={niceInputClass({})}
                  />
                </label>
                <label className="sm:col-span-2 flex items-center gap-3 rounded-2xl bg-muted px-3 py-2.5 text-[14px]">
                  <input
                    type="checkbox"
                    checked={draft.needDelivery}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        needDelivery: e.target.checked,
                        routeDistanceKm: undefined,
                        deliveryFeeNgn: undefined,
                      })
                    }
                    className="accent-[#0AA516]"
                  />
                  {t('booking.deliverSite')}
                </label>
              </div>
            ) : null}
            </div>
          </>
        ) : null}

        {detailStep === 'site' ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 sm:col-span-2 lg:col-span-1">
              <span className="text-[13px] font-semibold">{t('booking.lga')}</span>
              <select
                value={draft.lga}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    lga: e.target.value,
                    routeDistanceKm: undefined,
                    deliveryFeeNgn: undefined,
                  })
                }
                className={niceInputClass({})}
              >
                {OGUN_LGAS.map((lga) => (
                  <option key={lga} value={lga}>
                    {lga}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 sm:col-span-2">
              <span className="flex items-center gap-1 text-[13px] font-semibold">
                <MapPin className="h-4 w-4" />
                {t('booking.address')}
              </span>
              <textarea
                rows={2}
                placeholder={t('booking.addressPlaceholder')}
                value={draft.siteAddress}
                onChange={(e) => setDraft({ ...draft, siteAddress: e.target.value })}
                className={niceInputClass({ multiline: true, className: 'min-h-[80px] resize-none' })}
              />
            </label>
            {showWindow ? (
              <label className="grid gap-1.5 sm:col-span-2 lg:col-span-1">
                <span className="text-[13px] font-semibold">Window</span>
                <select
                  value={draft.deliveryWindow}
                  onChange={(e) =>
                    setDraft({ ...draft, deliveryWindow: e.target.value as DeliveryWindow })
                  }
                  className={niceInputClass({})}
                >
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="evening">Evening</option>
                  <option value="flexible">Flexible</option>
                </select>
              </label>
            ) : null}
            <label className="grid gap-1.5 sm:col-span-2 lg:col-span-1">
              <span className="text-[13px] font-semibold">{t('booking.onsiteName')}</span>
              <input
                value={draft.siteContactName}
                onChange={(e) => setDraft({ ...draft, siteContactName: e.target.value })}
                className={niceInputClass({})}
              />
            </label>
            <label className="grid gap-1.5 sm:col-span-2 lg:col-span-1">
              <span className="text-[13px] font-semibold">{t('booking.onsitePhone')}</span>
              <input
                type="tel"
                value={draft.siteContactPhone}
                onChange={(e) => setDraft({ ...draft, siteContactPhone: e.target.value })}
                className={niceInputClass({})}
              />
            </label>

            {showRouteMap ? (
              <div className="sm:col-span-2">
                <DeliveryRouteMap
                  vendorHub={p.location}
                  vendorName={p.vendor}
                  siteLga={draft.lga}
                  product={p}
                  siteLat={draft.siteLat}
                  siteLng={draft.siteLng}
                  onRouteUpdate={(update) =>
                    setDraft({
                      ...draft,
                      routeDistanceKm: update.routeDistanceKm,
                      deliveryFeeNgn: update.deliveryFeeNgn,
                      siteLat: update.siteLat,
                      siteLng: update.siteLng,
                    })
                  }
                />
              </div>
            ) : p.mobility === 'movable' && !draft.needDelivery ? (
              <p className="sm:col-span-2 rounded-2xl border border-dashed border-[var(--border)] px-4 py-3 text-[13px] text-muted-foreground">
                {t('route.pickupAtVendor', { hub: p.location })}
              </p>
            ) : null}
          </div>
        ) : null}

        {detailStep === 'confirm' ? (
          <>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[13px] text-muted-foreground">
                {t('booking.questionsVendor')}
              </p>
              <button
                type="button"
                onClick={onChatVendor}
                className="fy-focus inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border-2 border-[#0AA516] bg-[#0AA516]/10 px-5 text-[14px] font-semibold text-[#15492D]"
              >
                <MessageCircle className="h-4 w-4 text-[#0AA516]" />
                {t('market.chatVendor')}
              </button>
            </div>

            <dl className="grid gap-3 rounded-2xl bg-muted p-4 text-[14px] sm:grid-cols-2">
              <div className="sm:col-span-2">
                <dt className="text-[12px] font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                  {t('booking.summary.contact')}
                </dt>
                <dd className="mt-1 font-medium">
                  {draft.contactName} · {draft.contactPhone}
                  <br />
                  <span className="text-muted-foreground">{draft.contactEmail}</span>
                  {draft.companyOrProject ? (
                    <span className="text-muted-foreground"> · {draft.companyOrProject}</span>
                  ) : null}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[12px] font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                  {t('booking.summary.site')}
                </dt>
                <dd className="mt-1 font-medium">
                  {draft.lga} · {draft.siteAddress}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{t('booking.summary.vendor')}</dt>
                <dd className="font-medium">{p.vendor}</dd>
              </div>
              {draft.routeDistanceKm != null && draft.deliveryFeeNgn ? (
                <div className="sm:col-span-2">
                  <dt className="text-muted-foreground">{t('booking.summary.route')}</dt>
                  <dd className="mt-1 font-medium">
                    {p.location} → {draft.lga} · {draft.routeDistanceKm.toFixed(1)} km ·{' '}
                    {t('route.haulage')} {formatNgn(draft.deliveryFeeNgn)}
                  </dd>
                </div>
              ) : null}
              <div className="sm:col-span-2">
                <dt className="text-muted-foreground">{t('booking.summary.charges')}</dt>
                <dd className="mt-1 font-medium">{pricing?.breakdown}</dd>
              </div>
              {p.cautionFeeNgn ? (
                <div className="sm:col-span-2">
                  <CautionFeeNotice amountNgn={p.cautionFeeNgn} />
                </div>
              ) : null}
              <div className="flex justify-between gap-2 border-t border-border pt-3 sm:col-span-2 text-[18px] font-semibold">
                <dt>{t('booking.summary.total')}</dt>
                <dd>{formatNgn(pricing?.amount ?? 0)}</dd>
              </div>
            </dl>

            <div className="grid gap-1.5 text-[14px]">
              <span className="flex items-center gap-2 font-semibold text-foreground">
                <CreditCard className="h-4 w-4" />
                {t('market.paystackEmail')}
              </span>
              {paystackEmailLocked ? (
                <p className={niceInputClass({ readOnly: true, className: 'flex items-center font-medium' })}>{checkoutEmail}</p>
              ) : (
                <input
                  type="email"
                  value={checkoutEmail}
                  onChange={(e) => onCheckoutEmailChange(e.target.value)}
                  autoComplete="email"
                  className={niceInputClass({})}
                />
              )}
              <p className="text-[12px] text-muted-foreground">
                {t('booking.receiptEmailHint')}
              </p>
            </div>

            <label className="flex gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-[13px] text-muted-foreground">
              <input
                type="checkbox"
                checked={draft.termsAccepted}
                onChange={(e) => setDraft({ ...draft, termsAccepted: e.target.checked })}
                className="mt-1 accent-[#0AA516]"
              />
              <span>
                <ShieldCheck className="mb-0.5 mr-1 inline h-4 w-4 text-[#0AA516]" />
                {t('booking.escrowTerms')}
              </span>
            </label>
          </>
        ) : null}
      </div>

      <div className="mt-8 flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="fy-focus inline-flex h-12 flex-1 items-center justify-center gap-1 rounded-full border border-[var(--border)] text-[14px] font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('booking.back')}
        </button>
        <button
          type="button"
          disabled={detailStep === 'confirm' && paying}
          onClick={onNext}
          className="fy-primary fy-focus inline-flex h-12 flex-[1.2] items-center justify-center gap-2 rounded-full text-[15px] font-semibold disabled:opacity-60"
        >
          {detailStep === 'confirm' ? (
            paying ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t('booking.openingPaystack')}
              </>
            ) : (
              <>
                {payLabel}
                <ArrowRight className="h-4 w-4" />
              </>
            )
          ) : (
            <>
              {t('booking.continue')}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}