'use client';

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { DIM, Follower, Strain, clamp, isForced, mix, visit } from '@/lib/light/motion';
import type { Room, View } from '@/lib/light/room';
import { measure, paintWall } from '@/lib/light/wall';
import css from './Hall.module.css';

/** Where the visitor pauses. Lengths are in pane heights, `fill` and `tall` in shares of the screen. */
export type Stop = {
  centre: number;
  width: number;
  /** How much of the screen the `width` may take, and how high a pane may get. */
  fill?: number;
  tall?: number;
  /** Turn of the head to the right, in radians. */
  yaw?: number;
  /** Puts the right edge of what is shown against the page margin instead of centring it. */
  right?: boolean;
};

type Props = {
  children: ReactNode; front?: ReactNode; className?: string; id?: string; labelledBy: string;
  length: number; stops: Stop[];
  /** How far the head turns along the wall on the way to the next stop. */
  glance?: number;
  /** How much the view shifts with the pointer. */
  sway?: number;
  /** Where the horizon sits on the screen, from the top. The floor begins one pane height below it. */
  horizon?: number;
};

/** Must match the media query in Hall.module.css, Gallery.module.css and Opening.module.css. */
const WALK = '(min-width: 60rem) and (min-aspect-ratio: 11/10) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (scripting: enabled)';
/** Height of the eye and of the lit wall in pane heights, focal length in screen heights. */
const EYE = 1.02, HEIGHT = 1.5, FOCAL = 1.56, TALL = 0.473, FILL = 0.875, REST_FRAMES = 40;

/**
 * A dark hall with a wall of light. Children stand on that wall as ordinary HTML in a 3D scene, placed in units of `--u`;
 * WebGL adds the light they throw through hazy air onto the floor. Both use the same camera, which walks as the page scrolls.
 * On small screens, touch devices and with reduced motion the children simply follow the normal page.
 */
