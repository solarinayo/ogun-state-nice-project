'use client';

import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PasswordToggleInput } from '@/components/auth/PasswordToggleInput';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

const proof = [
  { initials: 'AO', src: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=80&h=80&fit=crop' },
  { initials: 'BK', src: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=80&h=80&fit=crop' },
  { initials: 'CM', src: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop' },
];

type AuthCardProps = {
  mode: 'login' | 'register';
  submitting?: boolean;
  error?: string | null;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  children?: React.ReactNode;
  loginTitle?: string;
  loginSubtitle?: string;
  panelTitle?: string;
  registerHref?: string;
};

export function AuthCard({
  mode,
  submitting,
  error,
  onSubmit,
  children,
  loginTitle,
  loginSubtitle,
  panelTitle,
  registerHref = '/register',
}: AuthCardProps) {
  const isLogin = mode === 'login';

  return (
    <Card className="grid w-full gap-0 overflow-hidden p-0 md:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-b from-brand-700 to-brand-900 p-10 text-white md:flex">
        <div className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-white/10 blur-3xl" />
        <div className="relative flex items-center gap-2.5">
          <NiceLogoMark />
          <span className="text-sm font-semibold tracking-tight">OGUN NICE</span>
        </div>
        <h2 className="relative mt-auto max-w-[20ch] text-balance text-[26px] font-semibold leading-[1.15] tracking-tight">
          {panelTitle ?? 'Equipment rental and raw materials, one Ogun cluster login.'}
        </h2>
        <AuthSocialProof />
      </div>

      <form className="flex flex-col justify-center gap-5 p-8" onSubmit={onSubmit} noValidate>
        <AuthHeading
          isLogin={isLogin}
          title={isLogin ? loginTitle : undefined}
          subtitle={isLogin ? loginSubtitle : undefined}
        />
        {error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
            {error}
          </p>
        ) : null}
        {children}
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Please wait…' : isLogin ? 'Sign in' : 'Create account'}
        </Button>
        <p className="text-center text-xs text-slate-500">
          {isLogin ? (
            <>
              No account?{' '}
              <Link href={registerHref} className="font-medium text-slate-900 hover:underline">
                Register your business
              </Link>
            </>
          ) : (
            <>
              Already registered?{' '}
              <Link href="/login" className="font-medium text-slate-900 hover:underline">
                Sign in
              </Link>
            </>
          )}
        </p>
      </form>
    </Card>
  );
}

function NiceLogoMark() {
  return (
    <div className="flex size-8 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/25">
      <span className="grid size-3 rotate-45 rounded-[3px] bg-white" />
    </div>
  );
}

function AuthSocialProof() {
  return (
    <div className="relative mt-8 flex items-center gap-3">
      <div className="flex -space-x-2.5">
        {proof.map((p) => (
          <Avatar key={p.initials} className="size-7 ring-2 ring-brand-700/60">
            <AvatarImage src={p.src} alt="" className="object-cover" />
            <AvatarFallback className="bg-white text-[10px] font-medium text-brand-800">{p.initials}</AvatarFallback>
          </Avatar>
        ))}
      </div>
      <span className="text-xs text-white/85">Verified owners &amp; suppliers in Ogun State</span>
    </div>
  );
}

function AuthHeading({
  isLogin,
  title,
  subtitle,
}: {
  isLogin: boolean;
  title?: string;
  subtitle?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-lg font-semibold text-slate-900">
        {isLogin ? (title ?? 'Welcome back') : 'Join OGUN NICE'}
      </span>
      <span className="text-xs text-slate-500">
        {isLogin
          ? (subtitle ?? 'Sign in to manage equipment, materials and bookings.')
          : 'One account for equipment rental and raw materials.'}
      </span>
    </div>
  );
}

export function AuthFields({
  showRoles,
  className,
  defaultEmail,
  defaultPassword,
  isLogin = !showRoles,
}: {
  showRoles?: boolean;
  className?: string;
  defaultEmail?: string;
  /** Dev/demo only — pre-fills password on persona login pages */
  defaultPassword?: string;
  isLogin?: boolean;
}) {
  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {!showRoles ? null : (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="full_name" className="text-xs">
            Business contact name
          </Label>
          <Input id="full_name" name="full_name" required autoComplete="name" placeholder="Ada Ogunlesi" />
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email" className="text-xs">
          Email
        </Label>
        <Input
          id="email"
          name="email"
          type={isLogin ? 'text' : 'email'}
          inputMode="email"
          required
          autoComplete="email"
          placeholder="you@business.com"
          defaultValue={defaultEmail}
        />
      </div>
      {showRoles ? (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="phone" className="text-xs">
            Phone (optional)
          </Label>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="+234 …" />
        </div>
      ) : null}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="password" className="text-xs">
            Password
          </Label>
          {showRoles ? null : (
            <span className="text-[11px] text-slate-400">Min. 8 characters</span>
          )}
        </div>
        <PasswordToggleInput
          variant="tailwind"
          id="password"
          name="password"
          required
          minLength={isLogin ? undefined : 8}
          autoComplete={showRoles ? 'new-password' : 'current-password'}
          placeholder={isLogin ? 'Enter your password' : 'At least 8 characters'}
          defaultValue={defaultPassword}
        />
      </div>
    </div>
  );
}