'use client';

import { useState } from 'react';
import { AuthCard, AuthFields } from '@/components/auth/AuthCard';
import { getAuthErrorMessage, useAuth } from '@/contexts/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get('email') || '').trim();
    const password = String(fd.get('password') || '');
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
    <div className="w-full max-w-3xl">
      <AuthCard mode="login" submitting={submitting} error={error} onSubmit={onSubmit}>
        <AuthFields />
      </AuthCard>
    </div>
  );
}