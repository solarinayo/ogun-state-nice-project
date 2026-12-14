'use client';

import { useCallback, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { APP_DISPLAY_NAME } from '@/lib/brand';
import CouponDustCheckout from '@/components/ui/coupon-dust-checkout';
import { OfferCarousel } from '@/components/ui/offer-carousel';
import { OGUN_ESCROW_COUPONS, OGUN_ESCROW_SHIPPING } from '@/lib/ogun-checkout-coupons';
import { MARKETPLACE_OFFERS } from '@/lib/marketplace-offers';
import { resolveCheckoutEmail } from '@/lib/checkout-email';
import {
  formatNgn,
  newEscrowReference,
  openPaystackEscrow,
  paystackPublicKey,
  type EscrowReceipt,
} from '@/lib/paystack-escrow';

type PayMode = 'equipment_booking' | 'material_order';

const DEMO_ITEMS: Record<
  PayMode,
  { title: string; vendor: string; defaultAmount: number; blurb: string }
> = {
  equipment_booking: {
    title: 'Excavator (20-tonne) — 3 day hire',
    vendor: 'Demo Vendor Ltd',
    defaultAmount: 185_000,
    blurb: 'Rental held in escrow until equipment is returned and owner confirms completion.',
  },
  material_order: {
    title: 'Granite aggregate — 12 tonnes',
    vendor: 'Demo Supplier',
    defaultAmount: 96_000,
    blurb: 'Payment held until delivery is confirmed on site.',
  },
};

const DEFAULT_ADDRESS = '48 Olusegun Obasanjo Way, Abeokuta, Ogun State';

export function EscrowPaystackCheckout({
  userEmail,
  userName,
  onToast,
}: {
  userEmail?: string;
  userName: string;
  onToast: (msg: string) => void;
}) {
  const [mode, setMode] = useState<PayMode>('equipment_booking');
  const [checkoutKey, setCheckoutKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<EscrowReceipt | null>(null);
  const demo = DEMO_ITEMS[mode];
  const email = resolveCheckoutEmail(userEmail, userName);
  const hasLivePaystack = Boolean(paystackPublicKey());

  const payWithAmount = useCallback(
    async (amountNgn: number) => {
      if (busy) return;
      setBusy(true);
      setReceipt(null);
      try {
        const reference = newEscrowReference();
        const result = await openPaystackEscrow({
          purpose: mode,
          reference,
          amountNgn,
          email,
          itemTitle: demo.title,
          vendorName: demo.vendor,
        });
        setReceipt(result);
        onToast('Payment secured in OGUN NICE escrow');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Payment failed';
        if (msg !== 'Payment window closed') onToast(msg);
        throw err;
      } finally {
        setBusy(false);
      }
    },
    [busy, demo.title, demo.vendor, email, mode, onToast],
  );

  return (
    <div className="mx-auto w-full max-w-3xl px-1 pb-10 sm:px-2">
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0AA516]">Secure checkout</p>
        <h1 id="fy-h-checkout" className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Pay with Paystack · {APP_DISPLAY_NAME} escrow
        </h1>
        <p className="mt-2 text-[15px] text-muted-foreground">
          Pick a listing, apply a cluster promo, then pay in the Paystack popup (not a redirect) — funds stay in escrow until you confirm hire or delivery.
        </p>
      </header>

      <section className="mb-8">
        <h2 className="text-base font-semibold text-foreground">Marketplace picks</h2>
        <p className="mt-1 text-sm text-muted-foreground">Swipe for equipment and materials with real product photos.</p>
        <OfferCarousel
          offers={MARKETPLACE_OFFERS}
          className="mt-4"
          onSelectOffer={(offer) => {
            const isMaterial =
              offer.tag.toLowerCase().includes('material') ||
              String(offer.id).includes('granite') ||
              String(offer.id).includes('cement');
            setMode(isMaterial ? 'material_order' : 'equipment_booking');
            setReceipt(null);
          }}
        />
      </section>

      <div className="mb-5 flex flex-wrap gap-2">
        {(['equipment_booking', 'material_order'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              setReceipt(null);
            }}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              mode === m ? 'bg-[#15492D] text-white' : 'bg-card text-foreground ring-1 ring-[var(--border)]'
            }`}
          >
            {m === 'equipment_booking' ? 'Equipment hire' : 'Material order'}
          </button>
        ))}
      </div>

      <p className="mb-3 text-sm text-muted-foreground">
        Checkout line item: <strong className="text-foreground">{demo.title}</strong> · {formatNgn(demo.defaultAmount)}{' '}
        subtotal
      </p>

      <CouponDustCheckout
        key={`${mode}-${checkoutKey}`}
        coupons={OGUN_ESCROW_COUPONS}
        subtotal={demo.defaultAmount}
        currency="₦"
        address={DEFAULT_ADDRESS}
        shipping={OGUN_ESCROW_SHIPPING}
        height="auto"
        className="px-0"
        onApply={(code, saving) => onToast(`${code} applied — save ${formatNgn(saving)}`)}
        onPlaceOrder={(total) => {
          void payWithAmount(Math.max(1, Math.round(total))).catch(() => {
            setCheckoutKey((k) => k + 1);
          });
        }}
      />

      {busy ? (
        <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          Opening Paystack…
        </p>
      ) : null}

      {receipt ? (
        <div className="mt-6 rounded-2xl border border-[#0AA516]/25 bg-[#0AA516]/10 px-5 py-4">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#0AA516] text-white">
              <Check className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0 text-sm">
              <p className="font-semibold text-foreground">Funds in escrow</p>
              <p className="mt-1 text-muted-foreground">
                Reference <code className="rounded bg-card px-1">{receipt.paystackReference}</code> · Escrow{' '}
                <code className="rounded bg-card px-1">{receipt.escrowId}</code>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Paystack {hasLivePaystack ? '(live)' : '(demo)'} · vendor paid after you confirm completion.
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}