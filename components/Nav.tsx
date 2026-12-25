'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { lensMap } from '@/lib/light/lens';
import { profile } from '@/content/profile';
import { Wordmark } from './Wordmark';
import css from './Nav.module.css';

/** `spots` are the parts of the home page that belong to a link. */
const links = [
  { id: 'keahlian', label: 'Keahlian', href: '/#keahlian', spots: ['keahlian', 'spektrum'] },
  { id: 'tentang', label: 'Tentang', href: '/about', spots: ['tentang'] },
  { id: 'karya', label: 'Karya', href: '/projects', spots: ['karya'] },
] as const;
type Id = (typeof links)[number]['id'];

const onScroll = (tell: () => void) => { addEventListener('scroll', tell, { passive: true }); return () => removeEventListener('scroll', tell); };
/** Whether the page has moved under the bar. */
const isOver = () => scrollY > innerHeight * 0.55;

/**
 * A sheet of glass that lies on every page. Each link opens a second sheet with what is behind it, so skills, projects
 * and facts are one movement away. The light on the lower edge marks where the visitor is, also inside the home page.
 */
export function Nav({ panels, sheet }: { panels: Record<Id, ReactNode>; sheet: ReactNode }) {
  const pathname = usePathname();
  /** The page on which the phone menu was opened. Going to another page closes it. */
  const [menuOn, setMenuOn] = useState<string | null>(null), open = menuOn === pathname;
  /** The sheet that unfolded last. While it folds up again it keeps its content. */
  const [panel, setPanel] = useState<{ id: Id; on: string; folded?: boolean } | null>(null), shown = panel?.on === pathname && !panel.folded ? panel.id : null;
  const [hover, setHover] = useState<Id | null>(null), [spot, setSpot] = useState<Id | null>(null), [away, setAway] = useState(false), [paper, setPaper] = useState(false);
  const over = useSyncExternalStore(onScroll, isOver, () => false);
  const bar = useRef<HTMLElement>(null), glass = useRef<HTMLDivElement>(null), menu = useRef<HTMLDialogElement>(null), list = useRef<HTMLUListElement>(null), panes = useRef<HTMLDivElement>(null), filter = useRef<SVGSVGElement>(null);
  const timer = useRef(0), enter = useRef(false);

  useEffect(() => {
    const dialog = menu.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // On phones the bar makes room while reading down, and returns as soon as the page moves up.
  useEffect(() => {
    let from = scrollY;
    return onScroll(() => {
      const moved = scrollY - from;
      if (Math.abs(moved) < 12 && scrollY > 80) return;
      setAway(moved > 0 && scrollY > 80); from = scrollY;
    });
  }, []);

  // Which part of the home page is on screen, and whether the white paper at the end of a page lies underneath.
  useEffect(() => {
    const seen = new Map<Element, boolean>();
    const middle = new IntersectionObserver((entries) => {
      entries.forEach((entry) => seen.set(entry.target, entry.isIntersecting));
      setSpot(links.find(({ spots }) => spots.some((id) => seen.get(document.getElementById(id)!)))?.id ?? null);
    }, { rootMargin: '-45% 0px -54% 0px' });
    if (pathname === '/') links.forEach(({ spots }) => spots.forEach((id) => { const part = document.getElementById(id); if (part) middle.observe(part); }));
    const top = new IntersectionObserver(([entry]) => setPaper(entry.isIntersecting), { rootMargin: '-7% 0px -92% 0px' }), end = document.getElementById('kontak');
    if (end) top.observe(end);
    return () => { middle.disconnect(); top.disconnect(); setSpot(null); setPaper(false); };
  }, [pathname]);

  const active = links.find(({ href, spots }) => (pathname === '/' ? spots[0] === spot : !href.includes('#') && pathname.startsWith(href)))?.id ?? null;
  const lit = shown ?? hover ?? active;

  // The light slides along the lower edge to the link it belongs to.
  useEffect(() => {
    const host = bar.current!, row = list.current!;
    const move = () => {
      const link = lit && row.querySelector<HTMLElement>(`[data-id="${lit}"]`);
      host.toggleAttribute('data-lit', !!link);
      if (link) { host.style.setProperty('--at', `${link.getBoundingClientRect().left - glass.current!.getBoundingClientRect().left}px`); host.style.setProperty('--wide', `${link.offsetWidth}px`); }
    };
    move();
    const size = new ResizeObserver(move); size.observe(row); size.observe(host);
    return () => size.disconnect();
  }, [lit]);

  // The lower sheet is as tall as what it shows.
  useEffect(() => {
    const box = panes.current!, now = shown && box.querySelector<HTMLElement>(`[data-panel="${shown}"]`);
    const fit = () => box.style.setProperty('--tall', `${now ? now.offsetHeight : 0}px`);
    fit();
    if (!now) return;
    if (enter.current) { enter.current = false; now.querySelector<HTMLElement>('a')?.focus(); }
    const size = new ResizeObserver(fit); size.observe(now);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (now.contains(document.activeElement)) list.current!.querySelector<HTMLElement>(`[aria-controls="panel-${shown}"]`)?.focus();
      setPanel((last) => last && { ...last, folded: true }); setHover(null);
    };
    addEventListener('keydown', onKey);
    return () => { size.disconnect(); removeEventListener('keydown', onKey); };
  }, [shown]);

  // The edge of the glass shines where the lamp is, and in browsers that can do it, it bends the page underneath.
  useEffect(() => {
    const sheetOfGlass = glass.current!, svg = filter.current!, host = bar.current!;
    const onLamp = (event: PointerEvent) => { if (event.pointerType === 'mouse') host.style.setProperty('--lamp', `${event.clientX - sheetOfGlass.offsetLeft}px`); };
    addEventListener('pointermove', onLamp, { passive: true });
    const { userAgentData } = navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } };
    let size: ResizeObserver | undefined;
    if (userAgentData?.brands.some(({ brand }) => brand === 'Chromium') && !matchMedia('(prefers-reduced-transparency: reduce)').matches) {
      size = new ResizeObserver(() => {
        const { offsetWidth: w, offsetHeight: h } = sheetOfGlass; if (!w || !h) return;
        const map = svg.querySelector('feImage')!; map.setAttribute('width', String(w)); map.setAttribute('height', String(h)); map.setAttribute('href', lensMap(w, h, Math.round(h * 0.36)));
        host.dataset.lens = '';
      });
      size.observe(sheetOfGlass);
    }
    return () => { removeEventListener('pointermove', onLamp); size?.disconnect(); };
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);
  /** Opening waits a moment, so a pointer on its way to something else does not unfold anything. Closing forgives a short detour. */
  const later = (wait: number, run: () => void) => { clearTimeout(timer.current); timer.current = window.setTimeout(run, wait); };
  const show = (id: Id | null) => setPanel((last) => (id ? { id, on: pathname } : last && { ...last, folded: true }));
  const leave = () => { setHover(null); later(220, () => show(null)); };

  return (
    <header
      ref={bar} className={css.bar} data-nav data-away={(away && !open && !shown) || undefined} data-over={over || pathname !== '/' || undefined}
      data-ink={(!shown && (paper || pathname === '/contact')) || undefined} data-open={shown || undefined}
      onPointerLeave={(event) => { if (event.pointerType === 'mouse') leave(); }}
      onBlur={(event) => { if (shown && !event.currentTarget.contains(event.relatedTarget) && event.relatedTarget) show(null); }}
      onClick={(event) => { if ((event.target as Element).closest('a')) { clearTimeout(timer.current); show(null); setMenuOn(null); } }}
    >
      <svg ref={filter} className={css.filter} aria-hidden="true">
        <filter id="kaca" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feImage x="0" y="0" preserveAspectRatio="none" result="map" />
          {/* Red bends least and blue most, so the rim shows a trace of colour. */}
          {([['r', 34, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0'], ['g', 40, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0'], ['b', 46, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0']] as const).map(([name, scale, keep]) => [
            <feDisplacementMap key={name} in="SourceGraphic" in2="map" scale={scale} xChannelSelector="R" yChannelSelector="G" result={`bent-${name}`} />,
            <feColorMatrix key={`${name}-only`} in={`bent-${name}`} values={`${keep}  0 0 0 1 0`} result={name} />,
          ])}
          <feBlend in="r" in2="g" mode="screen" result="rg" /><feBlend in="rg" in2="b" mode="screen" />
        </filter>
      </svg>

      <div ref={glass} className={css.glass}>
        <Link href="/" className={css.brand} aria-label="Torrayz, beranda"><Wordmark /></Link>
        <p className={css.who}><span>{profile.location}</span><span>{profile.role}</span></p>
        <nav className={css.links} aria-label="Navigasi utama">
          <ul ref={list}>
            {links.map(({ id, label, href }) => (
              <li key={id}>
                <Link
                  href={href} data-id={id} aria-current={active === id ? (pathname === '/' ? 'location' : 'page') : undefined}
                  onPointerEnter={(event) => { if (event.pointerType === 'mouse') { setHover(id); later(shown ? 0 : 90, () => show(id)); } }}
                >{label}</Link>
                <button type="button" className={css.peek} aria-expanded={shown === id} aria-controls={`panel-${id}`} onClick={() => { enter.current = shown !== id; show(shown === id ? null : id); }}>Ringkasan {label.toLowerCase()}</button>
              </li>
            ))}
          </ul>
        </nav>
        <Link className={css.call} href="/contact" aria-current={pathname === '/contact' ? 'page' : undefined} onPointerEnter={(event) => { if (event.pointerType === 'mouse') { setHover(null); later(120, () => show(null)); } }}>Hubungi saya</Link>
        <button type="button" className={css.toggle} aria-haspopup="dialog" aria-expanded={open} onClick={() => setMenuOn(pathname)}>Menu</button>
      </div>

      <div ref={panes} className={css.panes} onPointerEnter={() => clearTimeout(timer.current)}>
        {links.map(({ id, label }) => <section key={id} id={`panel-${id}`} data-panel={id} data-shown={panel?.id === id || undefined} aria-label={`Ringkasan ${label.toLowerCase()}`}>{panels[id]}</section>)}
      </div>

      <dialog ref={menu} className={css.menu} aria-label="Menu" data-lenis-prevent onClose={() => setMenuOn(null)}>
        <div className={css.glass} style={{ '--lamp': '78%' } as CSSProperties}>
          <span className={css.brand}><Wordmark /></span>
          <button type="button" className={css.toggle} onClick={() => setMenuOn(null)}>Tutup</button>
        </div>
        {sheet}
      </dialog>
    </header>
  );
}
