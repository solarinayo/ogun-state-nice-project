import { Avatar6ResearchRoot } from '@/components/sections/Avatar6ResearchRoot';
import { LandingExact } from '@/components/landing/LandingExact';
import { getLandingExactParts } from '@/lib/landing-exact-html';

/** Always read `public/ogun-nice-landing/index.html` so reference edits apply without rebuild. */
export const dynamic = 'force-dynamic';

export default function HomePage() {
  const { beforeFooter, footer } = getLandingExactParts();
  return (
    <LandingExact beforeFooterHtml={beforeFooter} footerHtml={footer}>
      <Avatar6ResearchRoot />
    </LandingExact>
  );
}