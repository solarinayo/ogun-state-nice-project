'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Check, Loader2, ShieldCheck } from 'lucide-react';
import { getAuthErrorMessage } from '@/contexts/AuthContext';
import {
  getMyApplication,
  submitApplication,
  updateCompliance,
  type ComplianceDraft,
  type VendorApplication,
} from '@/services/application';

const STATUS_LABEL: Record<string, string> = {
  draft: 'In progress',
  submitted: 'Submitted — awaiting admin',
  under_review: 'Under review',
  needs_info: 'More information needed',
  approved: 'Approved',
  rejected: 'Not approved',
};

export function ListingApplicationView({
  onToast,
  onUserRefresh,
}: {
  onToast: (msg: string) => void;
  onUserRefresh?: () => Promise<void>;
}) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [app, setApp] = useState<VendorApplication | null>(null);
  const [form, setForm] = useState<ComplianceDraft>({});

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await getMyApplication();
      if (!res.vendor || !res.application?.profile) {
        setApp(null);
        return;
      }
      setApp(res.application);
      setForm({
        cac_number: res.application.profile.cac_number || res.application.profile.compliance.cac_number || '',
        tin: res.application.profile.compliance.tin || '',
        payout_account_name: res.application.profile.compliance.payout_account_name || '',
        safety_officer_name: res.application.profile.compliance.safety_officer_name || '',
        safety_officer_phone: res.application.profile.compliance.safety_officer_phone || '',
        no_stolen_equipment_ack: res.application.profile.compliance.no_stolen_equipment_ack || false,
        litigation_declared: res.application.profile.compliance.litigation_declared || false,
        litigation_details: res.application.profile.compliance.litigation_details || '',
        cluster_verification_consent: res.application.profile.compliance.cluster_verification_consent || false,
      });
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const patch = (p: Partial<ComplianceDraft>) => setForm((f) => ({ ...f, ...p }));

  const onSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await updateCompliance(form);
      setApp((prev) =>
        prev
          ? {
              ...prev,
              profile: { ...prev.profile, ...res.profile },
              checklist: res.checklist,
              progress: res.progress,
              can_submit: res.can_submit,
            }
          : prev
      );
      onToast('Application details saved');
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const onSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await updateCompliance(form);
      const res = await submitApplication();
      await load();
      await onUserRefresh?.();
      onToast(res.message || 'Application submitted');
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center text-muted-foreground">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" aria-hidden="true" />
        Loading your listing application…
      </div>
    );
  }

  if (!app?.profile) {
    return (
      <ViewHead title="List on OGUN NICE" sub="Register as an equipment owner or material supplier to start a listing application." />
    );
  }

  const { profile, checklist, progress, can_submit } = app;
  const locked = profile.application_status === 'approved' && profile.verified;

  return (
  <>
    <ViewHead
      title="Listing application"
      sub="Complete CAC verification and safety checks. Admin approves before your equipment or materials appear on the cluster."
      id="fy-h-listing"
    />
    <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,340px)]">
      <div className="space-y-4">
        <div className="rounded-[22px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <h3 className="text-[15px] font-semibold text-foreground">{profile.business_name}</h3>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {[profile.address, profile.city, profile.state].filter(Boolean).join(' · ')}
          </p>
          <p className="mt-3 inline-flex rounded-full bg-[var(--fy-soft)] px-3 py-1 text-[12px] font-semibold text-[var(--fy-text)]">
            Status: {STATUS_LABEL[profile.application_status] ?? profile.application_status}
          </p>
          {profile.admin_review_notes ? (
            <p className="mt-3 rounded-xl border border-amber-200/80 bg-[var(--fy-amber-bg)] px-3 py-2 text-[13px] text-[var(--fy-amber)]">
              Admin note: {profile.admin_review_notes}
            </p>
          ) : null}
        </div>

        <form
          className="rounded-[22px] bg-card p-5 shadow-[var(--fy-shadow)]"
          onSubmit={(e) => {
            e.preventDefault();
            onSave();
          }}
        >
          <div className="flex items-center gap-2 text-[14px] font-semibold">
            <ShieldCheck className="h-4 w-4 text-[var(--fy-mark)]" aria-hidden="true" />
            CAC &amp; verification
          </div>
          <p className="mt-1 text-[12.5px] text-muted-foreground">
            Required before listings go live. Admins may cross-check CAC records.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="CAC / RC number" id="cac" disabled={locked}>
              <input
                id="cac"
                className={inputCls}
                value={form.cac_number || ''}
                onChange={(e) => patch({ cac_number: e.target.value })}
                placeholder="RC1234567"
                disabled={locked}
              />
            </Field>
            <Field label="Tax ID / TIN (optional)" id="tin" disabled={locked}>
              <input
                id="tin"
                className={inputCls}
                value={form.tin || ''}
                onChange={(e) => patch({ tin: e.target.value })}
                disabled={locked}
              />
            </Field>
            <Field label="Payout account name" id="payout" className="sm:col-span-2" disabled={locked}>
              <input
                id="payout"
                className={inputCls}
                value={form.payout_account_name || ''}
                onChange={(e) => patch({ payout_account_name: e.target.value })}
                placeholder="As it appears on your bank account"
                disabled={locked}
              />
            </Field>
          </div>

          <hr className="my-5 border-[var(--border)]" />
          <p className="text-[14px] font-semibold">Site safety contact</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field label="Safety / compliance officer" id="officer" disabled={locked}>
              <input
                id="officer"
                className={inputCls}
                value={form.safety_officer_name || ''}
                onChange={(e) => patch({ safety_officer_name: e.target.value })}
                disabled={locked}
              />
            </Field>
            <Field label="Officer phone" id="officer_phone" disabled={locked}>
              <input
                id="officer_phone"
                className={inputCls}
                value={form.safety_officer_phone || ''}
                onChange={(e) => patch({ safety_officer_phone: e.target.value })}
                disabled={locked}
              />
            </Field>
          </div>

          <hr className="my-5 border-[var(--border)]" />
          <p className="text-[14px] font-semibold">Security declarations</p>
          <div className="mt-3 space-y-2">
            <CheckRow
              id="no_stolen"
              disabled={locked}
              checked={!!form.no_stolen_equipment_ack}
              onChange={(v) => patch({ no_stolen_equipment_ack: v })}
            >
              I confirm listed equipment and materials are legally owned or authorized for sale/hire — nothing stolen
              or encumbered without disclosure.
            </CheckRow>
            <CheckRow
              id="litigation"
              disabled={locked}
              checked={!!form.litigation_declared}
              onChange={(v) => patch({ litigation_declared: v, litigation_details: v ? form.litigation_details : '' })}
            >
              A director or owner has pending litigation related to construction equipment or materials supply.
            </CheckRow>
            {form.litigation_declared ? (
              <textarea
                className={`${inputCls} min-h-[72px] resize-y`}
                value={form.litigation_details || ''}
                onChange={(e) => patch({ litigation_details: e.target.value })}
                placeholder="Brief description for admin review"
                disabled={locked}
              />
            ) : null}
            <CheckRow
              id="consent"
              disabled={locked}
              checked={!!form.cluster_verification_consent}
              onChange={(v) => patch({ cluster_verification_consent: v })}
            >
              I consent to Ogun cluster admins verifying CAC, site safety, and business details for marketplace trust.
            </CheckRow>
          </div>

          {error ? <p className="mt-3 text-[13px] font-medium text-[var(--fy-rose)]">{error}</p> : null}

          {!locked ? (
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <button type="submit" disabled={saving} className="fy-primary fy-focus rounded-full px-5 py-2.5 text-[13px] font-semibold disabled:opacity-50">
                {saving ? 'Saving…' : 'Save progress'}
              </button>
              <button
                type="button"
                disabled={!can_submit || submitting}
                onClick={onSubmit}
                className="fy-ghost fy-focus rounded-full px-5 py-2.5 text-[13px] font-semibold disabled:opacity-45"
              >
                {submitting ? 'Submitting…' : 'Submit for admin review'}
              </button>
            </div>
          ) : (
            <p className="mt-4 text-[13px] font-medium text-[var(--fy-text)]">Your business is approved — you can publish listings from the marketplace tools.</p>
          )}
        </form>
      </div>

      <aside className="rounded-[22px] bg-card p-5 shadow-[var(--fy-shadow)]">
        <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--fy-faint)]">Progress</p>
        <p className="mt-1 text-[32px] font-semibold tracking-[-0.03em]">{progress}%</p>
        <hr className="my-5 border-[var(--border)]" />
        <ol className="space-y-3">
          {checklist.map((step) => (
            <li key={step.id} className="flex gap-3">
              <span
                className={`mt-0.5 grid h-6 w-6 flex-none place-items-center rounded-full text-[11px] ${
                  step.done ? 'bg-[var(--fy-700)] text-white' : 'bg-muted text-muted-foreground'
                }`}
              >
                {step.done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : '·'}
              </span>
              <span>
                <span className="block text-[13px] font-semibold">{step.label}</span>
                <span className="block text-[12px] text-muted-foreground">{step.hint}</span>
              </span>
            </li>
          ))}
        </ol>
      </aside>
    </div>
  </>
  );
}

