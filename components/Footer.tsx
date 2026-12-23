import Link from 'next/link';
import { profile } from '@/content/profile';

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-lead">
        <h2>Punya aplikasi yang ingin dibangun?</h2>
        <div>
          <p>Ceritakan kebutuhannya, baik aplikasi web baru maupun fitur AI untuk produk yang sudah berjalan.</p>
          <Link href="/contact" className="btn btn-light">Kirim pesan</Link>
        </div>
      </div>
      <div className="footer-base">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <nav aria-label="Navigasi bawah">
          <Link href="/projects">Proyek</Link>
          <Link href="/about">Tentang</Link>
          <Link href="/certificates">Sertifikat</Link>
          <Link href="/contact">Kontak</Link>
          <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        </nav>
      </div>
    </footer>
  );
}
