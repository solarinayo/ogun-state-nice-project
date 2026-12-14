'use client';

type Props = {
  label: string;
  className?: string;
};

/** Centered label with horizontal rules — social vs email sections */
export function AuthDivider({ label, className }: Props) {
  return (
    <div className={className ?? 'portal-auth-divider'} role="separator">
      <span>{label}</span>
    </div>
  );
}