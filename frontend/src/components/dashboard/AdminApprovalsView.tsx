'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { getAuthErrorMessage } from '@/contexts/AuthContext';
import { niceFieldClass, niceInputClass, niceLabelClass } from '@/lib/nice-form';
import {
  listAdminApplications,
  reviewApplication,
  type AdminApplicationRow,
} from '@/services/application';

const STATUS_LABEL: Record<string, string> = {
  submitted: 'Submitted',
  under_review: 'In review',
  needs_info: 'Needs info',
  draft: 'Draft',
  approved: 'Approved',
  rejected: 'Rejected',
};

export function AdminApprovalsView({ onToast }: { onToast: (msg: string) => void }) {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<AdminApplicationRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<AdminApplicationRow | null>(null);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await listAdminApplications();
      setRows(res.applications);
      setSelected((cur) => {
        if (!cur) return res.applications[0] ?? null;
        return res.applications.find((a) => a.user_id === cur.user_id) ?? res.applications[0] ?? null;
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

  const act = async (action: 'approve' | 'reject' | 'needs_info' | 'under_review') => {
    if (!selected) return;
    setBusy(true);
    setError(null);
    try {
      await reviewApplication(selected.user_id, { action, notes: notes.trim() || undefined });
      onToast(
        action === 'approve'
          ? `${selected.business_name} approved`
          : action === 'reject'
            ? 'Application rejected'
            : 'Application updated'
      );
      setNotes('');
      await load();
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center text-muted-foreground">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading vendor applications…
      </div>
    );
  }

  return (
    <>
      <header className="px-1">
        <h2 id="fy-h-approvals" className="text-[clamp(1.25rem,2.5vw,1.75rem)] font-semibold tracking-[-0.03em]">
          Verify vendors
        </h2>
        <p className="mt-1 max-w-2xl text-[14px] text-muted-foreground">
          Review business applications, approve accounts, and mark vendors as verified so they can publish listings.
        </p>
      </header>
          <p className="mt-4 text-sm font-medium text-muted-foreground">
            {rows.length} {rows.length === 1 ? 'application' : 'applications'} in the queue
          </p>

      {error ? <p className="mt-4 text-[13px] font-medium text-[var(--fy-rose)]">{error}</p> : null}

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(300px,1fr)]">
        <div className="overflow-hidden rounded-[22px] bg-card shadow-[var(--fy-shadow)]">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-[var(--border)] bg-muted/80 text-[11px] uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">Business</th>
                <th className="hidden px-4 py-3 font-semibold sm:table-cell">Contact</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                    No pending applications in the queue.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr
                    key={r.user_id}
                    className={`cursor-pointer border-b border-[var(--border)] transition-colors hover:bg-[var(--fy-soft)] ${
                      selected?.user_id === r.user_id ? 'bg-[var(--fy-soft)]' : ''
                    }`}
                    onClick={() => {
                      setSelected(r);
                      setNotes(r.admin_review_notes || '');
                    }}
                  >
                    <td className="px-4 py-3">
                      <span className="font-semibold">{r.business_name}</span>
                      <span className="mt-0.5 block text-[12px] text-muted-foreground">{r.roles.join(', ')}</span>
                    </td>
                    <td className="hidden px-4 py-3 sm:table-cell">
                      <span className="block">{r.full_name}</span>
                      <span className="text-[12px] text-muted-foreground">{r.email}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold">
                        {STATUS_LABEL[r.application_status] ?? r.application_status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="rounded-[22px] bg-card p-5 shadow-[var(--fy-shadow)]">
          {selected ? (
            <>
              <h3 className="text-[16px] font-semibold">{selected.business_name}</h3>
              <p className="mt-1 text-[12.5px] text-muted-foreground">
                {selected.full_name} · {selected.email} · {selected.phone}
              </p>
              <dl className="mt-4 space-y-2 text-[13px]">
                <div>
                  <dt className="font-semibold text-muted-foreground">CAC / RC</dt>
                  <dd>{selected.compliance.cac_number || 'N/A'}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-muted-foreground">Payout name</dt>
                  <dd>{selected.compliance.payout_account_name || 'N/A'}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-muted-foreground">Safety officer</dt>
                  <dd>
                    {selected.compliance.safety_officer_name || 'N/A'}
                    {selected.compliance.safety_officer_phone ? ` (${selected.compliance.safety_officer_phone})` : ''}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-muted-foreground">City</dt>
                  <dd>{selected.city || 'N/A'}</dd>
                </div>
                {selected.compliance.litigation_declared ? (
                  <div>
                    <dt className="font-semibold text-[var(--fy-amber)]">Litigation disclosed</dt>
                    <dd>{selected.compliance.litigation_details || 'Yes, see vendor'}</dd>
                  </div>
                ) : null}
              </dl>
              <label className={`${niceFieldClass} mt-4`} htmlFor="admin-notes">
                <span className={niceLabelClass}>Notes to vendor</span>
              <textarea
                id="admin-notes"
                className={niceInputClass({ multiline: true, className: 'min-h-[80px] text-[14px]' })}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional message when requesting more information"
              />
              </label>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => act('under_review')}
                  className="fy-ghost fy-focus rounded-full px-4 py-2 text-[12px] font-semibold"
                >
                  Mark in review
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => act('needs_info')}
                  className="fy-ghost fy-focus rounded-full px-4 py-2 text-[12px] font-semibold"
                >
                  Request info
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => act('reject')}
                  className="fy-ghost fy-focus rounded-full px-4 py-2 text-[12px] font-semibold text-[var(--fy-rose)]"
                >
                  Reject
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => act('approve')}
                  className="fy-primary fy-focus ml-auto rounded-full px-4 py-2 text-[12px] font-semibold"
                >
                  Approve &amp; verify
                </button>
              </div>
            </>
          ) : (
            <p className="text-[13px] text-muted-foreground">Select an application to review.</p>
          )}
        </div>
      </div>
    </>
  );
}