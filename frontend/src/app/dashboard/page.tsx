'use client';

import NiceDashboard from '@/components/dashboard/NiceDashboard';
import { useAuth } from '@/contexts/AuthContext';

export default function DashboardPage() {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <NiceDashboard
      accent="#188046"
      workspaceName="NICE"
      userName={user.full_name}
      userEmail={user.email}
      userStatus={user.status}
      onLogout={logout}
      className="min-h-svh"
    />
  );
}