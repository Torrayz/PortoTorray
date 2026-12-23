export const dynamic = 'force-dynamic';
import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Archive } from '@/components/Archive';
import { ProjectPanel } from '@/components/ProjectPanel';
import { projects } from '@/lib/projects';
import { getPublicRepos } from '@/lib/github';

export const metadata: Metadata = { title: 'Proyek', description: 'Studi kasus dan repositori publik Tri Puji Antoro.' };

export default async function Projects() {
  const repos = await getPublicRepos();
  return (
    <>
      <Navbar />
      <main>
        <header className="page-head">
          <h1>Proyek</h1>
          <p>Aplikasi web, integrasi AI, dan eksperimen yang saya bangun. Buka salah satunya untuk melihat tujuan, fitur, dan yang masih perlu dikerjakan.</p>
        </header>
        <div className="panels">
          {projects.map((project) => <ProjectPanel key={project.slug} project={project} />)}
        </div>
        <Archive repos={repos} />
      </main>
      <Footer />
    </>
  );
}
