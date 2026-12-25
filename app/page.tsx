import type { Metadata } from 'next';
import Link from 'next/link';
import { Closing } from '@/components/Closing';
import { Film } from '@/components/Film';
import { Gallery } from '@/components/Gallery';
import { Hero } from '@/components/Hero';
import { Page } from '@/components/Page';
import { Path } from '@/components/Path';
import { Portrait } from '@/components/Portrait';
import { Skills } from '@/components/Skills';
import { Spectrum } from '@/components/Spectrum';
import { profile } from '@/content/profile';
import { site } from '@/content/site';
import { projects } from '@/lib/projects';
import { linesOf } from '@/lib/spectrum';
import css from './page.module.css';

export const metadata: Metadata = { alternates: { canonical: '/' } };

/** Tells search engines who this site is about, with nothing the pages do not say themselves. */
const [city, region] = profile.location.split(', ');
const person = JSON.stringify({
  '@context': 'https://schema.org', '@type': 'Person',
  name: profile.name, alternateName: profile.nickname, jobTitle: profile.role, description: profile.headline,
  url: site.origin, image: `${site.origin}/portrait.webp`, sameAs: [profile.github],
  address: { '@type': 'PostalAddress', addressLocality: city, addressRegion: region, addressCountry: 'ID' },
  worksFor: { '@type': 'Organization', name: profile.company },
  affiliation: { '@type': 'CollegeOrUniversity', name: 'Universitas Pamulang' },
  knowsAbout: profile.expertise.flatMap(({ tools }) => tools),
}).replaceAll('<', '\\u003c');

/** Which projects use a technology, keyed by its name in the spectrum. */
const uses: Record<string, { slug: string; name: string }[]> = {};
for (const { slug, name, stack } of projects) for (const line of linesOf(stack)) (uses[line.name] ??= []).push({ slug, name });

export default function Home() {
  return (
    <Page>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: person }} />
      <main id="isi">
        <Film>
          <Hero />
          <Skills />
        </Film>
        <Spectrum uses={uses} />
        <Portrait
          alt={`Potret hitam putih ${profile.name} mengenakan jaket kulit`}
          aside={
            <>
              <h3>Pengalaman dan pendidikan</h3>
              <ul>{profile.experience.map(({ role, place, detail }) => <li key={role}><h4>{role}</h4><p>{place}</p><p>{detail}</p></li>)}</ul>
            </>
          }
        >
          <h2 id="tentang-judul" className="t2">Saya {profile.name}, biasa dipanggil {profile.nickname}</h2>
          <p>Saya menggabungkan rekayasa perangkat lunak dengan AI yang bisa dipakai sehari-hari. Sekarang saya mengerjakan alur kerja model bahasa dan platform web untuk {profile.company}.</p>
          <p>Saya berbasis di {city}, {region}. Kode semua proyek di halaman ini terbuka di GitHub.</p>
          <Link className="btn btn-line" href="/about">Selengkapnya tentang saya</Link>
        </Portrait>
        <Gallery projects={projects} />
        <section className={css.process} aria-labelledby="cara-kerja">
          <div className={css.processHead}>
            <h2 id="cara-kerja" className="t1">Cara saya bekerja</h2>
            <p className="lead">Satu ide melewati empat tahap sebelum dirilis. Garis yang jatuh keluar adalah hal yang saya tahan di tahap itu.</p>
          </div>
          <Path steps={profile.process} label="Empat tahap kerja" />
        </section>
      </main>
      <Closing form />
    </Page>
  );
}
