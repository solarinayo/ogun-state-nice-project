import { DashboardGate } from '@/components/auth/DashboardGate';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardGate>{children}</DashboardGate>;
}