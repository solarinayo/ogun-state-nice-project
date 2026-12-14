import { Suspense } from 'react';
import { PortalLoginScreen } from '@/components/auth/PortalLoginForm';
import { LOGIN_PERSONAS } from '@/lib/login-personas';

export default function CustomerLoginPage() {
  return (
    <Suspense fallback={null}>
      <PortalLoginScreen persona={LOGIN_PERSONAS.customer} />
    </Suspense>
  );
}