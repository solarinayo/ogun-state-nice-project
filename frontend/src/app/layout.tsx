import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { Providers } from './providers';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'OGUN NICE · Industrial equipment & raw materials',
  description:
    'Hire industrial and manufacturing equipment and source raw materials from verified businesses in the Ogun State innovation cluster.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0AA516' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body className="flex min-h-screen flex-col font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}