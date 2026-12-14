'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import {
  ApiRequestError,
  clearToken,
  getMe,
  getToken,
  login as apiLogin,
  loginWithGoogle as apiLoginWithGoogle,
  register as apiRegister,
  setToken,
} from '@/services/api';
import type { RoleName, User } from '@/types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, options?: { redirect?: boolean }) => Promise<User>;
  loginWithGoogle: (
    idToken: string,
    options?: { redirect?: boolean; roles?: RoleName[] },
  ) => Promise<User>;
  register: (input: {
    email: string;
    password: string;
    full_name: string;
    phone: string;
    roles: RoleName[];
    onboarding?: Record<string, unknown>;
  }, options?: { redirectTo?: string }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      return;
    }
    try {
      const { user: me } = await getMe();
      setUser(me);
    } catch {
      clearToken();
      setUser(null);
    }
  }, []);

  useEffect(() => {
    refreshUser().finally(() => setLoading(false));
  }, [refreshUser]);

  const login = useCallback(
    async (email: string, password: string, options?: { redirect?: boolean }) => {
      const { user: u, token } = await apiLogin(email, password);
      setToken(token);
      setUser(u);
      if (options?.redirect !== false) router.push('/dashboard');
      return u;
    },
    [router]
  );

  const loginWithGoogle = useCallback(
    async (idToken: string, options?: { redirect?: boolean; roles?: RoleName[] }) => {
      const { user: u, token } = await apiLoginWithGoogle(idToken, options?.roles);
      setToken(token);
      setUser(u);
      if (options?.redirect !== false) router.push('/dashboard');
      return u;
    },
    [router],
  );

  const register = useCallback(
    async (
      input: {
        email: string;
        password: string;
        full_name: string;
        phone: string;
        roles: RoleName[];
        onboarding?: Record<string, unknown>;
      },
      options?: { redirectTo?: string },
    ) => {
      const { user: u, token } = await apiRegister(input);
      setToken(token);
      setUser(u);
      router.push(options?.redirectTo || '/dashboard');
    },
    [router],
  );

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
    router.push('/login');
  }, [router]);

  const value = useMemo(
    () => ({ user, loading, login, loginWithGoogle, register, logout, refreshUser }),
    [user, loading, login, loginWithGoogle, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function getAuthErrorMessage(err: unknown) {
  if (err instanceof ApiRequestError) {
    const detail = err.details?.[0]?.message;
    if (detail && err.message === 'Validation failed') {
      return detail;
    }
    if (detail && !err.message.includes(detail)) {
      return `${err.message}: ${detail}`;
    }
    return err.message;
  }
  if (err instanceof Error) {
    if (err.name === 'TimeoutError' || err.message.includes('timed out')) {
      return 'The server took too long to respond. Try again in a moment.';
    }
    return err.message;
  }
  return 'Something went wrong';
}