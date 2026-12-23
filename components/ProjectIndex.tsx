'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { getLook, type Project } from '@/lib/projects';
import { fieldStyle } from './ProjectPanel';

function Picture({ slug, sizes }: { slug: string; sizes: string }) {
  const { image } = getLook(slug);
  return <span className={`pick pick-${slug}`} style={fieldStyle(slug)}>{image && <Image src={image.src} width={image.width} height={image.height} alt="" sizes={sizes} />}</span>;
}

/** Every project gets the same row. Edit the list in lib/projects.ts. */
export function ProjectIndex({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [last, setLast] = useState(0);
  const float = useRef<HTMLDivElement>(null);
  const goal = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const el = float.current;
    if (active === null || !el) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let { x, y } = goal.current, frame = 0;
    const px = Number(el.dataset.x), py = Number(el.dataset.y);
    if (el.dataset.x && !Number.isNaN(px)) { x = px; y = py; }
    const move = () => {
      const k = still ? 1 : 0.13, dx = goal.current.x - x;
      x += dx * k; y += (goal.current.y - y) * k;
      el.dataset.x = String(x); el.dataset.y = String(y);
      el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${still ? 0 : Math.max(-7, Math.min(7, dx * 0.05))}deg)`;
      frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [active]);

  return (
    <div className="index" onPointerMove={(e) => { goal.current = { x: e.clientX, y: e.clientY }; }} onPointerLeave={() => { setActive(null); if (float.current) delete float.current.dataset.x; }}>
      <ul>
        {projects.map((p, i) => (
          <li key={p.slug} onPointerEnter={(e) => { goal.current = { x: e.clientX, y: e.clientY }; if (e.pointerType === 'mouse') { setActive(i); setLast(i); } }}>
            <Link href={`/projects/${p.slug}`}>
              <Picture slug={p.slug} sizes="96px" />
              <h3>{p.name}</h3>
              <p>{p.stack.slice(0, 3).join(', ')}</p>
            </Link>
          </li>
        ))}
      </ul>
      <div ref={float} className="float" data-on={active !== null} aria-hidden="true">
        <div style={{ transform: `translateY(${(-100 * last) / projects.length}%)` }}>
          {projects.map((p) => <Picture key={p.slug} slug={p.slug} sizes="380px" />)}
        </div>
      </div>
    </div>
  );
}
