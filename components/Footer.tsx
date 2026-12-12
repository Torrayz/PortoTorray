import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { profile } from '@/content/profile';
import { Brand } from './Brand';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-lead">
          <div>
            <p className="overline">NEXT PROJECT / LET'S CONNECT</p>
            <h2>Let's make it <em>work.</em></h2>
            <p>Punya ide aplikasi web atau ingin menambahkan fitur AI ke produk yang sudah berjalan?</p>
          </div>
          <Link href="/contact" className="round-link" aria-label="Hubungi Torrayz"><ArrowUpRight size={34} aria-hidden /></Link>
        </div>
        <div className="footer-links">
          <Brand />
          <nav>
            <Link href="/projects">Projects</Link>
            <Link href="/certificates">Certificates</Link>
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
            <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {profile.name} / {profile.nickname}</span>
          <span lang="en">{profile.role}</span>
          <span>Tangerang · Indonesia</span>
        </div>
      </div>
    </footer>
  );
}
