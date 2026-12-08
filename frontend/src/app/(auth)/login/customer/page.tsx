import { PortalLoginScreen } from '@/components/auth/PortalLoginForm';
import { LOGIN_PERSONAS } from '@/lib/login-personas';

export default function CustomerLoginPage() {
  return <PortalLoginScreen persona={LOGIN_PERSONAS.customer} />;
}