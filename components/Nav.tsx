'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
    let from = scrollY;
    const onScroll = () => {
      const moved = scrollY - from;
      if (Math.abs(moved) < 12 && scrollY > 80) return;
      setAway(moved > 0 && scrollY > innerHeight * 0.5); from = scrollY;
    };
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);

  const current = (href: string) => (!href.includes('#') && pathname.startsWith(href) ? 'page' as const : undefined);

  // The transition is named inline because CSS Modules would rename it, and globals.css could no longer find it.
  return (
    <header className={css.bar} style={{ viewTransitionName: 'nav' }} data-away={(away && !open) || undefined}>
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
        <nav aria-label="Navigasi utama">
          {links.map(({ label, href }) => <Link key={href} href={href} aria-current={current(href)} onClick={() => setOpen(false)}>{label}</Link>)}
        </nav>
      </dialog>
    </header>
  );
}
