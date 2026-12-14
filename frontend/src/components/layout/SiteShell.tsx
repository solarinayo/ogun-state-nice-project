'use client';

import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import { usePathname } from 'next/navigation';

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isReferenceLanding = pathname === '/';

  if (isReferenceLanding) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}