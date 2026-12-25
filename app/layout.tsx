import type { Metadata, Viewport } from 'next';
import { TikTok_Sans } from 'next/font/google';
import { Nav } from '@/components/Nav';
import { AboutPanel, MenuSheet, SkillsPanel, WorkPanel } from '@/components/NavSheets';
import { SmoothScroll } from '@/components/SmoothScroll';
import { profile } from '@/content/profile';
import { share, site } from '@/content/site';
import './globals.css';

const sans = TikTok_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--sans', display: 'swap', fallback: ['Sans early', 'system-ui', 'sans-serif'] });
const title = `${profile.name} (${profile.nickname}), ${profile.role}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.origin),
  title: { default: title, template: '%s | Torrayz' },
  description: profile.headline,
  authors: [{ name: profile.name, url: profile.github }],
  keywords: [profile.name, profile.nickname, 'AI Application Engineer', 'LLM Integration', 'Full-Stack Engineer', 'Next.js', 'TypeScript', 'Python', 'Tangerang'],
  // Title and description of a shared link come from the page itself.
  openGraph: { ...share, type: 'website' },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#040607', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={sans.variable}>
      <body>
        <a className="skip" href="#isi">Langsung ke isi</a>
        <SmoothScroll />
        <Nav panels={{ keahlian: <SkillsPanel />, tentang: <AboutPanel />, karya: <WorkPanel /> }} sheet={<MenuSheet />} />
        {children}
      </body>
    </html>
  );
}
