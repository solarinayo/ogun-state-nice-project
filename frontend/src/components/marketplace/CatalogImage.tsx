'use client';

import { useState } from 'react';
import { catalogPhoto } from '@/lib/catalog-photos';

function resolveSrc(
  productId: string,
  src: string,
  kind: 'equipment' | 'material',
): string {
  const local = catalogPhoto(productId, kind);
  if (src.startsWith('/images/')) return src;
  if (src.startsWith('/demo/') || src.startsWith('http://') || src.startsWith('https://')) {
    return local;
  }
  return src || local;
}

export function CatalogImage({
  productId,
  src,
  alt,
  kind = 'equipment',
  className = 'h-full w-full object-cover',
}: {
  productId: string;
  src: string;
  alt: string;
  kind?: 'equipment' | 'material';
  className?: string;
}) {
  const local = catalogPhoto(productId, kind);
  const [current, setCurrent] = useState(() => resolveSrc(productId, src, kind));

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={current}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (current !== local) setCurrent(local);
      }}
    />
  );
}