export const dynamic = 'force-dynamic';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Certificates } from '@/components/Certificates';
import { getPublishedCredentials } from '@/lib/supabase';

export const metadata: Metadata = { title: 'Sertifikat', description: 'Sertifikat yang dipublikasikan oleh Tri Puji Antoro.' };

export default async function CertificatesPage() {
  const items = await getPublishedCredentials();
  return (
    <>
      <Navbar />
      <main>
        <header className="page-head">
          <h1>Sertifikat</h1>
          <p>Sertifikat ditampilkan di sini setelah dokumennya diperiksa. Dokumen asli disimpan secara privat. <Link className="link" href="/contact">Minta detail</Link></p>
        </header>
        <section className="section section-flush"><Certificates items={items} /></section>
      </main>
      <Footer />
    </>
  );
}
