import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { profile } from '@/content/profile';

export const metadata: Metadata = { title: 'Tentang', description: `${profile.name}, ${profile.role} di Tangerang.` };

const steps = [
  { title: 'Petakan alur data', detail: 'Saya tentukan data yang perlu dikirim ke model. Di OpenCode, misalnya, gambar dan hasil pemanggilan alat bisa sama pentingnya dengan teks.' },
  { title: 'Tentukan batas AI', detail: 'Model bahasa dipakai untuk tugas yang cocok. Hak akses dan validasi data tetap diatur di backend.' },
  { title: 'Buat prototipe', detail: 'Saya pakai asisten coding untuk mencoba ide, lalu meninjau kodenya dan menghubungkannya ke API.' },
  { title: 'Uji sebelum rilis', detail: 'Saya periksa hasilnya saat data tidak lengkap dan saat API menolak permintaan atau terputus di tengah proses.' },
  { title: 'Beri pengguna kendali', detail: 'Aplikasi menunjukkan kapan ia masih menunggu jawaban dan apa yang bisa dilakukan jika proses terhenti.' },
];

export default function About() {
  return (
    <>
      <Navbar />
      <main>
        <section className="about-top">
          <div className="about-photo"><img src="/portrait.webp" width="1200" height="1800" alt="Tri Puji Antoro mengenakan jaket kulit hitam" /></div>
          <div className="about-copy">
            <h1>{profile.name}</h1>
            <p className="case-lead">Saya {profile.nickname}, membuat aplikasi web dan alat bantu untuk developer yang bekerja dengan agen AI.</p>
            <p>Saya sering memakai agen AI untuk mencoba ide langsung lewat kode. Setelah prototipenya jalan, saya periksa lagi cara aplikasi menyimpan data, menangani kesalahan, dan membatasi akses pengguna.</p>
            <p>Saya juga membuat alat untuk agen yang saya pakai. Salah satunya adalah <Link className="link" href="/projects/opencode-agentrouter">proxy lokal yang menghubungkan OpenCode ke AgentRouter</Link>. Tantangannya ada di riwayat percakapan: gambar dan hasil pemanggilan alat harus tetap terbaca saat format pesan berubah.</p>
            <dl>
              <div><dt>Pekerjaan</dt><dd>{profile.companyRole}, {profile.company}</dd></div>
              <div><dt>Pendidikan</dt><dd>{profile.education}, sedang ditempuh</dd></div>
              <div><dt>Lokasi</dt><dd>{profile.location}</dd></div>
            </dl>
          </div>
        </section>
        <section className="section">
          <div className="section-head"><h2>Cara saya bekerja</h2><p>Saat membuat fitur AI, saya mulai dengan satu pertanyaan: bagian mana dari pekerjaan pengguna yang bisa dibantu oleh model?</p></div>
          <ol className="rows rows-two">
            {steps.map(({ title, detail }) => <li key={title}><h3>{title}</h3><p>{detail}</p></li>)}
          </ol>
        </section>
      </main>
      <Footer />
    </>
  );
}
