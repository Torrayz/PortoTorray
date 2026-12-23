/**
 * Every technology is one line in a spectrum, like an element in an emission spectrum.
 * The position has a meaning: red is what visitors see, violet is AI. Projects get their pattern from their stack,
 * so a new project draws its own spectrum without any extra design work.
 */
export type Band = { id: string; name: string; from: number; to: number };

export const bands: Band[] = [
  { id: 'tampilan', name: 'Tampilan', from: 668, to: 596 },
  { id: 'backend', name: 'Backend', from: 586, to: 548 },
  { id: 'data', name: 'Data', from: 536, to: 500 },
  { id: 'server', name: 'Server dan otomatisasi', from: 490, to: 462 },
  { id: 'ai', name: 'AI', from: 450, to: 418 },
];

export type Tech = { name: string; band: string; logo?: string; also?: string[] };

export const techs: Tech[] = [
  { name: 'HTML', band: 'tampilan' },
  { name: 'CSS', band: 'tampilan', also: ['SCSS'] },
  { name: 'Tailwind CSS', band: 'tampilan', also: ['Tailwind'] },
  { name: 'JavaScript', band: 'tampilan' },
  { name: 'TypeScript', band: 'tampilan', logo: 'typescript' },
  { name: 'React', band: 'tampilan', logo: 'react' },
  { name: 'Next.js', band: 'tampilan', logo: 'nextjs' },
  { name: 'Vite', band: 'tampilan' },
  { name: 'Node.js', band: 'backend', logo: 'nodejs' },
  { name: 'Express', band: 'backend' },
  { name: 'PHP', band: 'backend', logo: 'php' },
  { name: 'Laravel', band: 'backend' },
  { name: 'Go', band: 'backend', logo: 'go' },
  { name: 'Python', band: 'backend', logo: 'python' },
  { name: 'FastAPI', band: 'backend' },
  { name: 'PostgreSQL', band: 'data', logo: 'postgresql' },
  { name: 'Supabase', band: 'data', logo: 'supabase', also: ['Auth', 'Supabase Auth'] },
  { name: 'MySQL', band: 'data' },
  { name: 'SQL Server', band: 'data' },
  { name: 'SQLite', band: 'data' },
  { name: 'Docker', band: 'server', logo: 'docker' },
  { name: 'Nginx', band: 'server' },
  { name: 'Arch Linux', band: 'server', logo: 'archlinux' },
  { name: 'GitHub Actions', band: 'server', logo: 'github' },
  { name: 'PowerShell', band: 'server' },
  { name: 'LLM API', band: 'ai', also: ['Responses API'] },
  { name: 'Random Forest', band: 'ai' },
];

export type Line = Tech & { nm: number; color: string };

const lobe = (x: number, m: number, a: number, b: number) => Math.exp(-0.5 * ((x - m) / (x < m ? a : b)) ** 2);

/** Wavelength in nanometres to a colour a screen can show (CIE 1931, Wyman fit). */
export function wavelength(nm: number) {
  const x = 1.056 * lobe(nm, 599.8, 37.9, 31) + 0.362 * lobe(nm, 442, 16, 26.7) - 0.065 * lobe(nm, 501.1, 20.4, 26.2);
  const y = 0.821 * lobe(nm, 568.8, 46.9, 40.5) + 0.286 * lobe(nm, 530.9, 16.3, 31.1);
  const z = 1.217 * lobe(nm, 437, 11.8, 36) + 0.681 * lobe(nm, 459, 26, 13.8);
  const raw = [3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.204 * y + 1.057 * z];
  const low = Math.min(...raw, 0), lifted = raw.map((v) => Math.max(v - low * 0.8, 0)), top = Math.max(...lifted);
  // Every line gets the same peak, lifted a little towards white so blue and violet stay visible on black.
  return `rgb(${lifted.map((v) => Math.round(255 * (0.1 + 0.9 * (v / top)) ** (1 / 2.2))).join(' ')})`;
}

/** 0 at the red end, 1 at the violet end. */
export const position = (nm: number) => (690 - nm) / (690 - 400);

export const lines: Line[] = techs.map((tech) => {
  const band = bands.find((b) => b.id === tech.band)!, mates = techs.filter((t) => t.band === tech.band);
  const nm = band.from + (band.to - band.from) * (mates.length > 1 ? mates.indexOf(tech) / (mates.length - 1) : 0.5);
  return { ...tech, nm, color: wavelength(nm) };
});

/** Finds the line of a technology by name. Unknown names still get a steady place of their own. */
export function lineOf(name: string): Line {
  const key = name.toLowerCase(), known = lines.find((l) => l.name.toLowerCase() === key || l.also?.some((a) => a.toLowerCase() === key));
  if (known) return known;
  let hash = 7; for (const c of key) hash = (hash * 31 + c.charCodeAt(0)) % 9973;
  const nm = 430 + (hash % 230);
  return { name, band: '', nm, color: wavelength(nm) };
}

export const linesOf = (stack: readonly string[]) => Array.from(new Map(stack.map(lineOf).map((l) => [l.name, l])).values()).sort((a, b) => b.nm - a.nm);
