'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { profile } from '@/content/profile';
import { lines, position } from '@/lib/spectrum';
import { Wordmark } from './Wordmark';
import css from './Nav.module.css';

const links = [
  { label: 'Keahlian', href: '/#keahlian' },
  { label: 'Karya', href: '/projects' },
  { label: 'Tentang', href: '/about' },
  { label: 'Kontak', href: '/contact' },
];

const onScroll = (tell: () => void) => { addEventListener('scroll', tell, { passive: true }); return () => removeEventListener('scroll', tell); };
/** Whether the page has moved under the bar. */
const isOver = () => scrollY > 80;

export function Nav() {
  const pathname = usePathname();
  /** The page on which the menu was opened. Going to another page closes it. */
  const [openOn, setOpenOn] = useState<string | null>(null), open = openOn === pathname;
  const [away, setAway] = useState(false);
  const over = useSyncExternalStore(onScroll, isOver, () => false);
  const [paper, setPaper] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = menu.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Out of the way while reading down, back as soon as the page moves up.
  useEffect(() => {
    let from = scrollY;
    return onScroll(() => {
      const moved = scrollY - from;
      if (Math.abs(moved) < 12 && isOver()) return;
      setAway(moved > 0 && isOver()); from = scrollY;
    });
  }, []);

  // Dark letters once the white paper at the end of a page lies underneath.
  useEffect(() => {
    const sheet = document.getElementById('kontak');
    if (!sheet) return;
    const sight = new IntersectionObserver(([entry]) => setPaper(entry.isIntersecting), { rootMargin: '-5% 0px -94% 0px' });
    sight.observe(sheet);
    return () => { sight.disconnect(); setPaper(false); };
  }, [pathname]);

  const current = (href: string) => (!href.includes('#') && pathname.startsWith(href) ? 'page' as const : undefined);

  // The transition is named inline because CSS Modules would rename it, and globals.css could no longer find it.
  return (
    <header className={css.bar} style={{ viewTransitionName: 'nav' }} data-away={(away && !open) || undefined} data-over={over || undefined} data-ink={paper || pathname === '/contact' || undefined}>
      <Link href="/" className={css.brand} aria-label="Torrayz, beranda"><Wordmark /></Link>
      <nav className={css.links} aria-label="Navigasi utama">
        {links.map(({ label, href }) => <Link key={href} href={href} aria-current={current(href)}>{label}</Link>)}
      </nav>
      <button type="button" className={css.toggle} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpenOn(pathname)}>Menu</button>
      <dialog ref={menu} className={css.menu} aria-label="Menu" data-lenis-prevent onClose={() => setOpenOn(null)}>
        <div className={css.menuTop}>
          <Wordmark className={css.menuMark} />
          <button type="button" onClick={() => setOpenOn(null)}>Tutup</button>
        </div>
        <div className={css.light} aria-hidden="true">{lines.map(({ name, nm, color }) => <i key={name} style={{ '--at': position(nm), '--c': color }} />)}</div>
        <nav aria-label="Navigasi utama">
          {links.map(({ label, href }) => <Link key={href} href={href} aria-current={current(href)} onClick={() => setOpenOn(null)}>{label}</Link>)}
        </nav>
        <p className={css.menuEnd}><span>{profile.location}</span><a className="link" href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a></p>
      </dialog>
    </header>
  );
}
