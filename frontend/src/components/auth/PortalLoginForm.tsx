'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, LogIn } from 'lucide-react';
import { Suspense, useState } from 'react';
import { PortalAuthLayout } from '@/components/auth/PortalAuthLayout';
import { getAuthErrorMessage, useAuth } from '@/contexts/AuthContext';
import type { LoginPersonaConfig } from '@/lib/login-personas';
import { useLocale } from '@/contexts/LocaleContext';
import { LanguageSwitcher } from '@/components/marketplace/LanguageSwitcher';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';

const DEFAULT_SIDE = {
  kicker: 'OGUN CLUSTER',
  title: 'One login. Two marketplaces.',
  support:
    'Rent verified construction equipment and source raw materials from businesses in the Ogun cluster — equipment rental and materials on a single account.',
};

const PERSONA_SIDE: Record<string, { kicker: string; title: string; support: string }> = {
  admin: {
    kicker: 'OPERATIONS',
    title: 'Cluster administration.',
    support: 'Approve businesses, verify listings and monitor marketplace activity across equipment and materials.',
  },
  customer: {
    kicker: 'CUSTOMER ACCESS',
    title: 'Rent and buy with confidence.',
    support: 'Book equipment, request material quotes and track enquiries from your dashboard.',
  },
  vendor: {
    kicker: 'VENDOR ACCESS',
    title: 'List once. Serve the cluster.',
    support: 'Publish equipment or material listings, respond to bookings and quotations.',
  },
};

const showDemoHints = process.env.NODE_ENV === 'development';

function PortalLoginScreenInner({
  persona,
  showHub = false,
}: {
  persona?: LoginPersonaConfig;
  showHub?: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next');
  const safeNext =
    nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//') ? nextPath : '/dashboard';
  const { login, loginWithGoogle } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { t } = useLocale();
  const side = persona ? PERSONA_SIDE[persona.id] ?? DEFAULT_SIDE : DEFAULT_SIDE;

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get('email') || '').trim();
    const password = String(fd.get('password') || '');
    if (!password) {
      setError('Enter your password.');
      return;
    }
    setSubmitting(true);
    try {
      await login(email, password, { redirect: false });
      router.replace(safeNext);
    } catch (err) {
      setError(getAuthErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <PortalAuthLayout side={side}>
      <LanguageSwitcher className="mb-4" />
      {persona ? (
        <Link href="/login" className="portal-back">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('auth.allOptions')}
        </Link>
      ) : null}

      <h2 className="portal-step-title">{persona?.title ?? 'Welcome back'}</h2>
      <p className="portal-step-sub">
        {persona?.subtitle ?? 'Sign in with the email you used to register your business.'}
      </p>

      {showHub ? (
        <div className="portal-hub-grid">
          <Link href="/login/customer" className="portal-hub-link">
            <strong>{t('auth.customer')}</strong>
            <span>{t('auth.rentBuy')}</span>
          </Link>
          <Link href="/login/vendor" className="portal-hub-link">
            <strong>{t('auth.vendor')}</strong>
            <span>{t('auth.listServe')}</span>
          </Link>
          <Link href="/login/admin" className="portal-hub-link">
            <strong>{t('auth.admin')}</strong>
            <span>{t('auth.approvals')}</span>
          </Link>
        </div>
      ) : null}

      {showHub ? (
        <p className="portal-field-hint" style={{ marginTop: 20, textAlign: 'center' }}>
          {t('auth.orEmail')}
        </p>
      ) : null}

      {persona?.id === 'customer' || showHub ? (
        <>
          <GoogleSignInButton
            disabled={submitting}
            onCredential={async (idToken) => {
              setError(null);
              setSubmitting(true);
              try {
                await loginWithGoogle(idToken, { redirect: false, roles: ['renter', 'buyer'] });
                router.replace(safeNext);
              } catch (err) {
                setError(getAuthErrorMessage(err));
                setSubmitting(false);
              }
            }}
          />
          <p className="portal-field-hint" style={{ margin: '14px 0', textAlign: 'center' }}>
            {t('auth.orEmail')}
          </p>
        </>
      ) : null}

      <form onSubmit={onSubmit} noValidate>
        {error ? (
          <p className="portal-error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="portal-field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="text"
            inputMode="email"
            autoComplete="email"
            required
            placeholder="you@business.com"
            defaultValue={persona?.defaultEmail}
          />
        </div>
        <div className="portal-field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="Enter your password"
            defaultValue={showDemoHints && persona ? persona.defaultDemoPassword : undefined}
          />
        </div>
        {showDemoHints && persona ? (
          <p className="portal-field-hint" style={{ color: '#059669', fontWeight: 500 }}>
            Demo: {persona.defaultEmail} / {persona.defaultDemoPassword}
          </p>
        ) : null}
        <button type="submit" className="portal-btn-primary" disabled={submitting}>
          <LogIn className="h-4 w-4" aria-hidden="true" />
          {submitting ? t('auth.signingIn') : t('auth.signIn')}
        </button>
      </form>

      <p className="portal-footer-link">
        {t('auth.noAccount')}{' '}
        <Link
          href={
            nextPath
              ? `/register?next=${encodeURIComponent(safeNext)}`
              : '/register'
          }
        >
          {t('auth.register')}
        </Link>
      </p>
    </PortalAuthLayout>
  );
}

export function PortalLoginScreen(props: { persona?: LoginPersonaConfig; showHub?: boolean }) {
  return (
    <Suspense fallback={null}>
      <PortalLoginScreenInner {...props} />
    </Suspense>
  );
}