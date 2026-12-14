import { Avatar6ResearchRoot } from '@/components/sections/Avatar6ResearchRoot';
import { LandingExact } from '@/components/landing/LandingExact';
import { getLandingExactParts } from '@/lib/landing-exact-html';
import '@/styles/landing-page.css';

const LANDING_FONT =
  'https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';

/** Always read `public/ogun-nice-landing/index.html` so reference edits apply without rebuild. */
export const dynamic = 'force-dynamic';

export default function HomePage() {
  const { beforeFooter, footer } = getLandingExactParts();
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="stylesheet" href={LANDING_FONT} precedence="high" />
      <link rel="stylesheet" href="/ogun-nice-landing/styles.css" precedence="high" />
      <LandingExact beforeFooterHtml={beforeFooter} footerHtml={footer}>
        <Avatar6ResearchRoot />
      </LandingExact>
    </>
  );
}