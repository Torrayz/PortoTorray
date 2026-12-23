import type { Metadata } from 'next';
import { Archive } from '@/components/Archive';
import { Closing } from '@/components/Closing';
import { Index } from '@/components/Index';
import { Page } from '@/components/Page';
import { projects } from '@/lib/projects';
import css from './page.module.css';

export const metadata: Metadata = {
  title: 'Karya', alternates: { canonical: '/projects' },
  description: 'Aplikasi web, integrasi AI, dan eksperimen Tri Puji Antoro, lengkap dengan masalah, solusi, dan arsitekturnya.',
};

export default function Projects() {
  return (
    <Page>
      <main id="isi">
        <header className={css.head}>
          <h1 className="giant">Karya</h1>
          <p className="lead">Garis di tiap baris adalah teknologi yang membentuknya, dari tampilan di sisi merah sampai AI di sisi ungu.</p>
        </header>
        <Index projects={projects} />
        <Archive />
      </main>
      <Closing />
    </Page>
  );
}
