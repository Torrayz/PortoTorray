'use client';

import { useLayoutEffect, useRef } from 'react';
import { clamp } from '@/lib/light/motion';
import css from './Closing.module.css';

/** 241 + 245 + 247: the three lights add up to the colour of the paper. `x` and `y` are shares of the window, `edge` is in rem. */
const LIGHTS = [
  { color: 'rgb(241 0 0)', x: -0.13, y: 0.17, turn: -7, edge: 0 },
  { color: 'rgb(0 245 0)', x: 0.02, y: 0.34, turn: 3, edge: 1.3 },
  { color: 'rgb(0 0 247)', x: 0.14, y: 0.24, turn: 9, edge: 2.6 },
];
/** How the light fades in at the edge of a sheet, over 5.4rem. The paper in the stylesheet uses the same steps. */
const FADE = [[0, 0], [0.14, 0.05], [0.33, 0.22], [0.59, 0.62], [0.82, 0.92], [1, 1]];
const SCALE = 1 / 5; // soft light needs few pixels
const GATHER = 1500; // milliseconds, on the contact page

/**
 * A red, a green and a blue sheet of light slide over each other and add up to white paper.
 * They are added up in a small canvas, because browsers do not agree on blending moving elements.
 * The canvas only covers the plain paper while the light moves; without JavaScript there is just the paper.
 */
export function Sheets({ alone = false }: { /** The sheets come together by themselves instead of following the scroll. */ alone?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const view = canvas.current!, host = view.parentElement!, pen = view.getContext('2d', { alpha: false });
    if (!pen || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // On a slow connection the paper may already be there; leave it.
    if (alone && Number(getComputedStyle(host, '::before').opacity) > 0) return;
    const black = getComputedStyle(host).getPropertyValue('--black');
    let raf = 0, near = alone, start = 0, rem = 16, sheets: HTMLCanvasElement[] = [];

    const cut = () => {
      const { clientWidth: w, clientHeight: h } = host;
      rem = parseFloat(getComputedStyle(document.documentElement).fontSize) * SCALE;
      view.width = Math.ceil(w * SCALE); view.height = Math.ceil(h * SCALE);
      sheets = LIGHTS.map(({ color }) => {
        const sheet = document.createElement('canvas'), brush = sheet.getContext('2d')!;
        sheet.width = Math.ceil(view.width + rem * 6); sheet.height = Math.ceil(view.height + rem * 4);
        const top = brush.createLinearGradient(0, 0, 0, rem * 5.4), side = brush.createLinearGradient(0, 0, sheet.width, 0), edge = (rem * 3) / sheet.width;
        for (const [at, alpha] of FADE) top.addColorStop(at, `rgb(0 0 0 / ${alpha})`);
        side.addColorStop(0, 'transparent'); side.addColorStop(edge, '#000'); side.addColorStop(1 - edge, '#000'); side.addColorStop(1, 'transparent');
        for (const [mode, fill] of [['source-over', color], ['destination-in', top], ['destination-in', side]] as const) {
          brush.globalCompositeOperation = mode; brush.fillStyle = fill; brush.fillRect(0, 0, sheet.width, sheet.height);
        }
        return sheet;
      });
    };
    const fill = (mode: GlobalCompositeOperation, color: string) => { pen.resetTransform(); pen.globalCompositeOperation = mode; pen.fillStyle = color; pen.fillRect(0, 0, view.width, view.height); };
    const draw = (off: number) => {
      view.hidden = off === 0;
      if (view.hidden) return;
      fill('source-over', '#000');
      pen.globalCompositeOperation = 'lighter';
      LIGHTS.forEach(({ x, y, turn, edge }, i) => {
        pen.setTransform(1, 0, 0, 1, view.width / 2 + off * x * innerWidth * SCALE, off * y * innerHeight * SCALE + edge * rem);
        pen.rotate((off * turn * Math.PI) / 180);
        pen.drawImage(sheets[i], -sheets[i].width / 2, 0);
      });
      fill('lighten', black);
    };
    // Complete when the section fills most of the window, or when the page ends before that.
    const away = () => 1 - clamp((innerHeight - host.getBoundingClientRect().top) / Math.min(innerHeight * 0.78, host.clientHeight * 0.94));
    const step = (now: number) => {
      raf = 0;
      if (!alone) { draw(away()); return; }
      start ||= now;
      const left = 1 - clamp((now - start) / GATHER); draw(left < 0.004 ? 0 : left ** 3.2);
      if (left > 0.004) wake();
    };
    const wake = () => { if (near) raf ||= requestAnimationFrame(step); };

    cut(); draw(alone ? 1 : away());
    const size = new ResizeObserver(() => { cut(); if (alone && start) return; wake(); }); size.observe(host);
    const sight = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; wake(); }, { rootMargin: '30% 0px' });
    if (alone) wake(); else { sight.observe(host); addEventListener('scroll', wake, { passive: true }); }
    return () => { cancelAnimationFrame(raf); size.disconnect(); sight.disconnect(); removeEventListener('scroll', wake); };
  }, [alone]);

  return <div className={css.paper} aria-hidden="true"><canvas ref={canvas} hidden /></div>;
}
