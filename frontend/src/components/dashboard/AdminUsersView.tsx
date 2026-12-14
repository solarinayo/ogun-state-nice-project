'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Loader2, ShieldOff } from 'lucide-react';
import { getAuthErrorMessage } from '@/contexts/AuthContext';
import {
  isListingVendor,
  listAdminUsers,
  reviewAdminUser,
  type AdminUserRow,
} from '@/services/application';
import type { RoleName } from '@/types';

const ROLE_LABEL: Record<string, string> = {
  admin: 'Admin',
  equipment_owner: 'Vendor',
  supplier: 'Vendor',
  renter: 'Customer',
  buyer: 'Customer',
};

function roleLabels(roles: RoleName[]) {
  return [...new Set(roles.map((r) => ROLE_LABEL[r] ?? r))];
}

export function AdminUsersView({
  q,
  onToast,
}: {
  q: string;
  onToast: (msg: string) => void;
}) {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<AdminUserRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending'>('pending');
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await listAdminUsers(filter === 'pending' ? 'pending' : undefined);
      setRows(res.users);
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  const users = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((u) =>
      [u.full_name, u.email, u.business_name ?? '', u.user_status, u.roles.join(' ')]
        .join(' ')
        .toLowerCase()
        .includes(needle),
    );
  }, [rows, q]);

  const act = async (user: AdminUserRow, action: 'approve' | 'suspend') => {
    setBusyId(user.user_id);
    setError(null);
    try {
      await reviewAdminUser(user.user_id, { action });
      onToast(
        action === 'approve'
          ? `${user.business_name ?? user.full_name} verified`
          : `${user.full_name} suspended`,
      );
      await load();
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <header className="mb-5 px-1">
        <h2 id="admin-users-title" className="text-[clamp(1.25rem,2.5vw,1.75rem)] font-semibold tracking-[-0.03em]">
          Users &amp; vendors
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Approve pending accounts. Vendor verification also updates their business profile.
        </p>
      </header>

      <div className="mb-4 flex gap-2 px-1">
        {(['pending', 'all'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              filter === f
                ? 'bg-[var(--fy-mark)] text-white'
                : 'bg-[var(--fy-soft)] text-muted-foreground'
            }`}
          >
            {f === 'pending' ? 'Needs verification' : 'All users'}
          </button>
        ))}
      </div>

      {error ? <p className="mb-3 px-1 text-sm font-medium text-[var(--fy-rose)]">{error}</p> : null}

      {loading ? (
        <div className="flex min-h-[160px] items-center justify-center text-muted-foreground">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Loading users…
        </div>
      ) : users.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--fy-line)] px-4 py-10 text-center text-sm text-muted-foreground">
          {filter === 'pending' ? 'No accounts waiting for verification.' : 'No users match your search.'}
        </p>
      ) : (
        <ul className="grid gap-3">
          {users.map((user) => {
            const vendor = isListingVendor(user.roles);
            const pending = user.user_status === 'pending';
            const statusCls =
              user.user_status === 'approved'
                ? 'bg-[#0AA516]/12 text-[#0AA516]'
                : user.user_status === 'pending'
                  ? 'bg-[#F8BB86]/30 text-[#9a5a12]'
                  : 'bg-red-500/10 text-red-700';

            return (
              <li key={user.user_id}>
                <article className="rounded-2xl border border-[var(--fy-line)] bg-[var(--fy-card)] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-[var(--fy-ink)]">
                        {user.business_name ?? user.full_name}
                      </h3>
                      {user.business_name ? (
                        <p className="text-sm text-muted-foreground">{user.full_name}</p>
                      ) : null}
                      <p className="mt-1 break-all text-sm text-muted-foreground">{user.email}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {roleLabels(user.roles).map((label) => (
                          <span
                            key={label}
                            className="rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground"
                          >
                            {label}
                          </span>
                        ))}
                        {vendor && user.verified ? (
                          <span className="rounded-full bg-[#0AA516]/12 px-2.5 py-0.5 text-[10px] font-bold text-[#0AA516]">
                            Verified vendor
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusCls}`}>
                      {user.user_status}
                    </span>
                  </div>

                  {vendor && user.application_status ? (
                    <p className="mt-3 text-xs text-muted-foreground">
                      Application: <span className="font-medium text-foreground">{user.application_status}</span>
                    </p>
                  ) : null}

                  {pending ? (
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={busyId === user.user_id}
                        onClick={() => act(user, 'suspend')}
                        className="fy-focus inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-red-500/35 text-sm font-semibold text-red-600"
                      >
                        <ShieldOff className="h-4 w-4" aria-hidden />
                        Suspend
                      </button>
                      <button
                        type="button"
                        disabled={busyId === user.user_id}
                        onClick={() => act(user, 'approve')}
                        className="fy-focus inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#0AA516] text-sm font-semibold text-white"
                      >
                        {busyId === user.user_id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Check className="h-4 w-4" aria-hidden />
                        )}
                        {vendor ? 'Verify vendor' : 'Approve'}
                      </button>
                    </div>
                  ) : null}
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}