'use client';

import { APP_DISPLAY_NAME, OGUN_COLORS } from '@/lib/brand';

type WorkspacePreloaderProps = {
  message?: string;
};

export function WorkspacePreloader({
  message = 'Loading your workspace…',
}: WorkspacePreloaderProps) {
  return (
    <div
      className="relative grid min-h-svh place-items-center overflow-hidden bg-[#e9ebe9] px-6"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div
        className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full opacity-40 blur-3xl"
        style={{ backgroundColor: OGUN_COLORS.green }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-16 bottom-1/4 h-64 w-64 rounded-full opacity-30 blur-3xl"
        style={{ backgroundColor: OGUN_COLORS.warm }}
        aria-hidden
      />

      <div className="relative flex w-full max-w-sm flex-col items-center text-center">
        <div className="relative mb-8 grid h-20 w-20 place-items-center">
          <span
            className="absolute inset-0 rounded-2xl border-2 border-transparent border-t-brand-600 border-r-brand-600/30 animate-workspace-ring motion-reduce:animate-none"
            aria-hidden
          />
          <span
            className="absolute inset-1.5 rounded-xl border-2 border-transparent border-b-ogun-forest/80 border-l-ogun-forest/25 animate-workspace-ring-reverse motion-reduce:animate-none"
            aria-hidden
          />
          <span
            className="relative grid h-12 w-12 place-items-center rounded-xl text-lg font-bold text-white shadow-md"
            style={{ backgroundColor: OGUN_COLORS.green }}
            aria-hidden
          >
            O
          </span>
        </div>

        <p className="text-xs font-bold uppercase tracking-[0.2em] text-ogun-forest/80">{APP_DISPLAY_NAME}</p>
        <p className="mt-3 text-sm font-medium text-slate-600">{message}</p>

        <div
          className="mt-6 h-1 w-full max-w-[12rem] overflow-hidden rounded-full bg-slate-300/80"
          aria-hidden
        >
          <div
            className="h-full w-2/5 rounded-full bg-brand-600 animate-workspace-bar motion-reduce:animate-none"
          />
        </div>
      </div>
    </div>
  );
}