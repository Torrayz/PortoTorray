import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Closing } from '@/components/Closing';
import { NextProject } from '@/components/Gallery';
import { Opening } from '@/components/Opening';
import { Page } from '@/components/Page';
import { Path } from '@/components/Path';
import { Strip } from '@/components/Strip';
import { share } from '@/content/site';
import { getProject, nextProject, projects } from '@/lib/projects';
import css from './page.module.css';

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  const { name, summary, slug, image } = project;
  return {
    title: name, description: summary, alternates: { canonical: `/projects/${slug}` },
    openGraph: { ...share, title: `${name} | Torrayz`, description: summary, url: `/projects/${slug}`, type: 'article', ...(image && { images: [{ url: image.src, width: image.width, height: image.height, alt: image.alt }] }) },
  };
}

export default async function Case({ params }: Params) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const { problem, solution, path, decisions, detail, contribution, status, next, stack, category, year } = project;
  return (
    <Page>
      <main id="isi">
        <Opening project={project} />

        <section className={css.story} aria-label="Masalah dan solusi">
          <h2 className="t3">Masalah</h2>
          <p className={css.problem}>{problem}</p>
          <h2 className="t3">Solusi</h2>
          <p className={css.solution}>{solution}</p>
        </section>

        <section className={css.path} aria-labelledby="arsitektur">
          <div className={css.pathHead}>
            <h2 id="arsitektur" className="t1">{path.title}</h2>
            <p className="lead">Garis putih adalah yang diteruskan. Garis yang jatuh adalah yang ditahan sistem.</p>
          </div>
          <Path steps={path.steps} label={path.title} />
        </section>

        <section className={css.decisions} aria-labelledby="keputusan">
          <h2 id="keputusan" className="t2">Keputusan teknis</h2>
          <ul>
            {decisions.map(({ title, detail: text }) => <li key={title}><h3 className="t3">{title}</h3><p>{text}</p></li>)}
          </ul>
        </section>

        {detail && (
          <figure className={css.detail}>
            <Image src={detail.src} alt={detail.alt} width={detail.width} height={detail.height} sizes="(min-width: 60rem) 72vw, 100vw" quality={82} />
            {detail.note && <figcaption>{detail.note}</figcaption>}
          </figure>
        )}

        <section className={css.facts} aria-label="Ringkasan proyek">
          <div><h2 className="t3">Yang saya kerjakan</h2><p>{contribution}</p></div>
          <div><h2 className="t3">Keadaan sekarang</h2><p>{status}</p></div>
          <div><h2 className="t3">Rencana berikutnya</h2><ul>{next.map((plan) => <li key={plan}>{plan}</li>)}</ul></div>
          <div><h2 className="t3">Jenis dan tahun</h2><p>{category}, {year}</p></div>
        </section>

        <Strip stack={stack} title="Teknologi yang dipakai" />

        <NextProject project={nextProject(project.slug)} />
      </main>
      <Closing />
    </Page>
  );
}
