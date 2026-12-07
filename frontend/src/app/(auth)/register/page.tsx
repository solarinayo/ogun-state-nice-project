'use client';

import { useState } from 'react';
import { AuthCard, AuthFields } from '@/components/auth/AuthCard';
import { RolePicker } from '@/components/auth/RolePicker';
import { getAuthErrorMessage, useAuth } from '@/contexts/AuthContext';
import type { RoleName } from '@/types';

export default function RegisterPage() {
  const { register } = useAuth();
  const [roles, setRoles] = useState<RoleName[]>(['equipment_owner']);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (roles.length === 0) {
      setError('Choose at least one role.');
      return;
    }
    const fd = new FormData(e.currentTarget);
    const input = {
      email: String(fd.get('email') || '').trim(),
      password: String(fd.get('password') || ''),
      full_name: String(fd.get('full_name') || '').trim(),
      phone: String(fd.get('phone') || '').trim() || undefined,
      roles,
    };
    setSubmitting(true);
    try {
      await register(input);
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-3xl">
      <AuthCard mode="register" submitting={submitting} error={error} onSubmit={onSubmit}>
        <AuthFields showRoles />
        <RolePicker value={roles} onChange={setRoles} />
        <p className="text-[11px] leading-relaxed text-slate-500">
          New accounts stay <strong>pending</strong> until an admin approves you. You can sign in and explore the dashboard
          while you wait.
        </p>
      </AuthCard>
    </div>
  );
}