'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Check, Loader2, Lock, Shield } from 'lucide-react';
import { APP_DISPLAY_NAME, OGUN_COLORS } from '@/lib/brand';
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
  { title: string; vendor: string; image: string; defaultAmount: number; blurb: string }
> = {
  equipment_booking: {
    title: 'Excavator (20-tonne) — 3 day hire',
    vendor: 'Demo Vendor Ltd',
    image: '/demo/equipment-excavator.svg',
    defaultAmount: 185_000,
    blurb: 'Rental held in escrow until equipment is returned and owner confirms completion.',
  },
  material_order: {
    title: 'Granite aggregate — 12 tonnes',
    vendor: 'Demo Supplier',
    image: '/demo/material-granite.svg',
    defaultAmount: 96_000,
    blurb: 'Payment held until delivery is confirmed on site.',
  },
};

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
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<EscrowReceipt | null>(null);
  const demo = DEMO_ITEMS[mode];
  const email = userEmail || `${userName.split(' ')[0]?.toLowerCase() || 'customer'}@nice.demo`;
  const hasLivePaystack = Boolean(paystackPublicKey());

  const onPay = async () => {
    setBusy(true);
    setReceipt(null);
    try {
      const reference = newEscrowReference();
      const result = await openPaystackEscrow({
        purpose: mode,
        reference,
        amountNgn: demo.defaultAmount,
        email,
        itemTitle: demo.title,
        vendorName: demo.vendor,
      });
      setReceipt(result);
      onToast('Payment secured in OGUN NICE escrow');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Payment failed';
      if (msg !== 'Payment window closed') onToast(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-1 pb-10 sm:px-2">
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0AA516]">Secure checkout</p>
        <h1 id="fy-h-checkout" className="mt-1 text-2xl font-semibold tracking-tight text-[#15492D] sm:text-3xl">
          Pay with Paystack · {APP_DISPLAY_NAME} escrow
        </h1>
        <p className="mt-2 text-[15px] text-black/60">
          Your money is held by the cluster exchange—not sent directly to the vendor—until the booking or delivery is
          confirmed.
        </p>
      </header>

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
              mode === m ? 'bg-[#15492D] text-white' : 'bg-white text-[#15492D] ring-1 ring-black/10'
            }`}
          >
            {m === 'equipment_booking' ? 'Equipment hire' : 'Material order'}
          </button>
        ))}
      </div>

      <CheckoutCard receipt={receipt} busy={busy} demo={demo} email={email} hasLivePaystack={hasLivePaystack} onPay={onPay} />
    </div>
  );
}

function CheckoutCard({
  demo,
  email,
  busy,
  receipt,
  hasLivePaystack,
  onPay,
}: {
  demo: (typeof DEMO_ITEMS)[PayMode];
  email: string;
  busy: boolean;
  receipt: EscrowReceipt | null;
  hasLivePaystack: boolean;
  onPay: () => void;
}) {
  return (
    <div className="overflow-hidden rounded-[28px] border border-black/6 bg-white shadow-sm">
      <div className="grid gap-0 sm:grid-cols-[200px_1fr]">
        <div className="relative min-h-[160px] bg-[#f0f5f1] sm:min-h-[220px]">
          <Image src={demo.image} alt="" fill className="object-cover" sizes="200px" />
        </div>
        <div className="space-y-4 p-6">
          <div>
            <h2 className="text-lg font-semibold text-[#15492D]">{demo.title}</h2>
            <p className="text-sm text-black/55">Vendor: {demo.vendor}</p>
          </div>
          <p className="text-sm text-black/60">{demo.blurb}</p>

          <ul className="space-y-2 text-sm text-[#15492D]">
            <li className="flex items-start gap-2">
              <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#0AA516]" aria-hidden />
              <span>
                <strong>Escrow:</strong> {APP_DISPLAY_NAME} holds {formatNgn(demo.defaultAmount)} until you confirm.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#0AA516]" aria-hidden />
              <span>Powered by Paystack {hasLivePaystack ? '(live key detected)' : '(demo mode — add NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY)'}</span>
            </li>
          </ul>

          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-black/6 pt-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-black/45">Total</p>
              <p className="text-2xl font-bold text-[#0AA516]">{formatNgn(demo.defaultAmount)}</p>
              <p className="text-xs text-black/45">Paying as {email}</p>
            </div>
            <button
              type="button"
              disabled={busy || !!receipt}
              onClick={onPay}
              className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-[15px] font-semibold text-white disabled:opacity-60"
              style={{ backgroundColor: OGUN_COLORS.green }}
            >
              {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
              {receipt ? 'Paid' : 'Pay with Paystack'}
            </button>
          </div>
        </div>
      </div>

      {receipt ? (
        <div className="border-t border-[#0AA516]/20 bg-[#0AA516]/8 px-6 py-4">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#0AA516] text-white">
              <Check className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0 text-sm">
              <p className="font-semibold text-[#15492D]">Funds in escrow</p>
              <p className="mt-1 text-black/60">
                Reference <code className="rounded bg-white px-1">{receipt.paystackReference}</code> · Escrow ID{' '}
                <code className="rounded bg-white px-1">{receipt.escrowId}</code>
              </p>
              <p className="mt-1 text-xs text-black/45">
                Status: <strong>{receipt.status}</strong> — vendor paid after you confirm completion (API wiring next).
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}