'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { clamp } from '@/lib/light/motion';

type Props = { children: ReactNode; className?: string; id?: string; as?: 'div' | 'section' | 'footer'; /** Leaves the element alone, for places without a scroll to follow. */ still?: boolean };

/**
 * Tells CSS where an element is while the page scrolls: `--p` runs from 0, when its top edge enters the screen,
 * to 1, when it reaches the upper quarter. `data-seen` is set once a third of the way in.
 * Without JavaScript neither is set, and the styles show the finished state.
 */
export function Track({ children, className, id, as: Tag = 'div', still = false }: Props) {
  const root = useRef<HTMLDivElement & HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    if (still) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.dataset.seen = ''; return; }
    let raf = 0, near = false;
    const read = () => {
      raf = 0;
      const { top } = el.getBoundingClientRect(), p = clamp((innerHeight - top) / (innerHeight * 0.78));
      el.style.setProperty('--p', p.toFixed(4));
      if (p > 0.34) el.dataset.seen = '';
    };
    const onScroll = () => { if (near) raf ||= requestAnimationFrame(read); };
    const sight = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; read(); }, { rootMargin: '20% 0px' });
    el.dataset.track = ''; read(); sight.observe(el);
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
    return () => { cancelAnimationFrame(raf); sight.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); };
  }, [still]);

  return <Tag ref={root} className={className} id={id}>{children}</Tag>;
}
