import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import { ContactForm } from '@/components/ContactForm';
import { profile } from '@/content/profile';

export const metadata: Metadata = { title: 'Kontak', description: 'Hubungi Tri Puji Antoro soal proyek, kerja sama, atau diskusi teknis.' };

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main className="contact">
        <div className="contact-copy">
          <h1>Ceritakan proyeknya</h1>
          <p>Kebutuhan aplikasi, pertanyaan teknis, atau peluang kerja sama, semuanya bisa dikirim lewat formulir ini.</p>
          <dl>
            <div><dt>Lokasi</dt><dd>{profile.location}</dd></div>
            <div><dt>GitHub</dt><dd><a className="link" href={profile.github} target="_blank" rel="noopener noreferrer">github.com/Torrayz</a></dd></div>
          </dl>
        </div>
        <ContactForm />
      </main>
    </>
  );
}
