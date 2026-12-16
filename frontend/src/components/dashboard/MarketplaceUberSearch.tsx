'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import { locationSuggestions } from '@/lib/ogun-locations';
import { useLocale } from '@/contexts/LocaleContext';

type Props = {
  location: string;
  query: string;
  onLocationChange: (value: string) => void;
  onQueryChange: (value: string) => void;
  className?: string;
};

export function MarketplaceUberSearch({
  location,
  query,
  onLocationChange,
  onQueryChange,
  className = '',
}: Props) {
  const { t } = useLocale();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLFormElement | null>(null);

  const suggestions = useMemo(() => locationSuggestions(location, 8), [location]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const pick = (value: string) => {
    onLocationChange(value);
    setOpen(false);
  };

  return (
    <form
      ref={wrapRef}
      role="search"
      className={`relative flex min-w-0 w-full flex-1 flex-col overflow-hidden rounded-full bg-card shadow-[inset_0_0_0_1px_var(--border)] sm:flex-row sm:items-stretch ${className}`}
      onSubmit={(e) => e.preventDefault()}
    >
      <label className="sr-only" htmlFor={`${listId}-where`}>
        {t('shell.whereLabel')}
      </label>
      <div className="relative flex min-w-0 flex-1 items-center border-b border-[var(--border)] sm:border-b-0 sm:border-r">
        <MapPin className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[var(--fy-faint)]" aria-hidden />
        <input
          id={`${listId}-where`}
          type="search"
          autoComplete="off"
          list={open && suggestions.length ? listId : undefined}
          value={location}
          onChange={(e) => {
            onLocationChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setOpen(false);
              onLocationChange('');
            }
          }}
          placeholder={t('shell.wherePlaceholder')}
          className="h-11 w-full min-w-0 border-0 bg-transparent py-2 pl-11 pr-3 text-[15px] text-foreground outline-none placeholder:text-[var(--fy-faint)] sm:h-12 sm:pl-12 [&::-webkit-search-cancel-button]:hidden"
        />
        {open && suggestions.length > 0 ? (
          <ul
            id={listId}
            role="listbox"
            className="absolute left-2 right-2 top-[calc(100%+6px)] z-50 max-h-56 overflow-y-auto rounded-[18px] border border-[var(--border)] bg-card py-1 shadow-[var(--fy-shadow)]"
          >
            {suggestions.map((item) => (
              <li key={item} role="option">
                <button
                  type="button"
                  className="fy-focus flex w-full items-center gap-2 px-3 py-2.5 text-left text-[14px] hover:bg-muted"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pick(item)}
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--fy-faint)]" aria-hidden />
                  <span className="truncate">{item}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <label className="sr-only" htmlFor={`${listId}-what`}>
        {t('shell.search')}
      </label>
      <div className="relative flex min-w-0 flex-[1.15] items-center">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[var(--fy-faint)] sm:left-3.5" aria-hidden />
        <input
          id={`${listId}-what`}
          type="search"
          autoComplete="off"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onQueryChange('');
          }}
          placeholder={t('shell.whatPlaceholder')}
          className="h-11 w-full min-w-0 border-0 bg-transparent py-2 pl-11 pr-4 text-[15px] text-foreground outline-none placeholder:text-[var(--fy-faint)] focus-visible:shadow-[inset_0_0_0_2px_var(--fy-600)] sm:h-12 sm:rounded-r-full [&::-webkit-search-cancel-button]:hidden"
        />
      </div>
    </form>
  );
}