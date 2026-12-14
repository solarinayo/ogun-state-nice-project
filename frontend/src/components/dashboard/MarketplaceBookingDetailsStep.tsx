'use client';

import {
  ArrowLeft,
  ArrowRight,
  Clock,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { CatalogImage } from '@/components/marketplace/CatalogImage';
import { rateLabel, type CatalogProduct } from '@/lib/marketplace-catalog';
import { formatNgn } from '@/lib/paystack-escrow';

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
};

export type DetailStep = 'contact' | 'schedule' | 'site' | 'confirm';

const OGUN_LGAS = [
  'Abeokuta North',
  'Abeokuta South',
  'Ado-Odo/Ota',
  'Ewekoro',
  'Ifo',
  'Ijebu East',
  'Ijebu North',
  'Ijebu North East',
  'Ijebu Ode',
  'Ikenne',
  'Imeko Afon',
  'Ipokia',
  'Obafemi Owode',
  'Odeda',
  'Odogbolu',
  'Ogun Waterside',
  'Remo North',
  'Shagamu',
  'Yewa North',
  'Yewa South',
] as const;

function fieldClass(extra = '') {
  return `fy-focus h-12 w-full rounded-2xl border border-transparent bg-muted px-4 text-[15px] outline-none transition focus:border-[#0AA516]/40 focus:ring-2 focus:ring-[#0AA516]/15 ${extra}`;
}

