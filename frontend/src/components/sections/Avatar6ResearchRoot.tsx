'use client';

import Avatar6Research from '@/sections/avatar-6-research/App.jsx';
import '@/sections/avatar-6-research/style.css';

export function Avatar6ResearchRoot({ className = '' }: { className?: string }) {
  return (
    <div className={`avatar-6-research-root ${className}`.trim()} style={{ isolation: 'isolate' }}>
      <Avatar6Research />
    </div>
  );
}