'use client';

import { useLocale } from '@/contexts/LocaleContext';
import type { AppLocale } from '@/lib/i18n/marketplace';

const SHORT: Record<AppLocale, string> = {
  en: 'EN',
  yo: 'YO',
  ha: 'HA',
  ig: 'IG',
};

/** Compact language control — fits auth shell and settings without wrapping. */
export function LanguageSwitcher({ className = '' }: { className?: string }) {
  const { locale, setLocale, labels, t } = useLocale();
  const options: AppLocale[] = ['en', 'yo', 'ha', 'ig'];

  return (
    <div
      className={`inline-flex max-w-full items-center gap-2 sm:gap-2.5 ${className}`}
      role="group"
      aria-label={t('lang.label')}
    >
      <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
        {t('lang.label')}
      </span>
      <div className="inline-flex min-w-0 flex-wrap items-center gap-0.5 rounded-full border border-[var(--border)] bg-[color-mix(in_srgb,var(--muted)_35%,transparent)] p-0.5">
        {options.map((code) => {
          const on = locale === code;
          return (
            <button
              key={code}
              type="button"
              onClick={() => setLocale(code)}
              title={labels[code]}
              aria-pressed={on}
              aria-label={labels[code]}
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide transition sm:px-3 sm:text-[12px] ${
                on
                  ? 'bg-[#0AA516] text-white shadow-[0_4px_12px_-6px_rgba(10,165,22,0.85)]'
                  : 'text-foreground/80 hover:bg-[#0AA516]/10 hover:text-foreground'
              }`}
            >
              <span className="sm:hidden">{SHORT[code]}</span>
              <span className="hidden sm:inline">{labels[code]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}