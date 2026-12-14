'use client';

import { AlertCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLocale } from '@/contexts/LocaleContext';

const BRAND = {
  green: '#0AA516',
  greenHover: '#087F11',
  forest: '#15492D',
  warm: '#F8BB86',
  ink: '#0f172a',
  muted: '#5c6b7a',
  border: '#e2e8f0',
  card: '#ffffff',
  scrim: 'rgba(15, 23, 42, 0.52)',
} as const;

/** Validation and blocking messages → modal; everything else stays a toast. */
export function isDashboardAlert(msg: string): boolean {
  const m = msg.trim();
  if (!m || /payment window closed/i.test(m)) return false;
  return (
    /^(enter |please enter|invalid|maximum |on-site )/i.test(m) ||
    /\brequired\b/i.test(m) ||
    /^enter an /i.test(m) ||
    /^accept /i.test(m)
  );
}

function hintForMessage(message: string): string | null {
  const m = message.toLowerCase();
  if (m.includes('phone')) {
    return 'Use a Nigerian number with at least 10 digits, e.g. 08087775678.';
  }
  if (m.includes('email')) {
    return 'We need this for Paystack receipts and booking updates.';
  }
  if (m.includes('address') || m.includes('site')) {
    return 'Include landmarks so drivers can find the site.';
  }
  if (m.includes('escrow') || m.includes('terms')) {
    return 'Escrow holds your payment until hire or delivery is confirmed.';
  }
  return null;
}

export function DashboardAlertDialog({
  open,
  message,
  onClose,
}: {
  open: boolean;
  message: string;
  onClose: () => void;
}) {
  const { t } = useLocale();
  const titleId = useId();
  const descId = useId();
  const okRef = useRef<HTMLButtonElement>(null);
  const hint = hintForMessage(message);

  useEffect(() => {
    if (!open) return;
    okRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[220] grid place-items-center p-4 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          role="presentation"
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close"
            className="absolute inset-0 cursor-default backdrop-blur-[3px]"
            style={{ background: BRAND.scrim }}
            onClick={onClose}
          />
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descId}
            initial={{ opacity: 0, y: 22, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98, transition: { duration: 0.16 } }}
            transition={{ type: 'spring', bounce: 0.2, duration: 0.44 }}
            className="relative z-[1] w-full max-w-[min(100%,400px)] overflow-hidden rounded-[22px] shadow-[0_28px_70px_-20px_rgba(21,73,45,0.45)]"
            style={{ background: BRAND.card, border: `1px solid ${BRAND.border}` }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="px-6 pb-5 pt-7 text-center"
              style={{
                background: `linear-gradient(165deg, ${BRAND.forest} 0%, #0d6b18 55%, ${BRAND.green} 100%)`,
              }}
            >
              <span
                className="mx-auto mb-4 inline-flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-2xl bg-white/95 text-[#b45309] shadow-[0_8px_24px_-8px_rgba(0,0,0,0.35)] ring-2 ring-white/40"
                aria-hidden="true"
              >
                <AlertCircle className="h-7 w-7" strokeWidth={2.25} />
              </span>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/75">OGUN NICE</p>
              <h2 id={titleId} className="mt-1 text-[21px] font-semibold tracking-[-0.03em] text-white">
                {t('alert.checkDetails')}
              </h2>
            </div>

            <div className="px-6 py-5">
              <p id={descId} className="text-center text-[16px] font-medium leading-snug" style={{ color: BRAND.ink }}>
                {message}
              </p>
              {hint ? (
                <p className="mt-3 text-center text-[13px] leading-relaxed" style={{ color: BRAND.muted }}>
                  {hint}
                </p>
              ) : null}
              <button
                ref={okRef}
                type="button"
                onClick={onClose}
                className="mt-6 w-full min-h-12 rounded-full bg-[#0AA516] text-[15px] font-semibold text-white shadow-[0_12px_28px_-12px_rgba(10,165,22,0.7)] transition hover:bg-[#087F11] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0AA516]"
              >
                {t('alert.gotIt')}
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}