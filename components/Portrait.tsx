'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { getImageProps } from 'next/image';
import { DIM, Strain, clamp, isForced, visit } from '@/lib/light/motion';
import css from './Portrait.module.css';

/**
 * Scattered light gathers into the portrait while the reader scrolls. The photograph itself is an ordinary image:
 * it is what search engines, screen readers and visitors without WebGL get, and what stays on screen at the end.
 */
export function Portrait({ children, aside, alt }: { children: ReactNode; aside: ReactNode; alt: string }) {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), photo = useRef<HTMLImageElement>(null), hold = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = root.current!, view = canvas.current!, image = photo.current!;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const force = isForced(), coarse = matchMedia('(pointer: coarse)').matches, strain = new Strain(42, 0.7, 0.08);
    let caustic: import('@/lib/light/caustic').Caustic | undefined, closed = false, asked = false, near = false, raf = 0, last = 0, time = 3, calm = 0;
    let drops: { x: number; y: number; age: number; force: number }[] = [], trail = { x: 0, y: 0 };

    const goal = () => {
      // The picture is complete a little after it stands still. Where it scrolls with the page, just before it reaches the top.
      const { top, height } = host.getBoundingClientRect(), vh = innerHeight, held = Math.max(height - hold.current!.offsetHeight, 0);
      return clamp((vh * 0.55 - top) / (vh * 0.5 + held * 0.6));
    };
    const place = () => {
      const a = view.getBoundingClientRect(), b = image.getBoundingClientRect();
      return { x: (b.left - a.left) / a.width, y: (b.top - a.top) / a.height, w: b.width / a.width, h: b.height / a.height };
    };
    const tick = (now: number) => {
      raf = 0;
      if (!caustic || closed || !near) return;
      const gap = last ? now - last : 16, dt = Math.min(gap / 1000, 0.05); last = now;
      if (!force && strain.exceeds(gap)) { visit.note(DIM); end(); return; }
      const to = goal(); calm += (to - calm) * (1 - Math.exp(-dt * 7)); if (Math.abs(to - calm) < 0.0015) calm = to;
      time += dt * 0.9;
      drops = drops.map((d) => ({ ...d, age: d.age + dt })).filter((d) => d.age < 3);
      const still = calm === 1 && drops.length === 0;
      host.dataset.light = still ? 'done' : 'on';
      if (!still) caustic.draw(calm, time, place(), drops, [0.0157, 0.0235, 0.0275]);
      if (!still) raf = requestAnimationFrame(tick);
    };
    const wake = () => { if (!raf && caustic && near && !closed) { last = 0; raf = requestAnimationFrame(tick); } };
    const size = () => {
      const { clientWidth: w, clientHeight: h } = view, scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt((coarse ? 0.7e6 : 1.8e6) / Math.max(w * h, 1)));
      caustic?.resize(Math.max(Math.round(w * scale), 1), Math.max(Math.round(h * scale), 1)); wake();
    };
    const end = () => { closed = true; cancelAnimationFrame(raf); caustic?.dispose(); caustic = undefined; delete host.dataset.light; };

    const sight = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      if (near && !asked) {
        asked = true;
        host.dataset.light = 'wait';
        void import('@/lib/light/caustic').then(async ({ Caustic }) => {
          const made = await Caustic.create(view, image, coarse);
          if (closed) { made.dispose(); return; }
          caustic = made; calm = goal(); size(); observer.observe(view);
        }).catch(end);
      }
      wake();
    }, { rootMargin: '60% 0px' });
    sight.observe(host);
    const observer = new ResizeObserver(size);
    const onMove = (event: PointerEvent) => {
      if (!caustic || calm < 0.98) return;
      const b = image.getBoundingClientRect(), x = (event.clientX - b.left) / b.width, y = (event.clientY - b.top) / b.height;
      if (x < -0.1 || x > 1.1 || y < -0.1 || y > 1.1 || Math.hypot(event.clientX - trail.x, event.clientY - trail.y) < 70) return;
      trail = { x: event.clientX, y: event.clientY };
      drops = [...drops.slice(-3), { x, y, age: 0, force: 1 }]; wake();
    };
    addEventListener('scroll', wake, { passive: true });
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerdown', onMove);
    return () => { end(); sight.disconnect(); observer.disconnect(); removeEventListener('scroll', wake); host.removeEventListener('pointermove', onMove); host.removeEventListener('pointerdown', onMove); };
  }, []);

  const { props: picture } = getImageProps({ src: '/portrait.webp', width: 1200, height: 1800, alt, quality: 82, sizes: '(max-width: 54rem) 100vw, 40vw' });
  return (
    <section ref={root} className={css.root} id="tentang" aria-labelledby="tentang-judul">
      <div ref={hold} className={css.hold}>
        <canvas ref={canvas} aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element -- the same pixels are uploaded to the light renderer */}
        <img ref={photo} {...picture} alt={alt} />
        <div className={css.text}>{children}</div>
        <div className={css.aside}>{aside}</div>
      </div>
    </section>
  );
}
