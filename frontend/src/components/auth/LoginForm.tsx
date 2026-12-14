'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AuthCard, AuthFields } from '@/components/auth/AuthCard';
import { getAuthErrorMessage, useAuth } from '@/contexts/AuthContext';
import type { LoginPersonaConfig } from '@/lib/login-personas';
import { cn } from '@/lib/utils';

const showDemoHints = process.env.NODE_ENV === 'development';

export function LoginForm({
  persona,
  className,
}: {
  persona?: LoginPersonaConfig;
  className?: string;
}) {
  const { login } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get('email') || '').trim();
    const password = String(fd.get('password') || '');
    if (!password) {
      setError('Enter your password (demo: see the hint below the form).');
      return;
    }
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={cn('w-full max-w-3xl', className)}>
      <AuthCard
        mode="login"
        submitting={submitting}
        error={error}
        onSubmit={onSubmit}
        loginTitle={persona?.title}
        loginSubtitle={persona?.subtitle}
        panelTitle={persona?.panelTitle}
        registerHref={persona?.registerPath}
      >
        <AuthFields
          isLogin
          defaultEmail={persona?.id === 'admin' ? undefined : persona?.defaultEmail}
          defaultPassword={
            showDemoHints && persona && persona.id !== 'admin' ? persona.defaultDemoPassword : undefined
          }
        />
        {showDemoHints && persona && persona.id !== 'admin' ? (
          <p className="rounded-lg border border-brand-100 bg-brand-50 px-3 py-2 text-xs leading-relaxed text-brand-900">
            <strong className="font-semibold">Demo:</strong> {persona.defaultEmail} /{' '}
            {persona.defaultDemoPassword}
            <span className="mt-1 block text-brand-800/80">
              Run <code className="rounded bg-white/80 px-1">npm run db:seed-demo</code> if this account
              does not exist yet.
            </span>
          </p>
        ) : null}
      </AuthCard>
      {persona ? (
        <p className="mt-4 text-center text-xs text-slate-500">
          <Link href="/login" className="font-medium text-brand-700 hover:underline">
            Other sign-in options
          </Link>
        </p>
      ) : null}
    </div>
  );
}

export function LoginPortalGrid() {
  return (
    <div className="grid w-full max-w-3xl gap-3 sm:grid-cols-2">
      {(
        [
          { href: '/login/customer', label: 'Customer', desc: 'Rent & buy' },
          { href: '/login/vendor', label: 'Vendor', desc: 'List & fulfil' },
        ] as const
      ).map((p) => (
        <Link
          key={p.href}
          href={p.href}
          className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm transition hover:border-brand-500 hover:bg-brand-50"
        >
          <span className="block text-sm font-semibold text-slate-900">{p.label}</span>
          <span className="mt-1 block text-xs text-slate-500">{p.desc}</span>
        </Link>
      ))}
    </div>
  );
}