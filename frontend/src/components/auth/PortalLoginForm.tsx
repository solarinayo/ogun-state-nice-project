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
import { AuthDivider } from '@/components/auth/AuthDivider';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { PasswordToggleInput } from '@/components/auth/PasswordToggleInput';

const DEFAULT_SIDE = {
  kicker: 'OGUN CLUSTER',
  title: 'One login. Two marketplaces.',
  support:
    'Hire verified industrial equipment and source raw materials from Ogun cluster businesses — manufacturing and materials on one account.',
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
const googleSignInEnabled = Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);

function PortalLoginScreenInner({
  persona,
  showHub = false,
}: {
  persona?: LoginPersonaConfig;
  showHub?: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams?.get('next');
  const safeNext =
    nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//') ? nextPath : '/dashboard';
  const { login, loginWithGoogle } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isDemoPersona = persona?.id === 'customer' || persona?.id === 'vendor';
  const [email, setEmail] = useState(() =>
    persona && persona.id !== 'admin' ? persona.defaultEmail : '',
  );
  const [password, setPassword] = useState(() =>
    isDemoPersona && persona ? persona.defaultDemoPassword : '',
  );

  const { t } = useLocale();
  const side = persona ? PERSONA_SIDE[persona.id] ?? DEFAULT_SIDE : DEFAULT_SIDE;

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const emailValue = email.trim();
    const passwordValue = password;
    if (!emailValue) {
      setError(t('validation.email'));
      return;
    }
    if (!passwordValue) {
      setError(t('auth.enterPassword'));
      return;
    }
    setSubmitting(true);
    try {
      await login(emailValue, passwordValue, { redirect: false });
      router.replace(safeNext);
    } catch (err) {
      const message = getAuthErrorMessage(err);
      setError(
        err instanceof DOMException && err.name === 'TimeoutError'
          ? 'The server took too long to respond. Check your connection or try again in a moment.'
          : message,
      );
    } finally {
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

      <h2 className="portal-step-title">{persona?.title ?? t('auth.welcomeBack')}</h2>
      <p className="portal-step-sub">{persona?.subtitle ?? t('auth.signInSubtitle')}</p>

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
        </div>
      ) : null}

      {googleSignInEnabled && (persona?.id === 'customer' || showHub) ? (
        <>
          <GoogleSignInButton
            className={showHub ? 'portal-social-wrap portal-social-wrap--after-hub' : 'portal-social-wrap'}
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
          <AuthDivider label={t('auth.orEmail')} />
        </>
      ) : null}

      <form onSubmit={onSubmit} noValidate>
        {error ? (
          <p className="portal-error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="portal-field">
          <label htmlFor="email">{t('auth.email')}</label>
          <input
            id="email"
            name="email"
            type="text"
            inputMode="email"
            autoComplete="username email"
            required
            placeholder={t('auth.emailPlaceholder')}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="portal-field">
          <label htmlFor="password">{t('auth.password')}</label>
          <PasswordToggleInput
            id="password"
            name="password"
            autoComplete="current-password"
            required
            placeholder={t('auth.passwordPlaceholder')}
            showLabel={t('auth.showPassword')}
            hideLabel={t('auth.hidePassword')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {isDemoPersona && persona ? (
          <p className="portal-field-hint" style={{ color: '#059669', fontWeight: 500 }}>
            {t('auth.demoFilled')}: {persona.defaultEmail} ·{' '}
            <button
              type="button"
              className="portal-link-btn"
              onClick={() => {
                setEmail(persona.defaultEmail);
                setPassword(persona.defaultDemoPassword);
              }}
            >
              {t('auth.refillDemo')}
            </button>
          </p>
        ) : showDemoHints && persona && persona.id !== 'admin' ? (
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