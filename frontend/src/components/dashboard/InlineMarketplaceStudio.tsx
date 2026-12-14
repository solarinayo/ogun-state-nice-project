'use client';

import Image from 'next/image';
import { useCallback, useMemo, useRef, useState } from 'react';
import { ImagePlus, Loader2, Package, Truck, Upload, X } from 'lucide-react';
import { CautionFeeNotice } from '@/components/marketplace/CautionFeeNotice';
import { APP_DISPLAY_NAME, OGUN_COLORS } from '@/lib/brand';
import type { ListingKind } from '@/lib/demo-assets';
import { niceInputClass } from '@/lib/nice-form';

export type StudioListingRef = {
  id: string;
  type: 'Equipment' | 'Material';
  title: string;
  category?: string;
  location?: string;
  description?: string;
  pricePerDay?: number;
  price?: number;
  unit?: string;
  minimumOrderQuantity?: number;
};

export type ListingImage = { id: string; src: string; name: string; fromDemo: boolean };

export type ListingDraft = {
  kind: ListingKind;
  title: string;
  category: string;
  location: string;
  description: string;
  price: string;
  unit: string;
  /** Movable equipment · refundable caution held in escrow */
  cautionFee: string;
  mobility: 'movable' | 'stationary';
  images: ListingImage[];
};

const EQUIPMENT_CATEGORIES = ['Excavators', 'Mixers', 'Cranes', 'Generators', 'Other'];
const MATERIAL_CATEGORIES = ['Cement', 'Sand & granite', 'Steel', 'Blocks', 'Other'];

function draftFromListing(listing: StudioListingRef): ListingDraft {
  const kind: ListingKind = listing.type === 'Equipment' ? 'equipment' : 'material';
  return {
    kind,
    title: listing.title,
    category: listing.category ?? (kind === 'equipment' ? EQUIPMENT_CATEGORIES[0] : MATERIAL_CATEGORIES[0]),
    location: listing.location ?? 'Abeokuta',
    description: listing.description ?? '',
    price: String(kind === 'equipment' ? (listing.pricePerDay ?? '') : (listing.price ?? '')),
    unit: listing.unit ?? (kind === 'material' ? 'tonne' : 'day'),
    cautionFee: '',
    mobility: 'movable',
    images: [],
  };
}

function emptyDraft(kind: ListingKind): ListingDraft {
  return {
    kind,
    title: '',
    category: kind === 'equipment' ? EQUIPMENT_CATEGORIES[0] : MATERIAL_CATEGORIES[0],
    location: 'Abeokuta',
    description: '',
    price: '',
    unit: kind === 'material' ? 'tonne' : 'day',
    cautionFee: '',
    mobility: 'movable',
    images: [],
  };
}

