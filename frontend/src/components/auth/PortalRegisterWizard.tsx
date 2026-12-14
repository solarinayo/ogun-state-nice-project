'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AuthDivider } from '@/components/auth/AuthDivider';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { PasswordToggleInput } from '@/components/auth/PasswordToggleInput';
import { PortalAuthLayout, PortalProgress } from '@/components/auth/PortalAuthLayout';
import {
  BuyerProcurementFields,
  OwnerEquipmentFields,
  RenterSafetyFields,
  SupplierMaterialFields,
  VendorBusinessFields,
} from '@/components/auth/PortalRegisterStepFields';
import {
  formatRoles,
  PortalMarketCards,
  PortalRoleModeCards,
  rolesFromPicker,
  type MarketId,
} from '@/components/auth/PortalRoleCards';
import { getAuthErrorMessage, useAuth } from '@/contexts/AuthContext';
import {
  buildOnboardingPayload,
  buildRegisterSteps,
  emptyOnboarding,
  STEP_LABELS,
  stepCanContinue,
  type OnboardingDraft,
  type RegisterStepId,
} from '@/lib/register-onboarding';
import type { RoleName } from '@/types';
import { useLocale } from '@/contexts/LocaleContext';
import { LanguageSwitcher } from '@/components/marketplace/LanguageSwitcher';

const REGISTER_SIDE = {
  kicker: 'JOIN OGUN NICE',
  title: 'Register on the Ogun cluster.',
  support: 'Pick equipment and/or materials, then tell us if you list, rent, supply, or buy.',
};

const googleSignInEnabled = Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);

function onboardingReviewLines(roles: RoleName[], onboarding: OnboardingDraft): { label: string; value: string }[] {
  const lines: { label: string; value: string }[] = [];
  if (roles.includes('equipment_owner') || roles.includes('supplier')) {
    lines.push({ label: 'Brand', value: onboarding.vendor.business_name });
    lines.push({
      label: 'Location',
      value: [onboarding.vendor.address, onboarding.vendor.city].filter(Boolean).join(', '),
    });
  }
  if (roles.includes('equipment_owner')) {
    lines.push({
      label: 'Machines',
      value: `${onboarding.equipment_owner.machine_types.join(', ')} (${onboarding.equipment_owner.fleet_size})`,
    });
  }
  if (roles.includes('supplier')) {
    lines.push({
      label: 'Materials',
      value: onboarding.supplier.material_categories.join(', '),
    });
  }
  if (roles.includes('renter')) {
    lines.push({
      label: 'Rental project',
      value: `${onboarding.renter.organization_name} · ${onboarding.renter.site_city}`,
    });
  }
  if (roles.includes('buyer')) {
    lines.push({
      label: 'Procurement',
      value: `${onboarding.buyer.organization_name}: ${onboarding.buyer.material_needs.join(', ')}`,
    });
  }
  return lines;
}

