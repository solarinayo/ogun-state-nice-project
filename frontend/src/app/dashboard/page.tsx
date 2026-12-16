'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import NiceDashboard from '@/components/dashboard/NiceDashboard';
import { useAuth } from '@/contexts/AuthContext';
import { APP_DISPLAY_NAME, OGUN_COLORS } from '@/lib/brand';
import { parseDashboardDeepLink } from '@/lib/dashboard-deep-link';

function DashboardInner() {
  const { user, logout, refreshUser } = useAuth();
  const params = useSearchParams();
  const deep = parseDashboardDeepLink(params);

  if (!user) return null;

  return (
    <NiceDashboard
      accent={OGUN_COLORS.green}
      workspaceName={APP_DISPLAY_NAME}
      userName={user.full_name}
      userEmail={user.email}
      userPhone={user.phone}
      userStatus={user.status}
      userRoles={user.roles}
      initialView={deep.view ?? undefined}
      initialQuery={deep.q || undefined}
      initialSearchLocation={deep.loc || undefined}
      initialBookingProductId={deep.product}
      onRefreshUser={refreshUser}
      onLogout={logout}
      className="lg:min-h-svh"
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={null}>
      <DashboardInner />
    </Suspense>
  );
}