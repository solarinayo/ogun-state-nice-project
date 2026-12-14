import type { CatalogProduct } from '@/lib/marketplace-catalog';
import { rateLabel } from '@/lib/marketplace-catalog';

export function vendorReply(product: CatalogProduct, ask: string) {
  const lower = ask.toLowerCase();
  if (product.kind === 'material') {
    if (lower.includes('deliver') || lower.includes('abeokuta') || lower.includes('drop')) {
      return `Yes · we deliver across Ogun. ${product.title} from ${rateLabel(product)}; site drop is usually next working day.`;
    }
    if (lower.includes('promo') || lower.includes('price') || lower.includes('bulk')) {
      return `For bulk we can beat the list rate. Starting ${rateLabel(product)} · tell me quantity and LGA.`;
    }
    if (lower.includes('minimum') || lower.includes('quantity') || lower.includes('soon')) {
      return `Minimum is about ${product.minQty ?? 10} ${product.unit ?? 'units'}. Lead time is typically 24–48 hours once you confirm.`;
    }
    return `Happy to help on ${product.title}. Listed ${rateLabel(product)}. Share quantity and delivery site and I'll quote firmly.`;
  }
  if (lower.includes('operator')) {
    return `Operator is optional (+ day rate). Machine alone is ${rateLabel(product)}. Want me to include an operator?`;
  }
  if (lower.includes('deliver') || lower.includes('collect')) {
    return `Yes · we can haul to site and collect on return. Delivery fee depends on LGA from ${product.location}.`;
  }
  if (lower.includes('deposit') || lower.includes('insurance')) {
    return `Refundable deposit applies; insurance proof helps. Hire rate is ${rateLabel(product)}. Ready to lock dates?`;
  }
  return `${product.title} is available. Rate ${rateLabel(product)}. Send your preferred dates and we'll hold it.`;
}