export function InlineMarketplaceStudio({
  onToast,
  initialKind = 'equipment',
  editListing = null,
  compactHeader = false,
  vendorVerified = false,
  onSaved,
}: {
  onToast: (msg: string) => void;
  initialKind?: ListingKind;
  editListing?: StudioListingRef | null;
  compactHeader?: boolean;
  /** Only admin-verified vendors can publish listings. */
  vendorVerified?: boolean;
  onSaved?: (draft: ListingDraft, editId: string | null) => void;
}) {
  const [kind, setKind] = useState<ListingKind>(() => editListing?.type === 'Material' ? 'material' : initialKind);
  const [draft, setDraft] = useState<ListingDraft>(() =>
    editListing ? draftFromListing(editListing) : emptyDraft(initialKind),
  );
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  const categories = kind === 'equipment' ? EQUIPMENT_CATEGORIES : MATERIAL_CATEGORIES;

  const switchKind = (next: ListingKind) => {
    if (editListing) return;
    setKind(next);
    setDraft(emptyDraft(next));
    setErrors({});
  };

  const patch = (p: Partial<ListingDraft>) => setDraft((d) => ({ ...d, ...p }));

  const addImagesFromFiles = useCallback((files: FileList | null) => {
    if (!files?.length) return;
    const next: ListingImage[] = [];
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      next.push({
        id: `file-${file.name}-${Date.now()}`,
        src: URL.createObjectURL(file),
        name: file.name,
        fromDemo: false,
      });
    });
    if (!next.length) return;
    setDraft((d) => ({ ...d, images: [...d.images, ...next].slice(0, 6) }));
  }, []);

  const addDemoImage = (src: string, label: string) => {
    if (draft.images.length >= 6) {
      onToast('Maximum 6 photos per listing');
      return;
    }
    patch({
      images: [
        ...draft.images,
        { id: `demo-${label}`, src, name: label, fromDemo: true },
      ],
    });
  };

  const removeImage = (id: string) => {
    const removed = draft.images.find((i) => i.id === id);
    if (removed && !removed.fromDemo && removed.src.startsWith('blob:')) URL.revokeObjectURL(removed.src);
    patch({ images: draft.images.filter((i) => i.id !== id) });
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!draft.title.trim()) e.title = 'Title is required';
    if (!draft.location.trim()) e.location = 'Location is required';
    if (!draft.price.trim() || Number.isNaN(Number(draft.price))) e.price = 'Enter a valid price';
    if (draft.images.length === 0) e.images = 'Upload at least one real photo';
    if (draft.images.some((img) => img.fromDemo)) e.images = 'Use photos you took · demo art is not allowed';
    if (kind === 'equipment' && draft.mobility === 'movable' && draft.cautionFee.trim()) {
      if (Number.isNaN(Number(draft.cautionFee)) || Number(draft.cautionFee) < 0) {
        e.cautionFee = 'Enter a valid caution amount (or leave empty)';
      }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    // TODO: POST /equipment or /materials + image URLs when B3/B6 APIs merge
    await new Promise((r) => setTimeout(r, 700));
    setSaving(false);
    onSaved?.(draft, editListing?.id ?? null);
    onToast(
      editListing
        ? 'Listing updated · pending admin approval.'
        : `${draft.kind === 'equipment' ? 'Equipment' : 'Material'} listing submitted · pending admin approval.`,
    );
    if (!editListing) setDraft(emptyDraft(kind));
  };

  const priceLabel = kind === 'equipment' ? 'Price per day (NGN)' : 'Price per unit (NGN)';

  if (!vendorVerified) {
    return (
      <div className="mx-auto max-w-lg rounded-[24px] border border-[var(--border)] bg-card p-8 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0AA516]">Listing locked</p>
        <h2 className="mt-2 text-[22px] font-bold tracking-[-0.03em]">Get verified first</h2>
        <p className="mt-2 text-[14px] text-muted-foreground">
          Only admin-verified vendors can post listings with real photos. Finish your application under Listings, then
          wait for approval.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-0 pb-8 sm:px-1">
      {compactHeader ? null : (
        <header className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0AA516]">Vendor studio</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#15492D] sm:text-3xl">
            List equipment or materials
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] text-muted-foreground">
            Upload real photos of your equipment or materials. Listings go live after moderation.
          </p>
        </header>
      )}

      <div
        role="tablist"
        aria-label="Listing type"
        className="mb-6 inline-flex rounded-full border border-[var(--border)] bg-card p-1 shadow-sm"
      >
        {(['equipment', 'material'] as const).map((k) => {
          const on = kind === k;
          const Icon = k === 'equipment' ? Truck : Package;
          const locked = Boolean(editListing);
          return (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={on}
              disabled={locked && !on}
              onClick={() => switchKind(k)}
              className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                on ? 'bg-[#0AA516] text-white' : 'text-muted-foreground hover:text-foreground'
              } ${locked && !on ? 'cursor-not-allowed opacity-40' : ''}`}
            >
              <Icon className="h-4 w-4" aria-hidden />
              {k === 'equipment' ? 'Equipment' : 'Materials'}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
        <form onSubmit={onSubmit} className="rounded-[28px] border border-[var(--border)] bg-card p-5 shadow-sm sm:p-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="sm:col-span-2 block text-sm font-medium text-foreground">
              Title
              <input
                className={niceInputClass({ error: !!errors.title })}
                value={draft.title}
                onChange={(ev) => patch({ title: ev.target.value })}
                placeholder={kind === 'equipment' ? '20-tonne excavator with operator' : 'Sharp sand (delivery)'}
              />
              {errors.title ? <span className="mt-1 text-xs text-red-600">{errors.title}</span> : null}
            </label>
            <label className="block text-sm font-medium text-foreground">
              Category
              <select
                className={niceInputClass({})}
                value={draft.category}
                onChange={(ev) => patch({ category: ev.target.value })}
              >
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium text-foreground">
              Location (LGA / city)
              <input className={niceInputClass({ error: !!errors.location })} value={draft.location} onChange={(ev) => patch({ location: ev.target.value })} />
              {errors.location ? <span className="mt-1 text-xs text-red-600">{errors.location}</span> : null}
            </label>
            <label className="block text-sm font-medium text-foreground">
              {priceLabel}
              <input
                inputMode="decimal"
                className={niceInputClass({ error: !!errors.price })}
                value={draft.price}
                onChange={(ev) => patch({ price: ev.target.value })}
                placeholder="50000"
              />
              {errors.price ? <span className="mt-1 text-xs text-red-600">{errors.price}</span> : null}
            </label>
            {kind === 'material' ? (
              <label className="block text-sm font-medium text-foreground">
                Unit
                <input className={niceInputClass({})} value={draft.unit} onChange={(ev) => patch({ unit: ev.target.value })} placeholder="tonne, bag, trip…" />
              </label>
            ) : (
              <>
                <label className="block text-sm font-medium text-foreground">
                  Plant type
                  <select
                    className={niceInputClass({})}
                    value={draft.mobility}
                    onChange={(ev) => patch({ mobility: ev.target.value as 'movable' | 'stationary' })}
                  >
                    <option value="movable">Movable · daily hire</option>
                    <option value="stationary">Stationary · hourly</option>
                  </select>
                </label>
                {draft.mobility === 'movable' ? (
                  <div className="sm:col-span-2 grid w-full gap-3">
                    <label className="block text-sm font-bold text-foreground">
                      Caution fee (NGN, refundable)
                      <input
                        inputMode="decimal"
                        className={niceInputClass({ error: !!errors.cautionFee })}
                        value={draft.cautionFee}
                        onChange={(ev) => patch({ cautionFee: ev.target.value })}
                        placeholder="e.g. 100000"
                      />
                      {errors.cautionFee ? <span className="mt-1 text-xs font-semibold text-red-600">{errors.cautionFee}</span> : null}
                    </label>
                    {draft.cautionFee.trim() && !Number.isNaN(Number(draft.cautionFee)) && Number(draft.cautionFee) > 0 ? (
                      <CautionFeeNotice amountNgn={Number(draft.cautionFee)} />
                    ) : null}
                  </div>
                ) : null}
              </>
            )}
            <label className="sm:col-span-2 block text-sm font-medium text-foreground">
              Description
              <textarea
                rows={3}
                className={niceInputClass({})}
                value={draft.description}
                onChange={(ev) => patch({ description: ev.target.value })}
                placeholder="Condition, availability, delivery notes…"
              />
            </label>
          </div>

          <section className="mt-6 border-t border-[var(--border)] pt-6" aria-labelledby="photos-heading">
            <h2 id="photos-heading" className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <ImagePlus className="h-4 w-4 text-[#0AA516]" aria-hidden />
              Photos
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">Your own JPEG/PNG · no illustrations.</p>
            {errors.images ? <p className="mt-2 text-xs font-medium text-red-600">{errors.images}</p> : null}

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(ev) => addImagesFromFiles(ev.target.files)}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#0AA516]/35 bg-[#0AA516]/5 py-8 text-sm font-semibold text-[#15492D] transition hover:border-[#0AA516]/60"
            >
              <Upload className="h-5 w-5 text-[#0AA516]" aria-hidden />
              Upload images
            </button>

            {draft.images.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {draft.images.map((img) => (
                  <li key={img.id} className="relative h-20 w-28 overflow-hidden rounded-xl border border-[var(--border)]">
                    <Image src={img.src} alt={img.name} fill className="object-cover" sizes="112px" unoptimized={img.src.startsWith('blob:')} />
                    <button
                      type="button"
                      aria-label={`Remove ${img.name}`}
                      onClick={() => removeImage(img.id)}
                      className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/55 text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>

          <button
            type="submit"
            disabled={saving}
            className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-[15px] font-semibold text-white disabled:opacity-60 sm:w-auto sm:px-10"
            style={{ backgroundColor: OGUN_COLORS.greenDeep }}
          >
            {saving ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : null}
            {editListing ? 'Save changes' : 'Submit for approval'}
          </button>
        </form>

        <aside className="lg:sticky lg:top-4">
          <div className="overflow-hidden rounded-[28px] border border-[var(--border)] bg-card shadow-sm">
            <div className="relative aspect-[4/3] bg-muted">
              {draft.images[0] ? (
                <Image src={draft.images[0].src} alt="" fill className="object-cover" sizes="400px" unoptimized={draft.images[0].src.startsWith('blob:')} />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center text-sm text-muted-foreground">
                  <ImagePlus className="h-10 w-10 text-[#0AA516]/50" />
                  Live preview · add a photo
                </div>
              )}
              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#15492D]">
                {kind === 'equipment' ? 'Equipment' : 'Material'}
              </span>
            </div>
            <div className="space-y-2 p-5">
              <h3 className="text-lg font-semibold text-foreground">{draft.title || 'Listing title'}</h3>
              <p className="text-sm text-muted-foreground">{draft.category} · {draft.location || 'Location'}</p>
              <p className="text-xl font-bold text-[#0AA516]">
                {draft.price ? `₦${Number(draft.price).toLocaleString()}` : '–'}
                <span className="text-sm font-medium text-muted-foreground"> / {kind === 'equipment' ? 'day' : draft.unit}</span>
              </p>
              <p className="text-sm text-muted-foreground">{draft.description || 'Description appears here.'}</p>
              <p className="rounded-xl bg-[#F8BB86]/35 px-3 py-2 text-xs text-[#15492D]">
                After approval, customers can pay via <strong>Paystack</strong> into {APP_DISPLAY_NAME} escrow until hire or delivery is confirmed.
              </p>
            </div>
          </div>
          {draft.mobility === 'movable' && draft.cautionFee.trim() && !Number.isNaN(Number(draft.cautionFee)) && Number(draft.cautionFee) > 0 ? (
            <div className="mt-3 w-full">
              <CautionFeeNotice amountNgn={Number(draft.cautionFee)} />
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}