'use client';

import { Check } from 'lucide-react';
import { useEffect, useRef } from 'react';

export function PortalSuccessModal({
  open,
  title,
  message,
  actionLabel = 'Continue to dashboard',
  onAction,
}: {
  open: boolean;
  title: string;
  message: string;
  actionLabel?: string;
  onAction: () => void;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    btnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onAction();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onAction]);

  if (!open) return null;

  return (
    <div className="portal-modal-root" role="presentation">
      <button type="button" className="portal-modal-backdrop" aria-label="Close" onClick={onAction} />
      <div className="portal-modal" role="dialog" aria-modal="true" aria-labelledby="portal-success-title">
        <span className="portal-modal-icon" aria-hidden="true">
          <Check className="h-7 w-7" strokeWidth={2.5} />
        </span>
        <h3 id="portal-success-title" className="portal-modal-title">
          {title}
        </h3>
        <p className="portal-modal-message">{message}</p>
        <button ref={btnRef} type="button" className="portal-btn-primary" style={{ marginTop: 20 }} onClick={onAction}>
          {actionLabel}
        </button>
      </div>
    </div>
  );
}