import { api } from '@/services/api';
import type { EscrowPurpose } from '@/lib/paystack-escrow';

export async function initializePaystackEscrow(input: {
  email: string;
  amountNgn: number;
  reference: string;
  purpose: EscrowPurpose;
  itemTitle: string;
  vendorName: string;
}) {
  return api<{ access_code: string; reference: string }>('/payments/paystack/initialize', {
    method: 'POST',
    body: JSON.stringify({
      email: input.email,
      amount_ngn: input.amountNgn,
      reference: input.reference,
      purpose: input.purpose,
      item_title: input.itemTitle,
      vendor_name: input.vendorName,
    }),
  });
}