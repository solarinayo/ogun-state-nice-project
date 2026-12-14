'use client';

import Script from 'next/script';
import { useCallback, useEffect, useRef } from 'react';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (cfg: { client_id: string; callback: (res: { credential: string }) => void }) => void;
          renderButton: (
            parent: HTMLElement,
            opts: { theme?: string; size?: string; width?: number; text?: string; shape?: string },
          ) => void;
        };
      };
    };
    __niceGoogleInit?: () => void;
  }
}

type Props = {
  onCredential: (idToken: string) => void;
  disabled?: boolean;
};

export function GoogleSignInButton({ onCredential, disabled }: Props) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const ref = useRef<HTMLDivElement>(null);
  const onCredentialRef = useRef(onCredential);
  onCredentialRef.current = onCredential;

  const mountButton = useCallback(() => {
    if (!clientId || !ref.current || disabled || !window.google?.accounts?.id) return;
    ref.current.innerHTML = '';
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: (res) => onCredentialRef.current(res.credential),
    });
    window.google.accounts.id.renderButton(ref.current, {
      theme: 'outline',
      size: 'large',
      width: Math.min(360, ref.current.offsetWidth || 320),
      text: 'continue_with',
      shape: 'pill',
    });
  }, [clientId, disabled]);

  useEffect(() => {
    window.__niceGoogleInit = mountButton;
    mountButton();
    return () => {
      if (window.__niceGoogleInit === mountButton) delete window.__niceGoogleInit;
    };
  }, [mountButton]);

  if (!clientId) {
    return (
      <p className="portal-field-hint" style={{ textAlign: 'center' }}>
        Google sign-in: set <code>NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> in <code>frontend/.env.local</code>.
      </p>
    );
  }

  return (
    <>
      <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onLoad={() => mountButton()} />
      <div ref={ref} className="portal-google-btn" aria-hidden={disabled} />
    </>
  );
}