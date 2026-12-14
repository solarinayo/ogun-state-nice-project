import * as React from 'react';
import { cn } from '@/lib/utils';

export const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<'input'>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      className={cn('nice-input h-10 min-h-10 text-sm', className)}
      ref={ref}
      {...props}
    />
  )
);
Input.displayName = 'Input';