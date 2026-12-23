'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Brand } from './Brand';

const links = [
  { label: 'Proyek', href: '/projects' },
  { label: 'Tentang', href: '/about' },
  { label: 'Kontak', href: '/contact' },
];

export function Navbar() {
  const pathname = usePathname();
  return (
    <header className="site-nav">
      <Brand />
      <nav aria-label="Navigasi utama">
        {links.map(({ label, href }) => (
          <Link key={href} href={href} aria-current={pathname.startsWith(href) ? 'page' : undefined}>{label}</Link>
        ))}
      </nav>
    </header>
  );
}
