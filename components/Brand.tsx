import Link from 'next/link';

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Torrayz, beranda">
      <svg viewBox="4 7 61 45" aria-hidden="true"><path fill="currentColor" d="M10 7H65L58 18H39L23 52H10L26 18H4Z" /></svg>
      Torrayz
    </Link>
  );
}
