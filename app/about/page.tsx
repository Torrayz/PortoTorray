import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, MapPin, BriefcaseBusiness, GraduationCap } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Avatar } from '@/components/Avatar';
import { Reveal } from '@/components/Reveal';
import { profile } from '@/content/profile';

export const metadata: Metadata = { title: `About ${profile.name}` };

const principles = [
  { n: '01', title: 'Tentukan batas AI', detail: 'Pilih tugas yang cocok untuk model bahasa. Untuk hak akses dan validasi data, gunakan aturan di backend.' },
  { n: '02', title: 'Periksa hasilnya', detail: 'Uji dengan contoh yang hasilnya sudah diketahui, termasuk saat data tidak lengkap atau API gagal merespons.' },
  { n: '03', title: 'Beri pengguna kendali', detail: 'Tunjukkan kapan aplikasi masih menunggu jawaban dan apa yang bisa dilakukan jika proses terhenti.' },
];

export default function About() {
  return (
    <>
      <Navbar />
      <main className="inner-page">
        <section className="container inner-hero">
          <span className="overline">About / {profile.nickname}</span>
          <h1>Tri Puji <em>Antoro.</em></h1>
          <p>
            Saya {profile.nickname}, <span lang="en">{profile.role}</span> di Tangerang.
            Saya membuat aplikasi web dan alat bantu untuk developer yang bekerja dengan agen AI.
          </p>
        </section>
        <section className="container about-profile">
          <Reveal><Avatar /></Reveal>
          <Reveal className="about-profile-copy">
            <span className="overline">Cara saya bekerja</span>
            <h2>Coding dengan <em>AI.</em></h2>
            <p>
              Saya sering memakai agen AI untuk mencoba ide langsung lewat kode.
              Setelah prototipenya jalan, saya periksa lagi cara aplikasi menyimpan data,
              menangani kesalahan, dan membatasi akses pengguna.
            </p>
            <p>
              Saya juga membuat alat untuk agen yang saya pakai. Salah satunya adalah proxy lokal
              yang menghubungkan OpenCode ke AgentRouter. Tantangannya ada di riwayat percakapan:
              gambar dan hasil pemanggilan alat harus tetap terbaca saat format pesan berubah.
            </p>
            <p>
              Di {profile.company}, saya berperan sebagai {profile.companyRole}.
              Saya juga sedang menempuh {profile.education} dan mempelajari penerapan machine learning.
            </p>
            <div className="about-meta">
              <span><MapPin size={16} aria-hidden />{profile.location}</span>
              <span><GraduationCap size={16} aria-hidden />Universitas Pamulang</span>
              <span><BriefcaseBusiness size={16} aria-hidden />{profile.companyRole}</span>
            </div>
            <Link href="/contact" className="btn btn-dark">Diskusikan proyek <ArrowUpRight size={18} aria-hidden /></Link>
          </Reveal>
        </section>
        <section className="container about-principles">
          <Reveal>
            <span className="overline">Prinsip kerja</span>
            <h2>Merancang fitur AI.</h2>
          </Reveal>
          <div className="principles-grid">
            {principles.map(({ n, title, detail }) => (
              <Reveal key={n}>
                <article><span>{n}</span><h3>{title}</h3><p>{detail}</p></article>
              </Reveal>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
