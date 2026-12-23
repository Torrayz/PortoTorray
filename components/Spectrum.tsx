'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { bands, lines, position } from '@/lib/spectrum';
import css from './Spectrum.module.css';

type Use = { slug: string; name: string };

/** All technologies as one emission spectrum. Pointing at a name lights its line and shows where it is used. */
export function Spectrum({ uses }: { uses: Record<string, Use[]> }) {
  const [active, setActive] = useState<string | null>(null);
  const chosen = lines.find((l) => l.name === active), shown = chosen ? uses[chosen.name] ?? [] : [];

  return (
    <section className={css.root} aria-labelledby="teknologi" onPointerLeave={() => setActive(null)}>
      <div className={css.head}>
        <h2 id="teknologi" className="t1">Spektrum kerja saya</h2>
        <p className="lead">Setiap teknologi punya satu garis. Merah untuk yang dilihat pengunjung, ungu untuk AI, dan di antaranya semua yang menghubungkan keduanya. Makin tebal garisnya, makin banyak proyek yang memakainya.</p>
      </div>
      <div className={css.band} data-active={active ? '' : undefined} aria-hidden="true">
        {lines.map((line) => (
          <i key={line.name} data-on={line.name === active || undefined} style={{ '--x': position(line.nm), '--c': line.color, '--n': uses[line.name]?.length ?? 0 }} />
        ))}
      </div>
      <div className={css.groups}>
        {bands.map((band) => (
          <div key={band.id}>
            <h3>{band.name}</h3>
            <ul>
              {lines.filter((l) => l.band === band.id).map((line) => (
                <li key={line.name}>
                  <button
                    type="button" style={{ '--c': line.color }} aria-pressed={line.name === active}
                    onPointerEnter={(e) => { if (e.pointerType === 'mouse') setActive(line.name); }} onFocus={() => setActive(line.name)}
                    onClick={() => setActive(line.name)}
                  >
                    {line.logo ? <Image src={`/skill-logos/${line.logo}.svg`} alt="" width={22} height={22} data-logo={line.logo} /> : <i aria-hidden="true" />}
                    {line.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className={css.where} role="status">
        {chosen
          ? shown.length
            ? <>{chosen.name} dipakai di {shown.map((p, i) => <span key={p.slug}>{i > 0 && (i === shown.length - 1 ? ' dan ' : ', ')}<Link className="link" href={`/projects/${p.slug}`}>{p.name}</Link></span>)}.</>
            : <>{chosen.name} saya pakai di luar proyek yang tampil di sini.</>
          : 'Pilih satu teknologi untuk melihat proyek yang memakainya.'}
      </p>
    </section>
  );
}
