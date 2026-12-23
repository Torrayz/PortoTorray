/** Guards the facts, files and safety rules that neither TypeScript nor the build can see. Run with `npm test`. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const read = (file) => fs.readFileSync(file, 'utf8');
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]));
const has = (text, words, where) => words.forEach((word) => assert(text.includes(word), `${where} is missing "${word}"`));

// People and projects
const projects = read('lib/projects.ts'), profile = read('content/profile.ts');
has(projects, ['STRYDE', 'NewsHub', 'Mister Komputer', 'IDX Screener Pro'], 'lib/projects.ts');
has(profile, ['Tri Puji Antoro', 'Komisaris', 'CV. Prabaswara Gandar Prima', 'Universitas Pamulang'], 'content/profile.ts');

// Every project tells the whole story
const slugs = [...projects.matchAll(/^ {4}slug: '([^']+)'/gm)].map((match) => match[1]);
assert(slugs.length > 0, 'lib/projects.ts has no projects');
assert.equal(new Set(slugs).size, slugs.length, 'Two projects share a slug');
for (const field of ['headline', 'summary', 'stack', 'repo', 'problem', 'solution', 'path', 'decisions', 'contribution', 'status', 'next']) {
  assert.equal([...projects.matchAll(new RegExp(`^ {4}${field}: `, 'gm'))].length, slugs.length, `A project has no "${field}"`);
}

// Pictures: they exist, and the size written down is the real one, so the page never jumps
const webpSize = (file) => {
  const b = fs.readFileSync(file), kind = b.toString('latin1', 12, 16);
  if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === 'VP8L') { const bits = b.readUInt32LE(21); return [1 + (bits & 0x3fff), 1 + ((bits >> 14) & 0x3fff)]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
};
const shots = [...projects.matchAll(/shot\('([^']+)', (\d+), (\d+)/g)];
for (const [, name, width, height] of shots) {
  const file = `public/work/${name}.webp`;
  assert(fs.existsSync(file), `Missing image ${file}`);
  assert.deepEqual(webpSize(file), [Number(width), Number(height)], `${file} has another size than lib/projects.ts says`);
}
for (const [, logo] of read('lib/spectrum.ts').matchAll(/logo: '([^']+)'/g)) assert(fs.existsSync(`public/skill-logos/${logo}.svg`), `Missing logo ${logo}`);
for (const name of ['kata', 'o', 'a', 'y', 'z']) for (const side of ['', '-tegak']) assert(fs.existsSync(`public/cahaya/${name}${side}.webp`), `Missing still image ${name}${side}`);

// Pages
for (const route of ['', 'contact/', 'admin/', 'projects/', 'projects/[slug]/', 'about/', 'certificates/']) assert(fs.existsSync(`app/${route}page.tsx`), `Missing route /${route}`);

// The camera walk is switched on by one media query, written in one script and three stylesheets
const walkQuery = read('components/Hall.tsx').match(/const WALK = '([^']+)'/)[1];
for (const file of ['Hall', 'Gallery', 'Opening']) has(read(`components/${file}.module.css`), [`@media ${walkQuery} {`], `components/${file}.module.css`);

// Certificates stay honest, proof files stay private, keys stay out of the code
has(read('components/Certificates.tsx'), ['Belum dipublikasikan'], 'components/Certificates.tsx');
has(read('supabase/credentials.sql'), ['enable row level security', 'torrayz-private-credentials'], 'supabase/credentials.sql');
for (const file of ['lib', 'content', 'components', 'app'].flatMap(walk)) if (/\.tsx?$/.test(file)) assert(!/sb_secret_|service_role/.test(read(file)), `Secret credentials in ${file}`);

console.log(`Content checks passed: ${slugs.length} projects, ${shots.length} pictures, profile, routes, database rules and keys.`);
