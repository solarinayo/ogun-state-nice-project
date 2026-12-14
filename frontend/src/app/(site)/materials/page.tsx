'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { dashboardHref, loginThenDashboard } from '@/lib/dashboard-deep-link';

function MaterialsRedirect() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const q = params?.get('q') ?? undefined;

  useEffect(() => {
    if (loading) return;
    const dest = dashboardHref({ view: 'marketplace', q });
    router.replace(user ? dest : loginThenDashboard(dest));
  }, [user, loading, router, q]);

  return null;
}

export default function MaterialsPage() {
  return (
    <Suspense fallback={null}>
      <MaterialsRedirect />
    </Suspense>
  );
}