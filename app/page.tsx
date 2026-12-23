import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { Parallax } from '@/components/Parallax';
import { ProjectIndex } from '@/components/ProjectIndex';
import { Footer } from '@/components/Footer';
import { profile } from '@/content/profile';
import { projects } from '@/lib/projects';

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <section className="me" id="tentang">
          <Parallax className="me-photo">
            <div className="me-panel" />
            <img src="/portrait.webp" width="1200" height="1800" loading="lazy" alt="Tri Puji Antoro mengenakan jaket kulit hitam" />
          </Parallax>
          <div className="me-copy">
            <h2>{profile.name}, biasa dipanggil {profile.nickname}</h2>
            <p>Saya menggabungkan rekayasa perangkat lunak dengan AI yang bisa dipakai sehari-hari. Sekarang saya mengerjakan alur kerja model bahasa dan platform web untuk {profile.company}.</p>
            <p>Perusahaan itu saya bangun bersama saudara saya, {profile.partner}. Ia menjabat Direktur, saya {profile.companyRole}. Saya juga sedang menempuh S1 Teknik Informatika di Universitas Pamulang dan meneliti machine learning untuk skripsi.</p>
            <Link className="btn btn-dark" href="/about">Selengkapnya tentang saya</Link>
          </div>
        </section>
        <section className="way">
          <h2>Dari obrolan pertama sampai rilis</h2>
          <ol className="deck">
            {profile.process.map(({ title, detail }) => <li key={title}><h3>{title}</h3><p>{detail}</p></li>)}
          </ol>
        </section>
        <section className="section works">
          <div className="section-head section-head-solo">
            <h2>Proyek</h2>
            <Link className="link" href="/projects">Lihat semua dengan detail</Link>
          </div>
          <ProjectIndex projects={projects} />
        </section>
      </main>
      <Footer />
    </>
  );
}
