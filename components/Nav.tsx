'use client';

import { useEffect, useRef, useState } from 'react';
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

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false);
  const [over, setOver] = useState(false);
  const [paper, setPaper] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const dialog = menu.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Out of the way while reading down, back as soon as the page moves up.
  useEffect(() => {
    let from = scrollY; setOver(from > 80);
    const onScroll = () => {
      const moved = scrollY - from;
      if (Math.abs(moved) < 12 && scrollY > 80) return;
      setAway(moved > 0 && scrollY > 80); setOver(scrollY > 80); from = scrollY;
    };
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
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
      <button type="button" className={css.toggle} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>Menu</button>
      <dialog ref={menu} className={css.menu} aria-label="Menu" data-lenis-prevent onClose={() => setOpen(false)}>
        <div className={css.menuTop}>
          <Wordmark className={css.menuMark} />
          <button type="button" onClick={() => setOpen(false)}>Tutup</button>
        </div>
        <div className={css.light} aria-hidden="true">{lines.map(({ name, nm, color }) => <i key={name} style={{ '--at': position(nm), '--c': color }} />)}</div>
        <nav aria-label="Navigasi utama">
          {links.map(({ label, href }) => <Link key={href} href={href} aria-current={current(href)} onClick={() => setOpen(false)}>{label}</Link>)}
        </nav>
        <p className={css.menuEnd}><span>{profile.location}</span><a className="link" href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a></p>
      </dialog>
    </header>
  );
}
