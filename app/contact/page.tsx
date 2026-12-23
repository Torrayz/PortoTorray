import type { Metadata, Viewport } from 'next';
import { Closing } from '@/components/Closing';
import { Page } from '@/components/Page';
import { profile } from '@/content/profile';

export const metadata: Metadata = { title: 'Kontak', description: `Hubungi ${profile.name} soal proyek, kerja sama, atau diskusi teknis.`, alternates: { canonical: '/contact' } };
/** This page is all paper, so the bar of a phone browser is too. */
export const viewport: Viewport = { themeColor: '#f1f5f7' };

export default function Contact() {
  return <Page><main id="isi"><Closing form page /></main></Page>;
}
