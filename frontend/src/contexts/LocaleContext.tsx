'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { t as translate, type AppLocale, LOCALE_LABELS } from '@/lib/i18n/messages';

const STORAGE_KEY = 'nice_locale';
const LEGACY_LANDING_KEY = 'nice-lang';

function readStoredLocale(): AppLocale | null {
  try {
    const saved =
      (window.localStorage.getItem(STORAGE_KEY) as AppLocale | null) ??
      (window.localStorage.getItem(LEGACY_LANDING_KEY) as AppLocale | null);
    if (saved && LOCALE_LABELS[saved]) return saved;
  } catch {
    /* ignore */
  }
  return null;
}

function persistLocale(l: AppLocale) {
  try {
    window.localStorage.setItem(STORAGE_KEY, l);
    window.localStorage.setItem(LEGACY_LANDING_KEY, l);
  } catch {
    /* ignore */
  }
}

type LocaleContextValue = {
  locale: AppLocale;
  setLocale: (l: AppLocale) => void;
  t: (key: string, vars?: Record<string, string>) => string;
  labels: typeof LOCALE_LABELS;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<AppLocale>('en');

  useEffect(() => {
    const saved = readStoredLocale();
    if (saved) setLocaleState(saved);
  }, []);

  const setLocale = useCallback((l: AppLocale) => {
    setLocaleState(l);
    persistLocale(l);
    document.documentElement.lang = l === 'en' ? 'en' : l;
    window.dispatchEvent(new CustomEvent('nice-locale-change', { detail: l }));
  }, []);

  useEffect(() => {
    const syncFromStorage = () => {
      const saved = readStoredLocale();
      if (saved) setLocaleState(saved);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY && e.key !== LEGACY_LANDING_KEY) return;
      syncFromStorage();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('langchange', syncFromStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('langchange', syncFromStorage);
    };
  }, []);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t: (key: string, vars?: Record<string, string>) => translate(locale, key, vars),
      labels: LOCALE_LABELS,
    }),
    [locale, setLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used within LocaleProvider');
  return ctx;
}