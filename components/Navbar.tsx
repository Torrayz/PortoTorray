'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Brand } from './Brand';
const links = [
  { label: 'Home', href: '/' },
  { label: 'Projects', href: '/projects' },
  { label: 'Expertise', href: '/#expertise' },
  { label: 'Certificates', href: '/certificates' },
  { label: 'About', href: '/about' },
];
export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const [activeSection, setActiveSection] = useState<string>();
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 115, damping: 30 });
  useEffect(() => {
    const sections = pathname === '/' ? [
      { element: document.getElementById('work'), href: '/projects' },
      { element: document.getElementById('expertise'), href: '/#expertise' },
      { element: document.getElementById('certificates'), href: '/certificates' },
      { element: document.getElementById('archive'), href: '/projects' },
    ] : [];
    function update() {
      setScrolled(window.scrollY > 40);
      setActiveSection(sections.find(({ element }) => {
        const rect = element?.getBoundingClientRect();
        return rect && rect.top <= 100 && rect.bottom > 100;
      })?.href);
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [pathname]);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    window.addEventListener('keydown', dismiss);
    return () => window.removeEventListener('keydown', dismiss);
  }, [open]);
  const current = activeSection ?? (pathname.startsWith('/projects/') ? '/projects' : pathname);
  return (
    <>
      <header className={'site-nav' + (scrolled ? ' is-scrolled' : '')}>
        <div className="nav-inner container">
          <Brand />
          <nav className="nav-links" aria-label="Primary navigation">
            {links.map((l) => (
              <Link
                aria-current={l.href === current ? 'location' : undefined}
                href={l.href}
                key={l.href}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="nav-actions">
            <a
              className="nav-icon-link"
              href="https://github.com/Torrayz"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub <ArrowUpRight size={15} aria-hidden />
            </a>
            <Link href="/contact" className="nav-contact">
              Contact me <ArrowUpRight size={16} aria-hidden />
            </Link>
            <button
              ref={toggle}
              className="mobile-nav-toggle"
              onClick={() => setOpen((v) => !v)}
              type="button"
              aria-label={open ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={open}
            >
              {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
            </button>
          </div>
        </div>
        <motion.div className="reading-progress" style={{ scaleX: progress }} aria-hidden />
      </header>
      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="Menu"
            className="mobile-nav-panel"
            initial={reduce ? false : { opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: reduce ? 0 : 0.23 }}
          >
            <div className="container">
              {[...links, { label: 'Contact', href: '/contact' }].map((l, i) => (
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-current={l.href === current ? 'location' : undefined}
                  key={l.href}
                >
                  <span>0{i + 1}</span>
                  {l.label}
                  <ArrowUpRight size={19} aria-hidden />
                </Link>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