export function PortalRegisterWizard() {
  const { t } = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams?.get('next');
  const safeNext =
    nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//') ? nextPath : '/dashboard';
  const { register, loginWithGoogle } = useAuth();
  const [markets, setMarkets] = useState<MarketId[]>(['equipment']);
  const [equipmentModes, setEquipmentModes] = useState<Extract<RoleName, 'equipment_owner' | 'renter'>[]>([
    'equipment_owner',
  ]);
  const [materialModes, setMaterialModes] = useState<Extract<RoleName, 'supplier' | 'buyer'>[]>([]);
  const roles = useMemo(
    () => rolesFromPicker(markets, equipmentModes, materialModes),
    [markets, equipmentModes, materialModes]
  );
  const steps = useMemo(() => buildRegisterSteps(roles), [roles]);
  const [step, setStep] = useState<RegisterStepId>('markets');

  useEffect(() => {
    if (!markets.includes('equipment')) setEquipmentModes([]);
    if (!markets.includes('materials')) setMaterialModes([]);
  }, [markets]);

  useEffect(() => {
    if (!steps.includes(step)) setStep(steps[Math.max(0, steps.length - 1)] ?? 'markets');
  }, [steps, step]);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [onboarding, setOnboarding] = useState<OnboardingDraft>(() => emptyOnboarding());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stepIndex = Math.max(1, steps.indexOf(step) + 1);
  const firstName = useMemo(() => fullName.trim().split(/\s+/)[0] || 'there', [fullName]);

  const goBack = () => {
    const i = steps.indexOf(step);
    if (i > 0) setStep(steps[i - 1]);
  };

  const goNext = () => {
    const i = steps.indexOf(step);
    if (i < steps.length - 1) setStep(steps[i + 1]);
  };

  const onSubmit = async () => {
    setError(null);
    if (roles.length === 0) {
      setError('Choose equipment and/or materials and a role for each.');
      setStep('role_modes');
      return;
    }
    setSubmitting(true);
    try {
      await register(
        {
          email: email.trim(),
          password,
          full_name: fullName.trim(),
          phone: phone.trim(),
          roles,
          onboarding: buildOnboardingPayload(roles, onboarding),
        },
        { redirectTo: safeNext },
      );
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const canContinue = stepCanContinue(
    step,
    roles,
    phone,
    fullName,
    onboarding,
    email,
    password,
    markets,
    equipmentModes,
    materialModes
  );

  const setVendor = (patch: Partial<OnboardingDraft['vendor']>) =>
    setOnboarding((d) => ({ ...d, vendor: { ...d.vendor, ...patch } }));

  return (
    <PortalAuthLayout side={REGISTER_SIDE}>
      <LanguageSwitcher className="mb-4" />
      <PortalProgress label={STEP_LABELS[step]} index={stepIndex} total={steps.length} />

      {step === 'markets' ? (
        <>
          <h2 className="portal-step-title">Equipment or materials?</h2>
          <p className="portal-step-sub">Start with the marketplace you need. You can pick both.</p>
          {googleSignInEnabled ? (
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
              <AuthDivider label="Or register with email for vendor accounts and full onboarding." />
            </>
          ) : null}
          <PortalMarketCards value={markets} onChange={setMarkets} />
          <button type="button" className="portal-btn-primary" disabled={!canContinue} onClick={goNext}>
            Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </>
      ) : null}

      {step === 'role_modes' ? (
        <>
          <button type="button" className="portal-back" onClick={() => setStep('markets')}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          <h2 className="portal-step-title">Your role</h2>
          <p className="portal-step-sub">Choose how you will use each market you selected.</p>
          <PortalRoleModeCards
            markets={markets}
            equipmentRoles={equipmentModes}
            materialRoles={materialModes}
            onEquipmentRoles={setEquipmentModes}
            onMaterialRoles={setMaterialModes}
          />
          <button type="button" className="portal-btn-primary" disabled={!canContinue} onClick={goNext}>
            Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </>
      ) : null}

      {step === 'contact' ? (
        <>
          <button type="button" className="portal-back" onClick={goBack}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          <h2 className="portal-step-title">Contact</h2>
          <p className="portal-step-sub">Name and phone for bookings and safety contact.</p>
          <div className="portal-field">
            <label htmlFor="full_name">Full name</label>
            <input
              id="full_name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
              placeholder="Adaeze Okonkwo"
              minLength={2}
              required
            />
          </div>
          <div className="portal-field">
            <label htmlFor="phone">Mobile phone</label>
            <input
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
              placeholder="+234 803 …"
              required
            />
            <p className="portal-field-hint">Required for confirmations and site safety.</p>
          </div>
          <button type="button" className="portal-btn-primary" disabled={!canContinue} onClick={goNext}>
            Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </>
      ) : null}

      {step === 'business' ? (
        <>
          <button type="button" className="portal-back" onClick={goBack}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          <VendorBusinessFields
            value={onboarding.vendor}
            onChange={setVendor}
            headline="Your business on the cluster"
          />
          <button type="button" className="portal-btn-primary" disabled={!canContinue} onClick={goNext}>
            Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </>
      ) : null}

      {step === 'owner' ? (
        <>
          <button type="button" className="portal-back" onClick={goBack}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          <OwnerEquipmentFields onboarding={onboarding} setOnboarding={setOnboarding} />
          <button type="button" className="portal-btn-primary" disabled={!canContinue} onClick={goNext}>
            Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </>
      ) : null}

      {step === 'supplier' ? (
        <>
          <button type="button" className="portal-back" onClick={goBack}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          <SupplierMaterialFields onboarding={onboarding} setOnboarding={setOnboarding} />
          <button type="button" className="portal-btn-primary" disabled={!canContinue} onClick={goNext}>
            Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </>
      ) : null}

      {step === 'renter' ? (
        <>
          <button type="button" className="portal-back" onClick={goBack}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          <RenterSafetyFields onboarding={onboarding} setOnboarding={setOnboarding} />
          <button type="button" className="portal-btn-primary" disabled={!canContinue} onClick={goNext}>
            Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </>
      ) : null}

      {step === 'buyer' ? (
        <>
          <button type="button" className="portal-back" onClick={goBack}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          <BuyerProcurementFields onboarding={onboarding} setOnboarding={setOnboarding} />
          <button type="button" className="portal-btn-primary" disabled={!canContinue} onClick={goNext}>
            Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </>
      ) : null}

      {step === 'account' ? (
        <>
          <button type="button" className="portal-back" onClick={goBack}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          <p className="portal-step-sub" style={{ fontWeight: 600, color: 'var(--portal-accent)' }}>
            Hi {firstName}
          </p>
          <h2 className="portal-step-title">Sign-in details</h2>
          <p className="portal-step-sub">Use an inbox you check often. Password must be at least 8 characters.</p>
          <div className="portal-field">
            <label htmlFor="email">{t('auth.email')}</label>
            <input
              id="email"
              type="text"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('auth.emailPlaceholder')}
              required
            />
          </div>
          <div className="portal-field">
            <label htmlFor="password">{t('auth.password')}</label>
            <PasswordToggleInput
              id="password"
              name="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              minLength={8}
              required
              showLabel={t('auth.showPassword')}
              hideLabel={t('auth.hidePassword')}
            />
          </div>
          <button type="button" className="portal-btn-primary" disabled={!canContinue} onClick={goNext}>
            Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </>
      ) : null}

      {step === 'review' ? (
        <>
          <button type="button" className="portal-back" onClick={goBack}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          <h2 className="portal-step-title">Review</h2>
          <p className="portal-step-sub">Account stays pending until admin approves. Listings unlock after approval.</p>
          <ul className="portal-review-list">
            <li>
              <div>
                <dt>Roles</dt>
                <dd>{formatRoles(roles)}</dd>
              </div>
              <button type="button" className="portal-review-edit" onClick={() => setStep('role_modes')}>
                Edit
              </button>
            </li>
            <li>
              <div>
                <dt>Contact</dt>
                <dd>
                  {fullName}
                  <br />
                  {phone}
                </dd>
              </div>
              <button type="button" className="portal-review-edit" onClick={() => setStep('contact')}>
                Edit
              </button>
            </li>
            {onboardingReviewLines(roles, onboarding).map((line) => (
              <li key={line.label}>
                <div>
                  <dt>{line.label}</dt>
                  <dd>{line.value}</dd>
                </div>
              </li>
            ))}
            <li>
              <div>
                <dt>{t('auth.email')}</dt>
                <dd>{email}</dd>
              </div>
              <button type="button" className="portal-review-edit" onClick={() => setStep('account')}>
                Edit
              </button>
            </li>
          </ul>
          {error ? (
            <p className="portal-error" role="alert">
              {error}
            </p>
          ) : null}
          <button type="button" className="portal-btn-primary" disabled={submitting} onClick={onSubmit}>
            <Check className="h-4 w-4" aria-hidden="true" />
            {submitting ? 'Creating account…' : 'Submit for admin review'}
          </button>
        </>
      ) : null}

      <p className="portal-footer-link">
        Already registered?{' '}
        <Link href={nextPath ? `/login/customer?next=${encodeURIComponent(safeNext)}` : '/login/customer'}>
          Sign in
        </Link>
      </p>
    </PortalAuthLayout>
  );
}