import { Suspense } from 'react';
import { PortalRegisterWizard } from '@/components/auth/PortalRegisterWizard';

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <PortalRegisterWizard />
    </Suspense>
  );
}