export function Hall({ children, front, className, id, labelledBy, length, stops, glance = 0, sway = 0, horizon = 0.2 }: Props) {
  const root = useRef<HTMLElement>(null), world = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), plan = JSON.stringify(stops);

  useLayoutEffect(() => {
    const host = root.current!, scene = world.current!, view = canvas.current!, query = matchMedia(WALK), force = isForced(), stops = JSON.parse(plan) as Stop[];
    const walk = new Follower(0, 8), lampX = new Follower(0.3, 4), lampY = new Follower(0.92, 4), dim = new Follower(0, 7), strain = new Strain(36, 0.75);
    let room: Room | undefined, closed = false, asked = false, near = false, raf = 0, last = 0, rest = 0, unit = 1, focus: [number, number] = [0, length];

    const read = () => {
      const box = host.getBoundingClientRect(), way = Math.max(box.height - innerHeight, 1);
      return clamp(-box.top / way) * (stops.length - 1);
    };
    const reach = ({ width, fill = FILL, tall = TALL }: Stop) => FOCAL / Math.min(tall, (fill * view.clientWidth) / view.clientHeight / Math.max(width, 0.01));
    const middle = (stop: Stop, far: number) => {
      const u = (FOCAL * view.clientHeight) / far, margin = clamp(view.clientWidth * 0.03, 20, 44);
      return stop.right ? stop.centre + stop.width / 2 + (margin - view.clientWidth / 2) / u : stop.centre;
    };
    const pose = (): View => {
      const last = stops.length - 1, i = Math.min(Math.floor(walk.now), Math.max(last - 1, 0)), a = stops[i], b = stops[Math.min(i + 1, last)], part = walk.now - i;
      // Linger at each stop, look along the wall on the way to the next.
      const t = mix(part, part * part * (3 - 2 * part), 0.82), between = Math.sin(Math.PI * t), reachA = reach(a), reachB = reach(b);
      const lean = sway * (lampX.now - 0.3) * (1 - t), yaw = mix(a.yaw ?? 0, b.yaw ?? 0, t) + between * glance - lean, far = mix(reachA, reachB, t) * (1 - between * glance * 0.28);
      return {
        eye: [mix(middle(a, reachA), middle(b, reachB), t) - Math.tan(yaw) * far, EYE, far], yaw, pitch: 0, focal: FOCAL, centre: [0.5, 1 - horizon],
        light: [lampX.now, lampY.now], focus: [focus[0], focus[1], dim.now],
      };
    };
    const place = ({ eye: [x, y, z], yaw }: View) => {
      scene.style.transform = `translateZ(${(FOCAL * view.clientHeight).toFixed(2)}px) rotateY(${yaw.toFixed(5)}rad) translate3d(${(-x * unit).toFixed(2)}px, ${(y * unit).toFixed(2)}px, ${(-z * unit).toFixed(2)}px)`;
      host.style.setProperty('--walk', (walk.now / Math.max(stops.length - 1, 1)).toFixed(4));
    };
    const tick = (now: number) => {
      raf = 0;
      if (closed || !near || !query.matches) return;
      const gap = last ? now - last : 16, dt = Math.min(gap / 1000, 0.1); last = now;
      if (room && !force && strain.exceeds(gap)) { visit.note(DIM); dark(); }
      walk.to = read();
      const moved = [walk.step(dt), lampX.step(dt), lampY.step(dt), dim.step(dt)].some(Boolean); rest = moved ? 0 : rest + 1;
      const at = pose(); place(at); room?.render(at, rest);
      if (rest < REST_FRAMES) raf = requestAnimationFrame(tick);
    };
    const wake = () => { rest = 0; if (!raf && near && !closed && query.matches) { last = 0; raf = requestAnimationFrame(tick); } };
    const size = () => {
      const { clientWidth: w, clientHeight: h } = view;
      if (!query.matches || !w || !h) { scene.style.transform = ''; host.style.removeProperty('--u'); host.style.removeProperty('--f'); return; }
      // One unit is as large as it will ever be seen, so nothing gets blurry when the camera comes close.
      unit = (FOCAL * h) / Math.min(...stops.map(reach));
      host.style.setProperty('--u', `${unit.toFixed(2)}px`); host.style.setProperty('--f', `${(FOCAL * h).toFixed(2)}px`);
      const scale = Math.min(devicePixelRatio || 1, 1.5);
      room?.resize(Math.round(w * scale), Math.round(h * scale), Math.min(1, Math.sqrt(0.42e6 / (w * h * scale * scale))));
      place(pose()); wake();
    };
    const dark = () => { room?.dispose(); room = undefined; delete host.dataset.light; };

    const light = async () => {
      if (asked || !query.matches) return;
      asked = true;
      try {
        const made = await (await import('@/lib/light/room')).Room.create(view);
        if (closed) { made.dispose(); return; }
        const wall = await paintWall(scene, unit, length, HEIGHT, made.widest);
        if (closed) { made.dispose(); return; }
        made.setWall(wall, [length, HEIGHT]); room = made; view.addEventListener('webglcontextlost', dark); size(); host.dataset.light = 'on';
      } catch { dark(); }
    };
    walk.now = walk.to = read(); size();
    const sight = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; if (near) void light(); wake(); }, { rootMargin: '80% 0px' });
    sight.observe(host);
    const observer = new ResizeObserver(size); observer.observe(view);

    const onPointer = (event: PointerEvent) => { lampX.to = clamp((event.clientX / innerWidth) * 2 - 1, -1, 1) * 0.95; lampY.to = mix(0.66, 1.25, event.clientY / innerHeight); wake(); };
    const choose = (pane?: HTMLElement | null) => { if (pane) { const { x, w } = measure(pane, scene, unit); focus = [x, x + w]; } dim.to = pane && glance ? 1 : 0; wake(); };
    const onOver = (event: PointerEvent) => choose((event.target as Element).closest<HTMLElement>('[data-pane]'));
    // Keyboard: moving to something on the wall walks there. In the row it comes to the front.
    const onFocus = (event: FocusEvent) => {
      const target = event.target as HTMLElement, stop = target.closest<HTMLElement>('[data-at]');
      if (!stop || !target.matches(':focus-visible')) return;
      if (!query.matches) { stop.scrollIntoView({ block: 'nearest', inline: 'start', behavior: 'instant' }); return; }
      scrollTo({ top: host.getBoundingClientRect().top + scrollY + ((host.offsetHeight - innerHeight) * Number(stop.dataset.at)) / Math.max(stops.length - 1, 1), behavior: 'instant' });
      choose(stop.querySelector<HTMLElement>('[data-pane]'));
    };
    const onBlur = () => choose();
    addEventListener('scroll', wake, { passive: true });
    query.addEventListener('change', size);
    host.addEventListener('pointermove', onPointer); host.addEventListener('pointerover', onOver); host.addEventListener('focusin', onFocus); host.addEventListener('focusout', onBlur);
    return () => {
      closed = true; cancelAnimationFrame(raf); dark(); sight.disconnect(); observer.disconnect();
      removeEventListener('scroll', wake); query.removeEventListener('change', size);
      host.removeEventListener('pointermove', onPointer); host.removeEventListener('pointerover', onOver); host.removeEventListener('focusin', onFocus); host.removeEventListener('focusout', onBlur);
    };
  }, [length, plan, glance, sway, horizon]);

  const start: CSSProperties = { '--stops': stops.length, '--horizon': `${horizon * 100}%`, '--f': `${FOCAL * 100}svh`, '--u': `${TALL * 100}svh` };
  return (
    <section ref={root} className={`${css.root} ${className ?? ''}`} id={id} aria-labelledby={labelledBy} style={start}>
      <div className={css.stage}>
        <canvas ref={canvas} aria-hidden="true" />
        <div ref={world} className={css.world}>{children}</div>
        {front}
      </div>
    </section>
  );
}
