'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** Exposes --p (-1 below the viewport, 0 centred, 1 above) so CSS can move the layers inside. */
export function Parallax({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      const p = (vh / 2 - (r.top + r.height / 2)) / ((vh + r.height) / 2);
      el.style.setProperty('--p', Math.max(-1, Math.min(1, p)).toFixed(4));
    };
    const queue = () => { frame ||= requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); };
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}
