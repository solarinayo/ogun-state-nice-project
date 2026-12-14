'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useState, type InputHTMLAttributes } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type PasswordToggleInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  variant?: 'portal' | 'tailwind';
  showLabel?: string;
  hideLabel?: string;
};

export function PasswordToggleInput({
  variant = 'portal',
  showLabel = 'Show password',
  hideLabel = 'Hide password',
  className,
  id,
  ...props
}: PasswordToggleInputProps) {
  const [visible, setVisible] = useState(false);
  const label = visible ? hideLabel : showLabel;

  const toggle = (
    <button
      type="button"
      className={cn(
        variant === 'portal'
          ? 'portal-password-toggle'
          : 'absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 hover:text-slate-800',
      )}
      onClick={() => setVisible((v) => !v)}
      aria-label={label}
      aria-pressed={visible}
      aria-controls={id}
    >
      {visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
    </button>
  );

  if (variant === 'tailwind') {
    return (
      <div className="relative">
        <Input
          id={id}
          type={visible ? 'text' : 'password'}
          className={cn('pr-10', className)}
          {...props}
        />
        {toggle}
      </div>
    );
  }

  return (
    <div className="portal-password-wrap">
      <input id={id} type={visible ? 'text' : 'password'} className={className} {...props} />
      {toggle}
    </div>
  );
}