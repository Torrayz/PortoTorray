export const dynamic='force-dynamic';
import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Archive } from '@/components/Archive';
import { ProjectGallery } from '@/components/ProjectGallery';
import { getPublicRepos } from '@/lib/github';

export const metadata: Metadata = { title: 'Projects' };

export default async function Projects() {
  const repos = await getPublicRepos();
  return (
    <>
      <Navbar />
      <main className="inner-page">
        <section className="container inner-hero">
          <span className="overline">Work / Engineering notes</span>
          <h1>Projects, <em>in context.</em></h1>
          <p>Catatan tentang integrasi AI dan aplikasi web yang saya bangun, beserta repositori publiknya di GitHub.</p>
        </section>
        <section className="container inner-selected">
          <h2 className="overline">Studi kasus pilihan</h2>
          <ProjectGallery />
        </section>
        <Archive repos={repos} />
      </main>
      <Footer />
    </>
  );
}
