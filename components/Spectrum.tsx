'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { bands, lines, position } from '@/lib/spectrum';
import css from './Spectrum.module.css';

type Use = { slug: string; name: string };

/** The line closest to a point on the band. */
const lineAt = ({ clientX, currentTarget }: { clientX: number; currentTarget: HTMLElement }) => {
  const box = currentTarget.getBoundingClientRect(), gap = (nm: number) => Math.abs(position(nm) - (clientX - box.left) / box.width);
  return lines.reduce((a, b) => (gap(b.nm) < gap(a.nm) ? b : a)).name;
};

/**
 * All technologies as one emission spectrum. Pointing at a line or at a name lights both and shows where it is used.
 * A click keeps it lit, so the links below stay put; a finger can slide along the band.
 */
export function Spectrum({ uses }: { uses: Record<string, Use[]> }) {
  const [near, setNear] = useState<string | null>(null), [kept, setKept] = useState<string | null>(null), start = useRef(0);
  const active = near ?? kept;
  const keep = (name: string) => { setNear(null); setKept(name === kept ? null : name); }, release = () => { if (kept) setNear(null); };
  const chosen = lines.find((l) => l.name === active), shown = chosen ? uses[chosen.name] ?? [] : [];

  return (
    <section className={css.root} aria-labelledby="teknologi" onPointerLeave={() => setNear(null)}>
      <div className={css.head}>
        <h2 id="teknologi" className="t1">Spektrum kerja saya</h2>
        <p className="lead">Setiap teknologi punya satu garis. Merah untuk yang dilihat pengunjung, ungu untuk AI, dan di antaranya semua yang menghubungkan keduanya. Makin tebal garisnya, makin banyak proyek yang memakainya.</p>
      </div>
      <div
        className={css.band} aria-hidden="true" onPointerLeave={release} onClick={(e) => keep(lineAt(e))} onPointerDown={(e) => { start.current = e.clientX; }}
        onPointerMove={(e) => { if (e.pointerType === 'mouse') setNear(lineAt(e)); else if (Math.abs(e.clientX - start.current) > 12) { setNear(null); setKept(lineAt(e)); } }}
      >
        <div className={css.lines} data-active={active ? '' : undefined}>
          {lines.map((line) => (
            <i key={line.name} data-on={line.name === active || undefined} style={{ '--x': position(line.nm), '--c': line.color, '--n': uses[line.name]?.length ?? 0 }} />
          ))}
        </div>
        {chosen && <span style={{ '--x': position(chosen.nm), '--c': chosen.color }}>{chosen.name}</span>}
      </div>
      <div className={css.groups} onPointerLeave={release}>
        {bands.map((band) => (
          <div key={band.id}>
            <h3>{band.name}</h3>
            <ul>
              {lines.filter((l) => l.band === band.id).map((line) => (
                <li key={line.name}>
                  <button
                    type="button" style={{ '--c': line.color }} aria-pressed={line.name === kept} data-on={line.name === active || undefined}
                    onPointerEnter={(e) => { if (e.pointerType === 'mouse') setNear(line.name); }} onFocus={() => { if (!kept) setNear(line.name); }}
                    onClick={() => keep(line.name)}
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
