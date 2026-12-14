'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { LayoutGrid, LogOut, type LucideIcon } from 'lucide-react';
import type { NiceBoardView } from '@/components/dashboard/NiceDashboard';
import { useLocale } from '@/contexts/LocaleContext';

type NavItem = {
  id: NiceBoardView;
  label: string;
  icon: LucideIcon;
  full?: boolean;
};

/** Shown in the floating bar (order matters for customers). */
const BAR_PRIORITY: NiceBoardView[] = [
  'dashboard',
  'tasks',
  'marketplace',
  'orders',
];

export function MobileDockNav({
  view,
  onGo,
  navGroups,
  openCount,
  onLogout,
}: {
  view: NiceBoardView;
  onGo: (v: NiceBoardView) => void;
  navGroups: { id: string; label: string; items: NavItem[] }[];
  openCount: number;
  onLogout?: () => void;
}) {
  const { t } = useLocale();
  const all = useMemo(
    () => navGroups.flatMap((g) => g.items).filter((n) => !n.full),
    [navGroups],
  );

  const { bar, overflow } = useMemo(() => {
    const picked: NavItem[] = [];
    for (const id of BAR_PRIORITY) {
      const item = all.find((n) => n.id === id);
      if (item) picked.push(item);
    }
    for (const n of all) {
      if (picked.length >= 4) break;
      if (!picked.some((p) => p.id === n.id)) picked.push(n);
    }
    const barItems = picked.slice(0, 4);
    const overflowItems = all.filter((n) => !barItems.some((b) => b.id === n.id));
    return { bar: barItems, overflow: overflowItems };
  }, [all]);

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLButtonElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const sheetId = useId();

  const menuActive = overflow.some((n) => n.id === view);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const hasMenu = overflow.length > 0 || Boolean(onLogout);

  if (bar.length === 0 && !hasMenu) return null;

  const slotCount = bar.length + (hasMenu ? 1 : 0);

  return (
  <>
    <AnimatePresence>
      {menuOpen ? (
        <motion.button
          type="button"
          tabIndex={-1}
          aria-label="Close menu"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[55] bg-[rgb(15_23_42/0.35)] lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      ) : null}
    </AnimatePresence>

    <AnimatePresence>
      {menuOpen && hasMenu ? (
        <motion.div
          ref={sheetRef}
          id={sheetId}
          role="dialog"
          aria-modal="true"
          aria-label={t('nav.more')}
          initial={{ opacity: 0, y: 12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.98 }}
          transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
          className="fixed inset-x-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-[56] mx-auto max-w-[360px] rounded-[22px] border border-slate-100 bg-white p-2 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.35)] lg:hidden"
        >
          <ul className="grid gap-0.5">
            {overflow.map((n) => {
              const on = n.id === view;
              const Icon = n.icon;
              return (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onGo(n.id);
                      setMenuOpen(false);
                    }}
                    className={`flex h-12 w-full items-center gap-3 rounded-2xl px-3 text-[15px] font-medium ${
                      on ? 'bg-[#eef1fb] text-[#1e3a8a]' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                    {n.label}
                  </button>
                </li>
              );
            })}
            {onLogout ? (
              <li className="mt-1 border-t border-slate-100 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="flex h-12 w-full items-center gap-3 rounded-2xl px-3 text-[15px] font-medium text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="h-5 w-5" strokeWidth={1.75} />
                  {t('shell.signOut')}
                </button>
              </li>
            ) : null}
          </ul>
        </motion.div>
      ) : null}
    </AnimatePresence>

    <nav
      aria-label="App navigation"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex justify-center px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      <ul
        className="pointer-events-auto grid w-full max-w-[420px] gap-1 rounded-full bg-white p-1.5 shadow-[0_0_0_1px_rgba(15,23,42,0.06),0_16px_40px_-12px_rgba(15,23,42,0.28)]"
        style={{ gridTemplateColumns: `repeat(${slotCount}, minmax(0, 1fr))` }}
      >
        {bar.map((n) => {
          const on = n.id === view;
          const Icon = n.icon;
          const label = n.label.split(' ')[0] ?? n.label;
          return (
            <li key={n.id}>
              <button
                type="button"
                aria-current={on ? 'page' : undefined}
                onClick={() => onGo(n.id)}
                className={`relative flex h-[3.35rem] w-full flex-col items-center justify-center gap-0.5 rounded-full px-1 transition-colors ${
                  on ? 'text-white' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {on ? (
                  <motion.span
                    layoutId="fy-nav-pill"
                    className="absolute inset-0 rounded-full bg-[#0AA516]"
                    transition={{ type: 'spring', bounce: 0.15, duration: 0.45 }}
                  />
                ) : null}
                <span className="relative">
                  <Icon className="h-[19px] w-[19px]" strokeWidth={on ? 2.1 : 1.65} />
                  {(n.id === 'tasks' || n.id === 'incoming') && openCount > 0 && !on ? (
                    <span className="absolute -right-2 -top-1.5 min-w-[14px] rounded-full bg-rose-500 px-1 text-center text-[8px] font-bold leading-[14px] text-white">
                      {openCount > 9 ? '9+' : openCount}
                    </span>
                  ) : null}
                </span>
                <span className="relative max-w-full truncate px-0.5 text-[10px] font-semibold leading-tight sm:text-[11px]">
                  {label}
                </span>
              </button>
            </li>
          );
        })}

        {hasMenu ? (
          <li>
            <button
              ref={menuRef}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? sheetId : undefined}
              onClick={() => setMenuOpen((o) => !o)}
              className={`relative flex h-[3.35rem] w-full flex-col items-center justify-center gap-0.5 rounded-full px-1 transition-colors ${
                menuActive || menuOpen ? 'text-white' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {menuActive || menuOpen ? (
                <motion.span
                  layoutId="fy-nav-pill"
                  className="absolute inset-0 rounded-full bg-[#2563eb]"
                  transition={{ type: 'spring', bounce: 0.15, duration: 0.45 }}
                />
              ) : null}
              <LayoutGrid className="relative h-[19px] w-[19px]" strokeWidth={menuActive || menuOpen ? 2.1 : 1.65} />
              <span className="relative text-[10px] font-semibold leading-tight sm:text-[11px]">{t('nav.menu')}</span>
            </button>
          </li>
        ) : null}
      </ul>
    </nav>
  </>
  );
}