import { catalogPhoto } from '@/lib/catalog-photos';

export function catalogImageSrc(productId: string, preferred?: string, kind: 'equipment' | 'material' = 'equipment') {
  if (preferred?.startsWith('/images/')) return preferred;
  return catalogPhoto(productId, kind);
}