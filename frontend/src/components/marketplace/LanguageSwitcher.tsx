'use client';

import { useLocale } from '@/contexts/LocaleContext';
import type { AppLocale } from '@/lib/i18n/marketplace';

/** Large touch targets — comfortable for users 25+. */
export function LanguageSwitcher({ className = '' }: { className?: string }) {
  const { locale, setLocale, labels, t } = useLocale();
  const options: AppLocale[] = ['en', 'yo', 'ha', 'ig'];

  return (
    <p className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className="text-[13px] font-semibold text-muted-foreground">{t('lang.label')}:</span>
      {options.map((code) => {
        const on = locale === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code)}
            className={`min-h-11 rounded-full px-4 text-[14px] font-semibold transition ${
              on
                ? 'bg-[#0AA516] text-white shadow-[0_6px_16px_-8px_rgba(10,165,22,0.75)]'
                : 'bg-card text-foreground ring-1 ring-[var(--border)] hover:bg-[#0AA516]/10'
            }`}
          >
            {labels[code]}
          </button>
        );
      })}
    </p>
  );
}