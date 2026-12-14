'use client';

import { useState } from 'react';
import { catalogImageSrc } from '@/lib/catalog-image';

export function CatalogImage({
  productId,
  src,
  alt,
  className = 'h-full w-full object-cover',
}: {
  productId: string;
  src: string;
  alt: string;
  className?: string;
}) {
  const fallback = catalogImageSrc(productId, src);
  const primary = src.startsWith('/demo/') ? fallback : src;
  const [current, setCurrent] = useState(primary);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={current}
      alt={alt}
      className={className}
      onError={() => {
        if (current !== fallback) setCurrent(fallback);
      }}
    />
  );
}