export function OnboardProgress({
  label,
  index,
  total,
}: {
  label: string;
  index: number;
  total: number;
}) {
  return (
    <div className="mb-6" aria-live="polite">
      <div className="mb-2 flex items-center justify-between text-[12px]">
        <strong className="text-foreground">{label}</strong>
        <span className="font-medium text-muted-foreground">
          {index} of {total}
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

const STEP_COPY: Record<DetailStep, { title: string; sub: string }> = {
  contact: { title: 'Your contact', sub: 'Name and phone.' },
  schedule: { title: 'Schedule', sub: 'When you need it.' },
  site: { title: 'Site', sub: 'Where to deliver.' },
  confirm: { title: 'Review', sub: 'Then pay with escrow.' },
};

export function MarketplaceBookingDetailsStep({
  draft,
  setDraft,
  detailStep,
  detailIndex,
  pricing,
  bookLabel,
  onBack,
  onNext,
}: {
  draft: BookingDraft;
  setDraft: (d: BookingDraft) => void;
  detailStep: DetailStep;
  detailIndex: number;
  pricing: { amount: number; breakdown: string } | null;
  bookLabel: string;
  onBack: () => void;
  onNext: () => void;
}) {
  const copy = STEP_COPY[detailStep];
  const p = draft.product;
  const showWindow =
    draft.needDelivery || p.kind === 'material' || p.mobility === 'movable';

  return (
    <div className="mx-auto w-full max-w-lg">
      <OnboardProgress label={copy.title} index={detailIndex} total={4} />

      <div className="mb-5 flex gap-3 rounded-[16px] border border-[var(--border)] bg-card p-3">
        <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-muted">
          <CatalogImage productId={p.id} src={p.imageSrc} alt="" className="h-full w-full object-cover" />
        </div>
        <div className="min-w-0 text-[13px]">
          <p className="font-semibold leading-snug">{p.title}</p>
          <p className="text-muted-foreground">{rateLabel(p)}</p>
        </div>
      </div>

      <h2 className="text-[26px] font-bold tracking-[-0.04em]">{copy.title}</h2>
      <p className="mt-2 text-[14px] text-muted-foreground">{copy.sub}</p>

      <div className="mt-6 grid gap-4">
        {detailStep === 'contact' ? (
          <>
            <label className="grid gap-1.5">
              <span className="text-[13px] font-semibold">Full name</span>
              <input
                value={draft.contactName}
                onChange={(e) => setDraft({ ...draft, contactName: e.target.value })}
                autoComplete="name"
                className={fieldClass()}
              />
            </label>
            <label className="grid gap-1.5">
              <span className="flex items-center gap-1.5 text-[13px] font-semibold">
                <Phone className="h-3.5 w-3.5" />
                Phone
              </span>
              <input
                type="tel"
                placeholder="0803 000 0000"
                value={draft.contactPhone}
                onChange={(e) => setDraft({ ...draft, contactPhone: e.target.value })}
                className={fieldClass()}
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-[13px] font-semibold">Email</span>
              <input
                type="email"
                value={draft.contactEmail}
                onChange={(e) => setDraft({ ...draft, contactEmail: e.target.value })}
                className={fieldClass()}
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-[13px] font-semibold">Project (optional)</span>
              <input
                value={draft.companyOrProject}
                onChange={(e) => setDraft({ ...draft, companyOrProject: e.target.value })}
                className={fieldClass()}
              />
            </label>
          </>
        ) : null}

        {detailStep === 'schedule' ? (
          <>
            {p.kind === 'equipment' && p.mobility === 'stationary' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5">
                  <span className="flex items-center gap-1 text-[13px] font-semibold">
                    <Clock className="h-4 w-4" />
                    Hours
                  </span>
                  <input
                    type="number"
                    min={1}
                    value={draft.hours}
                    onChange={(e) =>
                      setDraft({ ...draft, hours: Math.max(1, Number(e.target.value) || 1) })
                    }
                    className={fieldClass()}
                  />
                </label>
                <label className="grid gap-1.5">
                  <span className="text-[13px] font-semibold">Start</span>
                  <input
                    type="date"
                    value={draft.startDate}
                    onChange={(e) => setDraft({ ...draft, startDate: e.target.value })}
                    className={fieldClass()}
                  />
                </label>
              </div>
            ) : null}

            {p.kind === 'equipment' && p.mobility === 'movable' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5">
                  <span className="text-[13px] font-semibold">Start</span>
                  <input
                    type="date"
                    value={draft.startDate}
                    onChange={(e) => setDraft({ ...draft, startDate: e.target.value })}
                    className={fieldClass()}
                  />
                </label>
                <label className="grid gap-1.5">
                  <span className="flex items-center gap-1 text-[13px] font-semibold">
                    <Truck className="h-4 w-4" />
                    Return
                  </span>
                  <input
                    type="date"
                    value={draft.endDate}
                    min={draft.startDate}
                    onChange={(e) => setDraft({ ...draft, endDate: e.target.value })}
                    className={fieldClass()}
                  />
                </label>
                <label className="sm:col-span-2 flex items-center gap-3 rounded-2xl bg-muted px-3 py-2.5 text-[14px]">
                  <input
                    type="checkbox"
                    checked={draft.needDelivery}
                    onChange={(e) => setDraft({ ...draft, needDelivery: e.target.checked })}
                    className="accent-[#0AA516]"
                  />
                  Delivery & return
                </label>
                <label className="sm:col-span-2 flex items-center gap-3 rounded-2xl bg-muted px-3 py-2.5 text-[14px]">
                  <input
                    type="checkbox"
                    checked={draft.needOperator}
                    onChange={(e) => setDraft({ ...draft, needOperator: e.target.checked })}
                    className="accent-[#0AA516]"
                  />
                  Need operator
                </label>
                {p.cautionFeeNgn ? (
                  <p className="sm:col-span-2 text-[12.5px] text-muted-foreground">
                    Caution {formatNgn(p.cautionFeeNgn)} — refundable after safe return.
                  </p>
                ) : null}
              </div>
            ) : null}

            {p.kind === 'material' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5">
                  <span className="flex items-center gap-1 text-[13px] font-semibold">
                    <Package className="h-4 w-4" />
                    Qty ({p.unit})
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
                    className={fieldClass()}
                  />
                </label>
                <label className="grid gap-1.5">
                  <span className="text-[13px] font-semibold">By</span>
                  <input
                    type="date"
                    value={draft.startDate}
                    onChange={(e) => setDraft({ ...draft, startDate: e.target.value })}
                    className={fieldClass()}
                  />
                </label>
                <label className="sm:col-span-2 flex items-center gap-3 rounded-2xl bg-muted px-3 py-2.5 text-[14px]">
                  <input
                    type="checkbox"
                    checked={draft.needDelivery}
                    onChange={(e) => setDraft({ ...draft, needDelivery: e.target.checked })}
                    className="accent-[#0AA516]"
                  />
                  Deliver to site
                </label>
              </div>
            ) : null}
          </>
        ) : null}

        {detailStep === 'site' ? (
          <>
            <label className="grid gap-1.5">
              <span className="text-[13px] font-semibold">LGA</span>
              <select
                value={draft.lga}
                onChange={(e) => setDraft({ ...draft, lga: e.target.value })}
                className={fieldClass()}
              >
                {OGUN_LGAS.map((lga) => (
                  <option key={lga} value={lga}>
                    {lga}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5">
              <span className="flex items-center gap-1 text-[13px] font-semibold">
                <MapPin className="h-4 w-4" />
                Address
              </span>
              <textarea
                rows={2}
                value={draft.siteAddress}
                onChange={(e) => setDraft({ ...draft, siteAddress: e.target.value })}
                className={fieldClass('min-h-[80px] resize-none py-3')}
              />
            </label>
            {showWindow ? (
              <label className="grid gap-1.5">
                <span className="text-[13px] font-semibold">Window</span>
                <select
                  value={draft.deliveryWindow}
                  onChange={(e) =>
                    setDraft({ ...draft, deliveryWindow: e.target.value as DeliveryWindow })
                  }
                  className={fieldClass()}
                >
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="evening">Evening</option>
                  <option value="flexible">Flexible</option>
                </select>
              </label>
            ) : null}
            <label className="grid gap-1.5">
              <span className="text-[13px] font-semibold">On-site name</span>
              <input
                value={draft.siteContactName}
                onChange={(e) => setDraft({ ...draft, siteContactName: e.target.value })}
                className={fieldClass()}
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-[13px] font-semibold">On-site phone</span>
              <input
                type="tel"
                value={draft.siteContactPhone}
                onChange={(e) => setDraft({ ...draft, siteContactPhone: e.target.value })}
                className={fieldClass()}
              />
            </label>
          </>
        ) : null}

        {detailStep === 'confirm' ? (
          <>
            <dl className="grid gap-2 rounded-2xl bg-muted p-4 text-[14px]">
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Vendor</dt>
                <dd className="font-medium">{p.vendor}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Charges</dt>
                <dd className="text-right font-medium">{pricing?.breakdown}</dd>
              </div>
              <div className="flex justify-between gap-2 border-t border-border pt-2 text-[17px] font-semibold">
                <dt>Total</dt>
                <dd>{formatNgn(pricing?.amount ?? 0)}</dd>
              </div>
            </dl>
            <label className="flex gap-3 text-[13px] text-muted-foreground">
              <input
                type="checkbox"
                checked={draft.termsAccepted}
                onChange={(e) => setDraft({ ...draft, termsAccepted: e.target.checked })}
                className="mt-1 accent-[#0AA516]"
              />
              <span>
                <ShieldCheck className="mb-0.5 mr-1 inline h-4 w-4 text-[#0AA516]" />
                I accept escrow terms.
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
          Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="fy-primary fy-focus inline-flex h-12 flex-[1.2] items-center justify-center gap-2 rounded-full text-[15px] font-semibold"
        >
          {detailStep === 'confirm' ? bookLabel : 'Continue'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}