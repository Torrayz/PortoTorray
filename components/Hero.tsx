import Link from 'next/link';
import { profile } from '@/content/profile';
import { StackCanvas } from './StackCanvas';
import { TechLogoGrid } from './TechLogoGrid';

/** The home story: one application in 3D, taken apart layer by layer while the visitor scrolls. */
export function Hero() {
  return (
    <div className="story">
      <StackCanvas />
      <section className="beat beat-first" data-stage>
        <div className="beat-copy">
          <h1>
            <span className="line"><span>Satu aplikasi,</span></span>{' '}
            <span className="line"><span>dari tampilan</span></span>{' '}
            <span className="line"><span>sampai server.</span></span>
          </h1>
          <p>Saya {profile.name}, membangun aplikasi web dan fitur AI di Tangerang. Gulir untuk membongkar isinya.</p>
          <div className="actions">
            <Link className="btn btn-dark" href="/contact">Hubungi saya</Link>
            <Link className="link" href="#tentang">Kenalan dulu</Link>
          </div>
        </div>
      </section>
      {profile.expertise.map(({ title, heading, summary, logos, also }) => (
        <section className="beat" data-stage key={title} aria-label={title}>
          <div className="beat-copy">
            <h2>{heading}</h2>
            <p>{summary}</p>
            <TechLogoGrid only={logos} />
            <p className="beat-also">Juga {also}</p>
          </div>
        </section>
      ))}
      <section className="beat" data-stage>
        <div className="beat-copy">
          <h2>Dikerjakan utuh, bukan terpisah</h2>
          <p>Saya memegang keempat lapisannya. Perubahan di tampilan bisa langsung saya sambungkan ke API, data, dan servernya.</p>
        </div>
      </section>
    </div>
  );
}
