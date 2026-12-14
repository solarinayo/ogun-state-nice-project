'use client';

import Script from 'next/script';
import { useEffect } from 'react';
import { API_URL } from '@/lib/config';

function syncLandingLangFromStorage() {
  try {
    const saved = localStorage.getItem('nice_locale') || localStorage.getItem('nice-lang');
    if (!saved) return;
    const sel = document.getElementById('lang') as HTMLSelectElement | null;
    if (sel && sel.value !== saved) {
      sel.value = saved;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
  } catch {
    /* ignore */
  }
}

export function LandingExact({
  beforeFooterHtml,
  footerHtml,
  children,
}: {
  beforeFooterHtml: string;
  footerHtml: string;
  children?: React.ReactNode;
}) {
  useEffect(() => {
    syncLandingLangFromStorage();
    const onLocale = () => syncLandingLangFromStorage();
    window.addEventListener('nice-locale-change', onLocale);
    return () => window.removeEventListener('nice-locale-change', onLocale);
  }, []);

  return (
    <div className="landing-exact-root">
      <div dangerouslySetInnerHTML={{ __html: beforeFooterHtml }} suppressHydrationWarning />
      {children}
      {footerHtml ? <div dangerouslySetInnerHTML={{ __html: footerHtml }} suppressHydrationWarning /> : null}
      <Script id="nice-market-config" strategy="beforeInteractive">
        {`window.__NICE_CONFIG__=${JSON.stringify({ apiUrl: API_URL, tokenKey: 'nice_token' })};`}
      </Script>
      <Script src="/ogun-nice-landing/i18n.js" strategy="beforeInteractive" />
      <Script src="/ogun-nice-landing/script.js" strategy="afterInteractive" />
      <Script src="/ogun-nice-landing/nice-bridge.js" strategy="afterInteractive" />
    </div>
  );
}