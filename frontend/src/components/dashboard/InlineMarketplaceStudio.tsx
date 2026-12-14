'use client';

import Image from 'next/image';
import { useCallback, useMemo, useRef, useState } from 'react';
import { ImagePlus, Loader2, Package, Truck, Upload, X } from 'lucide-react';
import { APP_DISPLAY_NAME, OGUN_COLORS } from '@/lib/brand';
import { DEMO_LISTING_IMAGES, demoImagesFor, type ListingKind } from '@/lib/demo-assets';

export type ListingImage = { id: string; src: string; name: string; fromDemo: boolean };

export type ListingDraft = {
  kind: ListingKind;
  title: string;
  category: string;
  location: string;
  description: string;
  price: string;
  unit: string;
  images: ListingImage[];
};

const EQUIPMENT_CATEGORIES = ['Excavators', 'Mixers', 'Cranes', 'Generators', 'Other'];
const MATERIAL_CATEGORIES = ['Cement', 'Sand & granite', 'Steel', 'Blocks', 'Other'];

function emptyDraft(kind: ListingKind): ListingDraft {
  return {
    kind,
    title: '',
    category: kind === 'equipment' ? EQUIPMENT_CATEGORIES[0] : MATERIAL_CATEGORIES[0],
    location: 'Abeokuta',
    description: '',
    price: '',
    unit: kind === 'material' ? 'tonne' : 'day',
    images: [],
  };
}

function fieldClass(errored?: boolean) {
  return `mt-1.5 w-full rounded-2xl border bg-white px-4 py-3 text-[15px] outline-none transition-shadow focus:ring-2 ${
    errored ? 'border-red-400 focus:ring-red-200' : 'border-black/10 focus:ring-[#0AA516]/30'
  }`;
}

