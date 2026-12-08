import { PortalLoginScreen } from '@/components/auth/PortalLoginForm';
import { LOGIN_PERSONAS } from '@/lib/login-personas';

export default function AdminLoginPage() {
  return <PortalLoginScreen persona={LOGIN_PERSONAS.admin} />;
}