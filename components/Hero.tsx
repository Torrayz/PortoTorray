import Link from 'next/link';
import { profile } from '@/content/profile';
import css from './Hero.module.css';

/** The first screen answers the first questions: who, what, where, and which four things can be asked for. */
export function Hero() {
  return (
    <header className={css.hero} data-stop>
      <div className={css.name}>
        <h1 className="t1">{profile.name}</h1>
        <p>{profile.role}</p>
      </div>
      <div className={css.intro}>
        <p>{profile.headline}</p>
        <div className={css.actions}>
          <Link className="btn" href="#karya">Lihat karya</Link>
          {/* On wide screens the navigation already offers contact, all the time. */}
          <Link className={`btn btn-line ${css.wide}`} href="/about">Tentang saya</Link>
          <Link className={`btn btn-line ${css.narrow}`} href="/contact">Hubungi saya</Link>
        </div>
      </div>
      <nav className={css.skills} aria-label="Empat keahlian">
        {profile.expertise.map(({ id, title, tools }) => <Link key={id} href={`#${id}`}><strong>{title}</strong><span>{tools.join(', ')}</span></Link>)}
      </nav>
      <p className={css.hint} aria-hidden="true">
        <span>Gerakkan kursor, cahayanya ikut berputar.</span>
        <span>Geser ke samping, cahayanya ikut berputar.</span>
      </p>
    </header>
  );
}