export function InlineMarketplaceStudio({ onToast }: { onToast: (msg: string) => void }) {
  const [kind, setKind] = useState<ListingKind>('equipment');
  const [draft, setDraft] = useState<ListingDraft>(() => emptyDraft('equipment'));
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  const categories = kind === 'equipment' ? EQUIPMENT_CATEGORIES : MATERIAL_CATEGORIES;
  const demoPool = useMemo(() => demoImagesFor(kind), [kind]);

  const switchKind = (next: ListingKind) => {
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
    if (draft.images.length === 0) e.images = 'Add at least one photo (upload or demo)';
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
    onToast(
      `${draft.kind === 'equipment' ? 'Equipment' : 'Material'} listing saved — pending admin approval (demo).`,
    );
    setDraft(emptyDraft(kind));
  };

  const priceLabel = kind === 'equipment' ? 'Price per day (NGN)' : 'Price per unit (NGN)';

  return (
    <div className="mx-auto w-full max-w-6xl px-1 pb-8 sm:px-2">
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0AA516]">Vendor studio</p>
        <h1 id="fy-h-sell" className="mt-1 text-2xl font-semibold tracking-tight text-[#15492D] sm:text-3xl">
          List equipment or materials
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] text-black/60">
          One inline form for {APP_DISPLAY_NAME}. Upload your own photos or pick demo images while we finish Cloudinary
          wiring.
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Listing type"
        className="mb-6 inline-flex rounded-full border border-black/8 bg-white p-1 shadow-sm"
      >
        {(['equipment', 'material'] as const).map((k) => {
          const on = kind === k;
          const Icon = k === 'equipment' ? Truck : Package;
          return (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => switchKind(k)}
              className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                on ? 'bg-[#0AA516] text-white' : 'text-[#15492D]/70 hover:text-[#15492D]'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden />
              {k === 'equipment' ? 'Equipment' : 'Materials'}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
        <form onSubmit={onSubmit} className="rounded-[28px] border border-black/6 bg-white p-5 shadow-sm sm:p-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="sm:col-span-2 block text-sm font-medium text-[#15492D]">
              Title
              <input
                className={fieldClass(!!errors.title)}
                value={draft.title}
                onChange={(ev) => patch({ title: ev.target.value })}
                placeholder={kind === 'equipment' ? '20-tonne excavator with operator' : 'Sharp sand (delivery)'}
              />
              {errors.title ? <span className="mt-1 text-xs text-red-600">{errors.title}</span> : null}
            </label>
            <label className="block text-sm font-medium text-[#15492D]">
              Category
              <select
                className={fieldClass()}
                value={draft.category}
                onChange={(ev) => patch({ category: ev.target.value })}
              >
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium text-[#15492D]">
              Location (LGA / city)
              <input className={fieldClass(!!errors.location)} value={draft.location} onChange={(ev) => patch({ location: ev.target.value })} />
              {errors.location ? <span className="mt-1 text-xs text-red-600">{errors.location}</span> : null}
            </label>
            <label className="block text-sm font-medium text-[#15492D]">
              {priceLabel}
              <input
                inputMode="decimal"
                className={fieldClass(!!errors.price)}
                value={draft.price}
                onChange={(ev) => patch({ price: ev.target.value })}
                placeholder="50000"
              />
              {errors.price ? <span className="mt-1 text-xs text-red-600">{errors.price}</span> : null}
            </label>
            {kind === 'material' ? (
              <label className="block text-sm font-medium text-[#15492D]">
                Unit
                <input className={fieldClass()} value={draft.unit} onChange={(ev) => patch({ unit: ev.target.value })} placeholder="tonne, bag, trip…" />
              </label>
            ) : null}
            <label className="sm:col-span-2 block text-sm font-medium text-[#15492D]">
              Description
              <textarea
                rows={3}
                className={fieldClass()}
                value={draft.description}
                onChange={(ev) => patch({ description: ev.target.value })}
                placeholder="Condition, availability, delivery notes…"
              />
            </label>
          </div>

          <section className="mt-6 border-t border-black/6 pt-6" aria-labelledby="photos-heading">
            <h2 id="photos-heading" className="flex items-center gap-2 text-sm font-semibold text-[#15492D]">
              <ImagePlus className="h-4 w-4 text-[#0AA516]" aria-hidden />
              Photos
            </h2>
            <p className="mt-1 text-xs text-black/55">Upload from device or tap a demo image below.</p>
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

            <div className="mt-4">
              <p className="text-xs font-medium uppercase tracking-wide text-black/45">Demo gallery</p>
              <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {demoPool.map((d) => (
                  <li key={d.id}>
                    <button
                      type="button"
                      onClick={() => addDemoImage(d.src, d.label)}
                      className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-black/8 bg-[#f4faf4]"
                    >
                      <Image src={d.src} alt="" fill className="object-cover transition group-hover:scale-[1.02]" sizes="120px" />
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#15492D]/80 to-transparent px-2 py-1.5 text-left text-[10px] font-semibold text-white">
                        {d.label}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {draft.images.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {draft.images.map((img) => (
                  <li key={img.id} className="relative h-20 w-28 overflow-hidden rounded-xl border border-black/10">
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
            Submit for approval
          </button>
        </form>

        <aside className="lg:sticky lg:top-4">
          <div className="overflow-hidden rounded-[28px] border border-black/6 bg-white shadow-sm">
            <div className="relative aspect-[4/3] bg-[#f0f5f1]">
              {draft.images[0] ? (
                <Image src={draft.images[0].src} alt="" fill className="object-cover" sizes="400px" unoptimized={draft.images[0].src.startsWith('blob:')} />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center text-sm text-black/45">
                  <ImagePlus className="h-10 w-10 text-[#0AA516]/50" />
                  Live preview — add a photo
                </div>
              )}
              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#15492D]">
                {kind === 'equipment' ? 'Equipment' : 'Material'}
              </span>
            </div>
            <div className="space-y-2 p-5">
              <h3 className="text-lg font-semibold text-[#15492D]">{draft.title || 'Listing title'}</h3>
              <p className="text-sm text-black/55">{draft.category} · {draft.location || 'Location'}</p>
              <p className="text-xl font-bold text-[#0AA516]">
                {draft.price ? `₦${Number(draft.price).toLocaleString()}` : '—'}
                <span className="text-sm font-medium text-black/50"> / {kind === 'equipment' ? 'day' : draft.unit}</span>
              </p>
              <p className="text-sm text-black/60">{draft.description || 'Description appears here.'}</p>
              <p className="rounded-xl bg-[#F8BB86]/35 px-3 py-2 text-xs text-[#15492D]">
                After approval, customers can pay via <strong>Paystack</strong> into {APP_DISPLAY_NAME} escrow until hire or delivery is confirmed.
              </p>
            </div>
          </div>
          <p className="mt-3 text-center text-[11px] text-black/40">Preview only · {DEMO_LISTING_IMAGES.length} demo assets in /public/demo</p>
        </aside>
      </div>
    </div>
  );
}