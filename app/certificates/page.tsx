import type { Metadata } from 'next';
import Link from 'next/link';
import { Certificates } from '@/components/Certificates';
import { Closing } from '@/components/Closing';
import { Page } from '@/components/Page';
import { getPublishedCredentials } from '@/lib/supabase';
import css from '../projects/page.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Sertifikat', description: 'Sertifikat yang dipublikasikan oleh Tri Puji Antoro.', alternates: { canonical: '/certificates' } };

export default async function CertificatesPage() {
  const items = await getPublishedCredentials();
  return (
    <Page>
      <main id="isi">
        <header className={css.head}>
          <h1 className="giant">Sertifikat</h1>
          <p className="lead">Kacanya menyala setelah dokumennya diperiksa dan dipublikasikan. Dokumen aslinya disimpan secara pribadi. <Link className="link" href="/contact">Tanya detailnya</Link></p>
        </header>
        <Certificates items={items} />
      </main>
      <Closing />
    </Page>
  );
}
