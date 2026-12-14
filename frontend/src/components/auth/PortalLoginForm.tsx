'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, LogIn } from 'lucide-react';
import { useState } from 'react';
import { PortalAuthLayout } from '@/components/auth/PortalAuthLayout';
import { PortalSuccessModal } from '@/components/auth/PortalSuccessModal';
import { getAuthErrorMessage, useAuth } from '@/contexts/AuthContext';
import type { User } from '@/types';
import type { LoginPersonaConfig } from '@/lib/login-personas';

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

export function PortalLoginScreen({
  persona,
  showHub = false,
}: {
  persona?: LoginPersonaConfig;
  showHub?: boolean;
}) {
  const router = useRouter();
  const { login } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [signedInUser, setSignedInUser] = useState<User | null>(null);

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
      const user = await login(email, password, { redirect: false });
      setSignedInUser(user);
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const firstName = signedInUser?.full_name?.trim().split(/\s+/)[0] ?? 'there';

  return (
    <PortalAuthLayout side={side}>
      <PortalSuccessModal
        open={signedInUser !== null}
        title="You’re signed in"
        message={
          signedInUser?.status === 'pending'
            ? `Welcome back, ${firstName}. Your account is pending approval — you can still open your dashboard.`
            : `Welcome back, ${firstName}. Your OGUN NICE dashboard is ready.`
        }
        onAction={() => {
          setSignedInUser(null);
          router.push('/dashboard');
        }}
      />
      {persona ? (
        <Link href="/login" className="portal-back">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All sign-in options
        </Link>
      ) : null}

      <h2 className="portal-step-title">{persona?.title ?? 'Welcome back'}</h2>
      <p className="portal-step-sub">
        {persona?.subtitle ?? 'Sign in with the email you used to register your business.'}
      </p>

      {showHub ? (
        <div className="portal-hub-grid">
          <Link href="/login/customer" className="portal-hub-link">
            <strong>Customer</strong>
            <span>Rent equipment · buy materials</span>
          </Link>
          <Link href="/login/vendor" className="portal-hub-link">
            <strong>Vendor</strong>
            <span>Equipment owner · material supplier</span>
          </Link>
          <Link href="/login/admin" className="portal-hub-link">
            <strong>Admin</strong>
            <span>Approvals and cluster operations</span>
          </Link>
        </div>
      ) : null}

      {showHub ? (
        <p className="portal-field-hint" style={{ marginTop: 20, textAlign: 'center' }}>
          Or sign in with your email
        </p>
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
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="portal-footer-link">
        No account? <Link href="/register">Register your business</Link>
      </p>
    </PortalAuthLayout>
  );
}