function ViewHead({ title, sub, id }: { title: string; sub: string; id?: string }) {
  return (
    <header className="px-1">
      <h2 id={id} className="text-[clamp(1.25rem,2.5vw,1.75rem)] font-semibold tracking-[-0.03em]">
        {title}
      </h2>
      <p className="mt-1 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">{sub}</p>
    </header>
  );
}

const inputCls =
  'fy-focus-in w-full rounded-[14px] border border-transparent bg-muted px-3 py-2.5 text-[14px] text-foreground placeholder:text-muted-foreground';

function Field({
  label,
  id,
  children,
  className = '',
  disabled,
}: {
  label: string;
  id: string;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <label className={`block ${className} ${disabled ? 'opacity-70' : ''}`} htmlFor={id}>
      <span className="mb-1.5 block text-[12px] font-semibold text-foreground">{label}</span>
      {children}
    </label>
  );
}

function CheckRow({
  id,
  checked,
  onChange,
  children,
  disabled,
}: {
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <label htmlFor={id} className={`flex cursor-pointer gap-2.5 text-[12.5px] leading-snug ${disabled ? 'opacity-70' : ''}`}>
      <input
        id={id}
        type="checkbox"
        className="mt-0.5 accent-[var(--fy-700)]"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
      />
      <span>{children}</span>
    </label>
  );
}
