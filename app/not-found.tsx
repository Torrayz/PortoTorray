import type { Metadata } from 'next';
import Link from 'next/link';
import { Page } from '@/components/Page';
import css from './not-found.module.css';

export const metadata: Metadata = { title: 'Halaman tidak ditemukan' };

export default function NotFound() {
  return (
    <Page>
      <main id="isi" className={css.lost}>
        <h1 className="t1">Di sini gelap</h1>
        <p className="lead">Halaman ini tidak ada, atau alamatnya sudah berubah.</p>
        <Link className="btn" href="/">Kembali ke beranda</Link>
      </main>
    </Page>
  );
}
