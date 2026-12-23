import Link from 'next/link';
import { Navbar } from '@/components/Navbar';

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="page-head not-found">
        <h1>Halaman tidak ditemukan</h1>
        <div><p>Alamatnya mungkin sudah berubah.</p><Link className="btn btn-dark" href="/">Kembali ke beranda</Link></div>
      </main>
    </>
  );
}
