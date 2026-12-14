import type { ReactNode } from 'react';
import { niceErrorClass, niceFieldClass, niceHintClass, niceLabelClass } from '@/lib/nice-form';

export function NiceField({
  label,
  hint,
  error,
  htmlFor,
  className = '',
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  htmlFor?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`${niceFieldClass} ${className}`.trim()} htmlFor={htmlFor}>
      <span className={niceLabelClass}>{label}</span>
      {children}
      {error ? <em className={niceErrorClass}>{error}</em> : null}
      {!error && hint ? <span className={niceHintClass}>{hint}</span> : null}
    </label>
  );
}