/**
 * Paystack + OGUN NICE escrow (client helpers).
 * Prefers server initialize + Paystack inline iframe (popup, not redirect).
 */

import { resolveCheckoutEmail } from '@/lib/checkout-email';
import { getToken } from '@/services/api';
import { initializePaystackEscrow } from '@/services/payments';

export type EscrowPurpose = 'equipment_booking' | 'material_order';

export type EscrowCheckoutInput = {
  purpose: EscrowPurpose;
  reference: string;
  amountNgn: number;
  email: string;
  itemTitle: string;
  vendorName: string;
};

export type EscrowReceipt = EscrowCheckoutInput & {
  paidAt: string;
  paystackReference: string;
  escrowId: string;
  status: 'held' | 'released' | 'refunded';
};

export function formatNgn(amount: number) {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(
    amount,
  );
}

export function newEscrowReference(prefix = 'NICE-ESC') {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}`;
}

export function paystackPublicKey() {
  return process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY?.trim() || '';
}

/** Demo payment when no Paystack public key is configured. */
export async function runPaystackEscrowDemo(input: EscrowCheckoutInput): Promise<EscrowReceipt> {
  await new Promise((r) => setTimeout(r, 900));
  return {
    ...input,
    paidAt: new Date().toISOString(),
    paystackReference: `demo_psk_${input.reference}`,
    escrowId: `esc_${input.reference}`,
    status: 'held',
  };
}

declare global {
  interface Window {
    PaystackPop?: {
      setup: (opts: {
        key?: string;
        access_code?: string;
        email?: string;
        amount?: number;
        currency?: string;
        ref?: string;
        metadata?: Record<string, unknown>;
        callback: (response: { reference: string }) => void;
        onClose: () => void;
      }) => { openIframe: () => void };
    };
  }
}

const PAYSTACK_SCRIPT = 'https://js.paystack.co/v1/inline.js';

let scriptPromise: Promise<void> | null = null;

function loadPaystackScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.PaystackPop) return Promise.resolve();
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = PAYSTACK_SCRIPT;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Paystack script failed to load'));
    document.body.appendChild(s);
  });
  return scriptPromise;
}

type PaystackSetupOpts = Parameters<NonNullable<Window['PaystackPop']>['setup']>[0];

function openPaystackPopup(
  setup: Omit<PaystackSetupOpts, 'callback' | 'onClose'>,
  input: EscrowCheckoutInput,
  paystackReference: string,
): Promise<EscrowReceipt> {
  return new Promise((resolve, reject) => {
    if (!window.PaystackPop) {
      reject(new Error('Paystack unavailable'));
      return;
    }
    const handler = window.PaystackPop.setup({
      ...setup,
      callback: (response) => {
        resolve({
          ...input,
          paidAt: new Date().toISOString(),
          paystackReference: response.reference || paystackReference,
          escrowId: `esc_${input.reference}`,
          status: 'held',
        });
      },
      onClose: () => reject(new Error('Payment window closed')),
    });
    handler.openIframe();
  });
}

/** Open Paystack inline popup; funds marked as held in OGUN NICE escrow after success. */
export async function openPaystackEscrow(input: EscrowCheckoutInput): Promise<EscrowReceipt> {
  const normalized: EscrowCheckoutInput = {
    ...input,
    email: resolveCheckoutEmail(input.email),
  };
  const key = paystackPublicKey();
  if (!key && !getToken()) return runPaystackEscrowDemo(normalized);

  await loadPaystackScript();
  if (!window.PaystackPop) throw new Error('Paystack unavailable');

  if (getToken()) {
    try {
      const init = await initializePaystackEscrow({
        email: normalized.email,
        amountNgn: normalized.amountNgn,
        reference: normalized.reference,
        purpose: normalized.purpose,
        itemTitle: normalized.itemTitle,
        vendorName: normalized.vendorName,
      });
      return openPaystackPopup({ access_code: init.access_code }, normalized, init.reference);
    } catch {
      /* fall through to client-only inline when server keys are missing */
    }
  }

  if (!key) return runPaystackEscrowDemo(normalized);

  const amountKobo = Math.round(normalized.amountNgn * 100);
  return openPaystackPopup(
    {
      key,
      email: normalized.email,
      amount: amountKobo,
      currency: 'NGN',
      ref: normalized.reference,
      metadata: {
        custom_fields: [
          { display_name: 'Escrow', variable_name: 'escrow', value: 'ogun_nice' },
          { display_name: 'Item', variable_name: 'item', value: normalized.itemTitle },
        ],
      },
    },
    normalized,
    normalized.reference,
  );
}