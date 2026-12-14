import { cn } from '@/lib/utils';

export const niceFieldClass = 'nice-field';
export const niceLabelClass = 'nice-label';
export const niceHintClass = 'nice-hint';
export const niceErrorClass = 'nice-error';

export function niceInputClass(options?: {
  error?: boolean;
  readOnly?: boolean;
  multiline?: boolean;
  pill?: boolean;
  className?: string;
}) {
  return cn(
    'nice-input',
    options?.error && 'nice-input--error',
    options?.readOnly && 'nice-input--readonly',
    options?.multiline && 'nice-input--multiline',
    options?.pill && 'nice-input--pill',
    options?.className
  );
}