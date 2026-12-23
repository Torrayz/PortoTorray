import Link from 'next/link';
import { profile } from '@/content/profile';
import css from './Hero.module.css';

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
          <Link className="link" href="/contact">Hubungi saya</Link>
        </div>
      </div>
      <p className={css.hint} aria-hidden="true">
        <span>Gerakkan kursor, cahayanya ikut berputar.</span>
        <span>Geser ke samping, cahayanya ikut berputar.</span>
      </p>
    </header>
  );
}
