'use client';

import dynamic from 'next/dynamic';
import '@/sections/avatar-6-research/style.css';

const Avatar6Research = dynamic(() => import('@/sections/avatar-6-research/App.jsx'), { ssr: false });

export function Avatar6ResearchRoot({ className = '' }: { className?: string }) {
  return (
    <div className={`avatar-6-research-root ${className}`.trim()} style={{ isolation: 'isolate' }}>
      <Avatar6Research />
    </div>
  );
}