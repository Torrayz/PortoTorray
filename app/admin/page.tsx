import type { Metadata } from 'next';
import { AdminCerts } from '@/components/AdminCerts';
import { Page } from '@/components/Page';
import css from '../projects/page.module.css';

export const metadata: Metadata = { title: 'Kelola sertifikat', robots: { index: false, follow: false } };

export default function Admin() {
  return (
    <Page>
      <main id="isi">
        <header className={css.head}>
          <h1 className="t1">Kelola sertifikat</h1>
          <p className="lead">Halaman ini hanya untuk pemilik situs. Data baru terbuka setelah akunmu dikenali.</p>
        </header>
        <div className={css.body}><AdminCerts /></div>
      </main>
    </Page>
  );
}
