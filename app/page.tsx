import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { ProjectPanel } from '@/components/ProjectPanel';
import { TechLogoGrid } from '@/components/TechLogoGrid';
import { Footer } from '@/components/Footer';
import { profile } from '@/content/profile';
import { getProject, type Project } from '@/lib/projects';

const featured: { slug: string; wide?: boolean }[] = [
  { slug: 'stryde', wide: true },
  { slug: 'newshub' },
  { slug: 'madura-store' },
  { slug: 'opencode-agentrouter', wide: true },
  { slug: 'idx-screener', wide: true },
];

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <section id="proyek" aria-labelledby="proyek-title">
          <div className="section-head section-head-solo">
            <h2 id="proyek-title">Proyek pilihan</h2>
            <Link className="link" href="/projects">Semua proyek</Link>
          </div>
          <div className="panels">
            {featured.map(({ slug, wide }) => <ProjectPanel key={slug} project={getProject(slug) as Project} wide={wide} />)}
          </div>
        </section>
        <section className="section" id="expertise">
          <div className="section-head">
            <h2>Yang saya kerjakan</h2>
            <p>TypeScript untuk aplikasi web, Python untuk mengolah data dan menguji model.</p>
          </div>
          <ul className="rows">
            {profile.expertise.map(({ title, summary, stack }) => (
              <li key={title}><h3 lang="en">{title}</h3><p>{summary}</p><p>{stack}</p></li>
            ))}
          </ul>
          <TechLogoGrid />
        </section>
        <section className="section about-teaser">
          <h2>{profile.companyRole} di {profile.company}, sambil menyelesaikan S1 Teknik Informatika di UNPAM.</h2>
          <Link className="link" href="/about">Tentang saya</Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
