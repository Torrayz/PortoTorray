import type { Metadata, Viewport } from 'next';
import { TikTok_Sans } from 'next/font/google';
import { Nav } from '@/components/Nav';
import { SmoothScroll } from '@/components/SmoothScroll';
import { profile } from '@/content/profile';
import { site } from '@/content/site';
import './globals.css';

const sans = TikTok_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--sans', display: 'swap', fallback: ['Sans early', 'system-ui', 'sans-serif'] });
const title = `${profile.name} (${profile.nickname}), ${profile.role}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.origin),
  title: { default: title, template: '%s | Torrayz' },
  description: profile.headline,
  authors: [{ name: profile.name, url: profile.github }],
  keywords: [profile.name, profile.nickname, 'AI Application Engineer', 'LLM Integration', 'Full-Stack Engineer', 'Next.js', 'TypeScript', 'Python', 'Tangerang'],
  openGraph: { title, description: profile.headline, url: '/', siteName: 'Torrayz', locale: 'id_ID', type: 'website' },
  twitter: { card: 'summary_large_image', title, description: profile.headline },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#040607', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={sans.variable}>
      <body>
        <a className="skip" href="#isi">Langsung ke isi</a>
        <SmoothScroll />
        <Nav />
        {children}
      </body>
    </html>
  );
}
