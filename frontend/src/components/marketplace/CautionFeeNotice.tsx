'use client';

import { useLocale } from '@/contexts/LocaleContext';
import { formatNgn } from '@/lib/paystack-escrow';

/** Full-width, bold caution copy — tuned for mobile (wraps, readable size). */
export function CautionFeeNotice({
  amountNgn,
  className = '',
}: {
  amountNgn: number;
  className?: string;
}) {
  const { t } = useLocale();

  if (!amountNgn || amountNgn <= 0) return null;

  return (
    <p
      role="note"
      className={`w-full max-w-full rounded-2xl border border-[#F8BB86]/70 bg-[#fff8f3] px-4 py-3.5 text-center text-[14px] font-bold leading-snug tracking-[-0.01em] text-[#15492D] [text-wrap:pretty] sm:py-4 sm:text-[15px] ${className}`}
    >
      {t('caution.refundable', { amount: formatNgn(amountNgn) })}
    </p>
  );
}