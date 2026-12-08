'use client';

import NiceDashboard from '@/components/dashboard/NiceDashboard';
import { useAuth } from '@/contexts/AuthContext';

export default function DashboardPage() {
  const { user, logout, refreshUser } = useAuth();

  if (!user) return null;

  return (
    <NiceDashboard
      accent="#188046"
      workspaceName="NICE"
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