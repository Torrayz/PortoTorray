import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { fieldStyle } from '@/components/ProjectPanel';
import { RequestFlow } from '@/components/RequestFlow';
import { getLook, getProject, projects } from '@/lib/projects';

type Params = { params: Promise<{ slug: string }> };

const catalogue = [
  ['oxford-classic', 'Oxford Classic'], ['air-lite', 'Air Lite'], ['derby-elite', 'Derby Elite'], ['canvas-low', 'Canvas Low'],
];

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const project = getProject((await params).slug);
  return { title: project?.name ?? 'Proyek', description: project?.summary };
}

export default async function Detail({ params }: Params) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const { image } = getLook(project.slug);
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  return (
    <>
      <div className={`case-top case-${project.slug}`} style={fieldStyle(project.slug)}>
        <Navbar />
        <header className="case-head">
          <h1>{project.name}</h1>
          <div>
            <p className="case-line">{project.headline}</p>
            <p>{project.stack.join(', ')}. {project.year}.</p>
            <div className="actions">
              {project.live && <a className="btn btn-field" href={project.live} target="_blank" rel="noopener noreferrer">Buka situs</a>}
              <a className={project.live ? 'link' : 'btn btn-field'} href={project.repo} target="_blank" rel="noopener noreferrer">Kode di GitHub</a>
            </div>
          </div>
        </header>
        <div className="case-art">
          {image
            ? <Image src={image.src} width={image.width} height={image.height} alt={image.alt} sizes="100vw" priority />
            : <RequestFlow />}
        </div>
      </div>
      <main className="section case-body">
        <section><h2>Tujuan</h2><p className="case-lead">{project.objective}</p></section>
        <section>
          <h2>Pengerjaan</h2>
          <div>
            <p>{project.contribution}</p>
            <ul>{project.highlights.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </section>
        {project.slug === 'stryde' && (
          <div className="catalogue">
            {catalogue.map(([file, name]) => (
              <figure key={file}><Image src={`/work/stryde-${file}.webp`} width={900} height={900} alt="" sizes="(max-width: 800px) 50vw, 25vw" /><figcaption>{name}</figcaption></figure>
            ))}
          </div>
        )}
        <section><h2>Berikutnya</h2><ul>{project.nextSteps.map((x) => <li key={x}>{x}</li>)}</ul></section>
      </main>
      <Link className="next-case" href={`/projects/${next.slug}`} style={fieldStyle(next.slug)}>
        <span>Proyek berikutnya</span><strong>{next.name}</strong>
      </Link>
      <Footer />
    </>
  );
}
