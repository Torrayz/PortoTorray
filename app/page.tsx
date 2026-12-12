export const dynamic = 'force-dynamic';

import Link from 'next/link';
import { ArrowUpRight, Code2, Database, Terminal, BrainCircuit } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { Reveal } from '@/components/Reveal';
import { ProjectGallery } from '@/components/ProjectGallery';
import { Process } from '@/components/Process';
import { Archive } from '@/components/Archive';
import { Certificates } from '@/components/Certificates';
import { Footer } from '@/components/Footer';
import { TechLogoGrid } from '@/components/TechLogoGrid';
import { profile } from '@/content/profile';
import { getPublicRepos } from '@/lib/github';
import { getPublishedCredentials } from '@/lib/supabase';

const icons = { cpu: BrainCircuit, code: Code2, database: Database, terminal: Terminal };

export default async function Home() {
  const [repos, credentials] = await Promise.all([getPublicRepos(), getPublishedCredentials()]);

  return (
    <>
      <Navbar />
      <main>
        <Hero repoCount={repos.length} />
        <section className="work-section" id="work">
          <div className="container">
            <Reveal className="work-intro">
              <div>
                <span className="overline">01 / Proyek pilihan</span>
                <h2>Project <em>Showcase.</em></h2>
              </div>
              <Link href="/projects" className="text-link">
                Semua proyek <ArrowUpRight size={17} aria-hidden />
              </Link>
            </Reveal>
            <ProjectGallery featured />
          </div>
        </section>
        <section className="expertise-section" id="expertise">
          <div className="container expertise-layout">
            <Reveal className="section-heading expertise-intro">
              <span className="overline">02 / Keahlian</span>
              <h2>Skills <em>&amp; tools.</em></h2>
              <p>Saya memakai TypeScript untuk aplikasi web dan Python untuk mengolah data serta menguji model.</p>
              <Link href="/about" className="text-link">
                Latar belakang saya <ArrowUpRight size={17} aria-hidden />
              </Link>
            </Reveal>
            <div className="expertise-list">
              {profile.expertise.map(({ title, summary, stack, icon }, index) => {
                const Icon = icons[icon];
                return (
                  <Reveal key={title} delay={index * 0.07}>
                    <article className="expertise-item">
                      <Icon size={24} aria-hidden />
                      <div>
                        <h3>{title}</h3>
                        <p>{summary}</p>
                        <p className="expertise-stack">{stack}</p>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
            <Reveal className="expertise-tools">
              <h3>Tool yang saya pakai</h3>
              <TechLogoGrid />
            </Reveal>
          </div>
        </section>
        <Process />
        <Certificates items={credentials} compact />
        <Archive repos={repos} />
      </main>
      <Footer />
    </>
  );
}
