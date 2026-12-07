'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function Navbar() {
  const { user, loading, logout } = useAuth();

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-brand-700">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-sm text-white">N</span>
          <span>NICE</span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          <Link href="/equipment" className="hover:text-brand-700">
            Find Equipment
          </Link>
          <Link href="/materials" className="hover:text-brand-700">
            Source Raw Materials
          </Link>
          {user ? (
            <Link href="/dashboard" className="hover:text-brand-700">
              Dashboard
            </Link>
          ) : null}
        </nav>

        <div className="flex items-center gap-2">
          {loading ? (
            <span className="text-sm text-slate-400">…</span>
          ) : user ? (
            <>
              <Link href="/dashboard" className="btn-outline hidden sm:inline-flex">
                Dashboard
              </Link>
              <button type="button" onClick={logout} className="btn-primary">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-outline">
                Log in
              </Link>
              <Link href="/register" className="btn-primary">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}