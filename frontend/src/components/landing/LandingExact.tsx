'use client';

import Script from 'next/script';
import { useEffect } from 'react';
import { API_URL } from '@/lib/config';

const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';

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
    const prevBodyClass = document.body.className;
    document.body.className = '';
    document.body.style.margin = '0';

    let style = document.querySelector<HTMLLinkElement>('link[data-landing-exact-css]');
    if (!style) {
      style = document.createElement('link');
      style.rel = 'stylesheet';
      style.href = '/ogun-nice-landing/styles.css';
      style.setAttribute('data-landing-exact-css', '1');
      document.head.appendChild(style);
    }

    let font = document.querySelector<HTMLLinkElement>('link[data-landing-exact-font]');
    if (!font) {
      font = document.createElement('link');
      font.rel = 'stylesheet';
      font.href = FONT_HREF;
      font.setAttribute('data-landing-exact-font', '1');
      document.head.appendChild(font);
    }

    return () => {
      document.body.className = prevBodyClass;
      document.body.style.margin = '';
    };
  }, []);

  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: beforeFooterHtml }} suppressHydrationWarning />
      {children}
      {footerHtml ? <div dangerouslySetInnerHTML={{ __html: footerHtml }} suppressHydrationWarning /> : null}
      <Script id="nice-market-config" strategy="beforeInteractive">
        {`window.__NICE_CONFIG__=${JSON.stringify({ apiUrl: API_URL, tokenKey: 'nice_token' })};`}
      </Script>
      <Script src="/ogun-nice-landing/i18n.js" strategy="beforeInteractive" />
      <Script src="/ogun-nice-landing/script.js" strategy="afterInteractive" />
      <Script src="/ogun-nice-landing/nice-bridge.js" strategy="afterInteractive" />
    </>
  );
}