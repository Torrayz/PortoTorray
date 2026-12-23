import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Closing } from '@/components/Closing';
import { Page } from '@/components/Page';
import { profile } from '@/content/profile';
import { projects } from '@/lib/projects';
import { lineOf, linesOf } from '@/lib/spectrum';
import css from './page.module.css';

export const metadata: Metadata = { title: 'Tentang', description: `${profile.name}, ${profile.role} di ${profile.location}.`, alternates: { canonical: '/about' } };

/** Stills of the glass letters, from the same renderer as the home page. */
const letters = ['o', 'a', 'y', 'z'];

/** Projects whose stack shares a technology with this area of work. */
const proofOf = (tools: readonly string[]) => {
  const wanted = new Set(tools.map((tool) => lineOf(tool).name));
  return projects.filter(({ stack }) => linesOf(stack).some((line) => wanted.has(line.name)));
};

export default function About() {
  return (
    <Page>
      <main id="isi">
        <header className={css.head}>
          <div className={css.photo}><Image src="/portrait.webp" width={1200} height={1800} alt={`Potret hitam putih ${profile.name} mengenakan jaket kulit`} sizes="(min-width: 60rem) 46vw, 100vw" loading="eager" fetchPriority="high" quality={82} /></div>
          <div className={css.intro}>
            <h1 className="t1">{profile.name}</h1>
            <p className={css.first}>Saya biasa dipanggil {profile.nickname}. Saya mengerjakan aplikasi web dan fitur AI, dari tampilan sampai server yang menjalankannya.</p>
            <p>Saya sering memakai asisten coding untuk mencoba ide langsung lewat kode. Setelah prototipenya jalan, saya periksa lagi cara aplikasi menyimpan data, menangani kesalahan, dan membatasi akses pengguna.</p>
            <p>Sekarang saya mengerjakan alur kerja model bahasa, pengarahan permintaan ke model yang sesuai, dan platform web untuk {profile.company}.</p>
          </div>
        </header>

        <section className={css.experience} aria-labelledby="pengalaman">
          <h2 id="pengalaman" className="t1">Pengalaman</h2>
          <ul>
            {profile.experience.map(({ role, place, detail }) => (
              <li key={role}><h3 className="t2">{role}</h3><div><p className={css.place}>{place}</p><p>{detail}</p></div></li>
            ))}
          </ul>
        </section>

        <section className={css.fields} aria-labelledby="bidang">
          <h2 id="bidang" className="t1">Bidang yang saya kerjakan</h2>
          <ul>
            {profile.expertise.map(({ title, summary, tools }, i) => {
              const proof = proofOf(tools);
              return (
                <li key={title}>
                  <Image src={`/cahaya/huruf-${letters[i]}.webp`} alt="" width={1280} height={960} sizes="(min-width: 46rem) 50vw, 100vw" quality={82} />
                  <h3 className="t2">{title}</h3>
                  <p>{summary}</p>
                  <p className={css.tools}>{tools.join(', ')}</p>
                  {proof.length > 0 && <p className={css.proof}>Terlihat di {proof.map((project, k) => <span key={project.slug}>{k > 0 && (k === proof.length - 1 ? ' dan ' : ', ')}<Link className="link" href={`/projects/${project.slug}`}>{project.name}</Link></span>)}.</p>}
                </li>
              );
            })}
          </ul>
        </section>

        <section className={css.more} aria-label="Selengkapnya">
          <p className="t2">Kode saya terbuka di <a className="link" href={profile.github} target="_blank" rel="noopener noreferrer">GitHub<span className="sr"> (tab baru)</span></a>. Sertifikat tampil di <Link className="link" href="/certificates">halaman ini</Link> setelah dokumennya diperiksa.</p>
        </section>
      </main>
      <Closing />
    </Page>
  );
}
