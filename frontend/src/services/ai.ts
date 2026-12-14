import { api } from '@/services/api';
import type { AppLocale } from '@/lib/i18n/messages';
import type { CatalogProduct } from '@/lib/marketplace-catalog';
import { rateLabel } from '@/lib/marketplace-catalog';

export async function fetchVendorAiReply(input: {
  locale: AppLocale;
  product: CatalogProduct;
  userMessage: string;
  history: { role: 'user' | 'assistant'; content: string }[];
}) {
  return api<{ reply: string; ai: boolean }>('/ai/vendor-reply', {
    method: 'POST',
    body: JSON.stringify({
      locale: input.locale,
      product: {
        title: input.product.title,
        kind: input.product.kind,
        vendor: input.product.vendor,
        location: input.product.location,
        rate_hint: rateLabel(input.product),
      },
      history: input.history,
      user_message: input.userMessage,
    }),
  });
}