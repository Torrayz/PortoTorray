'use client';

import { useEffect, useRef } from 'react';
import type { StackScene } from '@/lib/stack-scene';
import { getTheme } from '@/lib/themes';

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** Draws the 3D application behind the surrounding story and moves it with the scroll position. */
export function StackCanvas() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current, story = el?.closest<HTMLElement>('.story');
    if (!el || !story) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;
    let theme = getTheme(root.dataset.theme);
    const stops = Array.from(story.querySelectorAll<HTMLElement>('[data-stage]'));
    let scene: StackScene | undefined, gone = false, frame = 0;

    const onScroll = () => {
      frame = 0;
      const vh = window.innerHeight, mid = vh / 2;
      const centres = stops.map((s) => { const r = s.getBoundingClientRect(); return r.top + r.height / 2; });
      let stage = 0;
      for (let i = 0; i < centres.length - 1; i++) {
        if (centres[i] <= mid) stage = i + clamp((mid - centres[i]) / (centres[i + 1] - centres[i]));
      }
      stops.forEach((s, i) => {
        const off = Math.abs(centres[i] - mid) / vh;
        s.style.setProperty('--show', String(1 - clamp((off - 0.26) / 0.24)));
      });
      const { tints } = theme, i = Math.min(Math.floor(stage), tints.length - 2), f = clamp((stage - i - 0.2) / 0.6);
      story.style.backgroundColor = `rgb(${tints[i].map((c, k) => Math.round(c + (tints[i + 1][k] - c) * f)).join(' ')})`;
      scene?.setStage(stage);
    };
    const queue = () => { frame ||= requestAnimationFrame(onScroll); };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') scene?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    const fit = new ResizeObserver(() => { scene?.resize(el.clientWidth, el.clientHeight); queue(); });
    const recolour = new MutationObserver(() => { theme = getTheme(root.dataset.theme); scene?.setTheme(theme); onScroll(); });
    let visible = true;
    const play = () => (visible && !document.hidden ? scene?.start() : scene?.stop());
    const watch = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; play(); });

    onScroll();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('visibilitychange', play);
    fit.observe(el);
    recolour.observe(root, { attributeFilter: ['data-theme'] });
    import('@/lib/stack-scene')
      .then(({ StackScene }) => {
        if (gone) return;
        scene = new StackScene(el, still);
        scene.setTheme(theme);
        scene.resize(el.clientWidth, el.clientHeight);
        onScroll();
        watch.observe(el);
        el.dataset.ready = 'true';
      })
      .catch(() => { story.dataset.flat = 'true'; });

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', play);
      fit.disconnect(); recolour.disconnect(); watch.disconnect(); scene?.dispose();
    };
  }, []);

  return (
    <div className="stage-track" aria-hidden="true">
      <div className="stage"><canvas ref={canvas} /><img src="/stack.webp" alt="" width="1200" height="1200" loading="lazy" /></div>
    </div>
  );
}
