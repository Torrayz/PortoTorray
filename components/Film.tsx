'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { SEEN, isForced, visit } from '@/lib/light/motion';
import css from './Film.module.css';

type Mode = 'waiting' | 'live' | 'still';

const LESS_MOTION = '(prefers-reduced-motion: reduce)';
const onSetting = (tell: () => void) => { const query = matchMedia(LESS_MOTION); query.addEventListener('change', tell); return () => query.removeEventListener('change', tell); };
const isCalm = () => matchMedia(LESS_MOTION).matches && !isForced();

/**
 * The stage behind the opening and the four skills. The text is ordinary HTML that scrolls on top;
 * this component only tells the light where the reader is. Without WebGL2, on very slow devices,
 * or with reduced motion, it shows still images made by the same renderer.
 */
export function Film({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  /** The visitor asked for less motion. This may change while the page is open. */
  const calm = useSyncExternalStore(onSetting, isCalm, () => false);
  const [light, setLight] = useState<Mode>('waiting'), mode = calm ? 'still' : light;
  const [stop, setStop] = useState(0);

  useEffect(() => {
    const host = root.current!, stops = Array.from(host.querySelectorAll<HTMLElement>('[data-stop]'));
    const force = isForced();
    let stage: import('@/lib/light/stage').LightStage | undefined, closed = false, frame = 0, live = false, wanted = 0;

    // The text of a stop shows as far as the camera has come. With still images there is no camera, so it goes by the page.
    const show = (progress: number) => stops.forEach((el, i) => el.style.setProperty('--near', String(Math.max(0, 1 - Math.max(0, Math.abs(progress - i) - 0.06) * 2.6).toFixed(3))));

    // Where the reader is: 0 at the opening, 1 to 4 while a skill is held on screen, fractions in between.
    const read = () => {
      frame = 0;
      const vh = innerHeight, y = scrollY;
      const at = stops.map((el, i) => {
        const top = el.getBoundingClientRect().top + y;
        return i === 0 ? { from: top, to: top + vh * 0.04 } : { from: top - vh * 0.3, to: top + el.offsetHeight - vh };
      });
      let progress = 0;
      for (let i = 1; i < at.length; i++) {
        if (y >= at[i].from) { progress = i; continue; }
        if (y > at[i - 1].to) progress = i - 1 + (y - at[i - 1].to) / (at[i].from - at[i - 1].to);
        break;
      }
      wanted = progress;
      stage?.setProgress(progress);
      setStop(Math.round(progress));
      if (!live) show(progress);
    };
    const onScroll = () => { frame ||= requestAnimationFrame(read); };
    read();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);

    const setLamp = (value: number) => {
      stage?.setLamp(value);
      if (slider.current) { slider.current.value = String(Math.round(value * 100)); slider.current.style.setProperty('--at', String(value)); }
    };
    // The first turn of the lamp retires the hint that asks for it.
    const used = () => { host.dataset.used = ''; };
    const input = slider.current!, onInput = () => { setLamp(Number(input.value) / 100); used(); };
    input.addEventListener('input', onInput);
    // The upper right corner of every paragraph while its stop is held, from -1 to 1. It depends on the screen, the font and the text.
    const measure = () => stage?.setCorners(stops.map((el) => {
      const lead = el.querySelector('.lead'), text = lead?.parentElement; if (!lead || !text) return undefined;
      const { right, top } = lead.getBoundingClientRect(), fromBottom = text.getBoundingClientRect().bottom - top + (parseFloat(getComputedStyle(text).bottom) || 0);
      return [(right / innerWidth) * 2 - 1, (fromBottom / canvas.current!.clientHeight) * 2 - 1];
    }));

    // The lamp follows the pointer; on touch it follows a sideways drag, so vertical swipes still scroll.
    let grab: { x: number; lamp: number } | null = null, travel = 0;
    const onMove = (event: PointerEvent) => {
      if (event.target === input) return;
      if (event.pointerType !== 'touch') { setLamp((event.clientX / innerWidth) * 2 - 1); travel += Math.abs(event.movementX); if (travel > innerWidth * 0.4) used(); }
      else if (grab) { if (Math.abs(event.clientX - grab.x) > 24) used(); setLamp(Math.min(Math.max(grab.lamp + ((event.clientX - grab.x) / innerWidth) * 2.4, -1), 1)); }
    };
    const onDown = (event: PointerEvent) => { if (event.pointerType === 'touch') grab = { x: event.clientX, lamp: Number(input.value) / 100 }; };
    const onUp = () => { grab = null; };
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerdown', onDown);
    addEventListener('pointerup', onUp);
    addEventListener('pointercancel', onUp);

    let sight: IntersectionObserver | undefined, size: ResizeObserver | undefined;
    if (!calm && !isCalm()) {
      const opening = scrollY < innerHeight * 0.4 && !visit.has(SEEN);
      void import('@/lib/light/stage').then(({ LightStage }) => {
        if (closed) return;
        stage = new LightStage(canvas.current!, {
          opening, force, onTravel: show,
          onLive: () => { live = true; setLight('live'); visit.note(SEEN); },
          onFail: () => { live = false; show(wanted); setLight('still'); },
        });
        read(); measure();
        void stage.start(); void document.fonts.ready.then(measure);
        sight = new IntersectionObserver(([entry]) => stage?.setVisible(entry.isIntersecting));
        sight.observe(host);
        size = new ResizeObserver(() => { stage?.resize(); measure(); });
        size.observe(canvas.current!);
      });
    }
    return () => {
      closed = true; setLight('waiting'); cancelAnimationFrame(frame); stage?.stop(); sight?.disconnect(); size?.disconnect();
      removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll);
      input.removeEventListener('input', onInput); host.removeEventListener('pointermove', onMove); host.removeEventListener('pointerdown', onDown);
      removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp);
    };
  }, [calm]);

  return (
    <div ref={root} className={css.film} data-mode={mode}>
      <div className={css.stage}>
        {mode === 'still' && ['kata', 'o', 'a', 'y', 'z'].map((name, i) => (
          <picture key={name} data-shown={i === stop || undefined}>
            <source media="(max-aspect-ratio: 86/100)" srcSet={`/cahaya/${name}-tegak.webp`} />
            <img src={`/cahaya/${name}.webp`} alt="" loading={i === 0 ? 'eager' : 'lazy'} />
          </picture>
        ))}
        {/* A canvas that has let go of the graphics card cannot be used again, so every start gets its own. */}
        <canvas key={calm ? 'calm' : 'live'} ref={canvas} aria-hidden="true" />
      </div>
      <div className={css.text}>{children}</div>
      <div className={css.lamp} data-shown={stop === 0 || undefined}>
        <label htmlFor="arah-cahaya">Arah cahaya</label>
        <input ref={slider} id="arah-cahaya" type="range" min={-100} max={100} step={4} defaultValue={48} tabIndex={mode === 'live' && stop === 0 ? 0 : -1} />
      </div>
      <noscript><style>{`.${css.stage}{background:url(/cahaya/kata.webp) center/cover}`}</style></noscript>
    </div>
  );
}
