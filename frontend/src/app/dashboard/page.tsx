'use client';

import NiceDashboard from '@/components/dashboard/NiceDashboard';
import { useAuth } from '@/contexts/AuthContext';
import { APP_DISPLAY_NAME, OGUN_COLORS } from '@/lib/brand';

export default function DashboardPage() {
  const { user, logout, refreshUser } = useAuth();

  if (!user) return null;

  return (
    <NiceDashboard
      accent={OGUN_COLORS.green}
      workspaceName={APP_DISPLAY_NAME}
      userName={user.full_name}
      userEmail={user.email}
      userStatus={user.status}
      userRoles={user.roles}
      onRefreshUser={refreshUser}
      onLogout={logout}
      className="min-h-svh"
    />
  );
}