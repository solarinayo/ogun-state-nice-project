import type { ReactNode } from 'react';
import '@/styles/portal-auth.css';

export type PortalAuthSideProps = {
  kicker?: string;
  title: string;
  support: string;
};

export function PortalAuthLayout({
  side,
  children,
}: {
  side: PortalAuthSideProps;
  children: ReactNode;
}) {
  const year = new Date().getFullYear();

  return (
    <div className="portal-auth-wrap">
      <aside className="portal-auth-side" aria-label="About NICE">
        <div>
          <div className="portal-auth-logo" aria-hidden="true">
            <span className="portal-auth-logo-mark">N</span>
            NICE
          </div>
          {side.kicker ? <p className="portal-auth-kicker">{side.kicker}</p> : null}
          <h1>{side.title}</h1>
          <p className="portal-auth-support">{side.support}</p>
        </div>
        <p className="portal-auth-copy">© {year} Nigeria Innovation Cluster Exchange — Ogun Cluster</p>
      </aside>

      <div className="portal-auth-panel">
        <div className="portal-panel-inner">
          <div className="portal-auth-logo portal-mobile-logo" aria-hidden="true">
            <span className="portal-auth-logo-mark">N</span>
            NICE
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

export function PortalProgress({
  label,
  index,
  total,
}: {
  label: string;
  index: number;
  total: number;
}) {
  return (
    <div className="portal-progress" aria-live="polite">
      <div className="portal-progress-head">
        <strong>{label}</strong>
        <span>
          {index} of {total}
        </span>
      </div>
      <div className="portal-progress-bars" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => {
          const step = i + 1;
          let cls = '';
          if (step < index) cls = 'done';
          else if (step === index) cls = 'current';
          return <i key={step} className={cls} />;
        })}
      </div>
    </div>
  );
}