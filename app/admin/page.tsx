import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import { AdminCerts } from '@/components/AdminCerts';

export const metadata: Metadata = { title: 'Owner studio', robots: { index: false, follow: false } };

export default function AdminPage() {
  return (
    <>
      <Navbar />
      <main>
        <header className="page-head">
          <h1>Kelola sertifikat</h1>
          <p>Data hanya bisa dibaca dan diubah setelah akun Supabase terautentikasi sebagai pemilik.</p>
        </header>
        <div className="section section-flush"><AdminCerts /></div>
      </main>
    </>
  );
}
