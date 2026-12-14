'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, ArrowRight, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Offer {
  id: string | number;
  imageSrc: string;
  imageAlt: string;
  tag: string;
  title: string;
  description: string;
  brandLogoSrc: string;
  brandName: string;
  promoCode?: string;
  href: string;
}

interface OfferCardProps {
  offer: Offer;
  onSelect?: (offer: Offer) => void;
}

const OfferCard = React.forwardRef<HTMLAnchorElement, OfferCardProps>(({ offer, onSelect }, ref) => (
  <motion.a
    ref={ref}
    href={offer.href}
    onClick={(e) => {
      if (onSelect) {
        e.preventDefault();
        onSelect(offer);
      }
    }}
    className="relative flex h-[340px] w-[min(280px,78vw)] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-border bg-card sm:h-[380px] sm:w-[300px]"
    whileHover={{ y: -6 }}
    transition={{ type: 'spring', stiffness: 300, damping: 22 }}
  >
    <div className="relative h-[42%] w-full overflow-hidden bg-muted">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={offer.imageSrc}
        alt={offer.imageAlt}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
    </div>
    <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
      <div className="space-y-2">
        <div className="flex items-center text-xs text-muted-foreground">
          <Tag className="mr-2 h-4 w-4 text-primary" aria-hidden />
          <span>{offer.tag}</span>
        </div>
        <h3 className="text-lg font-bold leading-tight text-card-foreground sm:text-xl">{offer.title}</h3>
        <p className="text-sm text-muted-foreground">{offer.description}</p>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={offer.brandLogoSrc}
            alt=""
            className="h-8 w-8 rounded-full bg-muted object-contain p-0.5"
          />
          <div>
            <p className="text-xs font-semibold text-card-foreground">{offer.brandName}</p>
            {offer.promoCode ? (
              <p className="text-xs text-muted-foreground">{offer.promoCode}</p>
            ) : null}
          </div>
        </div>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-foreground transition group-hover:bg-primary group-hover:text-primary-foreground">
          <ArrowRight className="h-4 w-4" />
        </span>
      </div>
    </div>
  </motion.a>
));
OfferCard.displayName = 'OfferCard';

export interface OfferCarouselProps extends React.HTMLAttributes<HTMLDivElement> {
  offers: Offer[];
  onSelectOffer?: (offer: Offer) => void;
}

const OfferCarousel = React.forwardRef<HTMLDivElement, OfferCarouselProps>(
  ({ offers, className, onSelectOffer, ...props }, ref) => {
    const scrollContainerRef = React.useRef<HTMLDivElement>(null);

    const scroll = (direction: 'left' | 'right') => {
      const current = scrollContainerRef.current;
      if (!current) return;
      const scrollAmount = current.clientWidth * 0.75;
      current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    };

    return (
      <div ref={ref} className={cn('group relative w-full', className)} {...props}>
        <button
          type="button"
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/80 text-foreground opacity-100 backdrop-blur-sm transition hover:bg-background sm:opacity-0 sm:group-hover:opacity-100"
          aria-label="Scroll left"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <div
          ref={scrollContainerRef}
          className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory sm:gap-6"
        >
          {offers.map((offer) => (
            <OfferCard key={offer.id} offer={offer} onSelect={onSelectOffer} />
          ))}
        </div>
        <button
          type="button"
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/80 text-foreground opacity-100 backdrop-blur-sm transition hover:bg-background sm:opacity-0 sm:group-hover:opacity-100"
          aria-label="Scroll right"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>
    );
  },
);
OfferCarousel.displayName = 'OfferCarousel';

export { OfferCarousel, OfferCard };