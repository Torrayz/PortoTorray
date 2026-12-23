import Link from 'next/link';
import { profile } from '@/content/profile';

export function Hero() {
  return (
    <section className="hero">
      <p className="hero-word" aria-hidden="true">TORRAYZ</p>
      <img className="hero-photo" src="/portrait.webp" width="1200" height="1800" fetchPriority="high" alt="Tri Puji Antoro mengenakan jaket kulit hitam" />
      <div className="hero-copy">
        <h1>{profile.name}, <span lang="en"><span className="nowrap">Full-Stack</span>{profile.role.slice('Full-Stack'.length)}</span> di Tangerang.</h1>
      </div>
      <div className="hero-side">
        <p>{profile.headline}</p>
        <div className="actions">
          <Link className="btn btn-dark" href="#proyek">Lihat proyek</Link>
          <Link className="link" href="/contact">Hubungi saya</Link>
        </div>
      </div>
    </section>
  );
}
