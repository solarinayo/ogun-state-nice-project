'use client';

import Link from 'next/link';
import React, { useRef, useState } from 'react';
import { useLocale } from '@/contexts/LocaleContext';

function Wand() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M2.62508 15.3751C3.24758 15.9976 4.25258 15.9976 4.87508 15.3751L14.6251 5.62508C15.2476 5.00258 15.2476 3.99758 14.6251 3.37508C14.0026 2.75258 12.9976 2.75258 12.3751 3.37508L2.62508 13.1251C2.00258 13.7476 2.00258 14.7526 2.62508 15.3751Z"
        stroke="currentColor"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M13.5068 6.74219L11.2568 4.49219" stroke="currentColor" strokeWidth="1.125" strokeLinecap="round" />
      <path
        d="M6.37598 1.83L7.50098 1.5L7.17098 2.625L7.50098 3.75L6.37598 3.42L5.25098 3.75L5.58098 2.625L5.25098 1.5L6.37598 1.83ZM3.375 6.33L4.5 6L4.17 7.125L4.5 8.25L3.375 7.92L2.25 8.25L2.58 7.125L2.25 6L3.375 6.33ZM14.625 10.08L15.75 9.75L15.42 10.875L15.75 12L14.625 11.67L13.5 12L13.83 10.875L13.5 9.75L14.625 10.08Z"
        stroke="currentColor"
        strokeWidth=".75"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 19" fill="none" aria-hidden="true">
      <path
        d="M13.4806 11.9383H0.525635V7.84722H13.4806L6.79857 0.837891H11.2987L19.9445 9.89274L11.2987 18.9476H6.79857L13.4806 11.9383Z"
        fill="currentColor"
      />
    </svg>
  );
}

function VideoCard({ src, label, playLabel, pauseLabel }) {
  const video = useRef(null);
  const [paused, setPaused] = useState(false);
  const toggle = () => {
    if (video.current.paused) video.current.play().catch(() => {});
    else video.current.pause();
  };
  return (
    <div className="video-card">
      <video
        ref={video}
        src={src}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={paused ? playLabel : pauseLabel}
        title={paused ? playLabel : pauseLabel}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          {paused ? (
            <path d="M3 1.5v9l7.5-4.5z" fill="currentColor" />
          ) : (
            <>
              <rect x="2.25" y="1.5" width="2.5" height="9" rx=".75" fill="currentColor" />
              <rect x="7.25" y="1.5" width="2.5" height="9" rx=".75" fill="currentColor" />
            </>
          )}
        </svg>
      </button>
      <span className="video-label">{label}</span>
    </div>
  );
}

const ORIGINAL =
  'https://assets.21st.dev/42nd/studio/8ae26763af2a72e90740bb9c8d5a96e7bd4cdcee5be108dcc73b5eb79d70a0d2/assets/original.mp4';
const ASSISTANT =
  'https://assets.21st.dev/42nd/studio/8ae26763af2a72e90740bb9c8d5a96e7bd4cdcee5be108dcc73b5eb79d70a0d2/assets/avatar.mp4';

export default function App() {
  const { t } = useLocale();
  const playLabel = t('home.niceGuide.play');
  const pauseLabel = t('home.niceGuide.pause');

  return (
    <main>
      <section className="research" aria-labelledby="research-title">
        <div className="research-grid">
          <div className="copy">
            <div className="intro">
              <span className="badge">
                <Wand />
                {t('home.niceGuide.badge')}
              </span>
              <h2 id="research-title">{t('home.niceGuide.title')}</h2>
              <div className="description">
                <p>{t('home.niceGuide.body')}</p>
              </div>
            </div>
            <Link className="report-link" href="/dashboard">
              {t('home.niceGuide.browse')}
              <Arrow />
            </Link>
          </div>
          <div className="comparison">
            <div className="videos">
              <VideoCard
                src={ORIGINAL}
                label={t('home.niceGuide.videoListing')}
                playLabel={playLabel}
                pauseLabel={pauseLabel}
              />
              <VideoCard
                src={ASSISTANT}
                label={t('home.niceGuide.videoGuide')}
                playLabel={playLabel}
                pauseLabel={pauseLabel}
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}