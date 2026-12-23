import Image from 'next/image';

/** Brand artwork from Devicon (https://github.com/devicons/devicon), served locally. */
const technologies = [
  ['Next.js', 'nextjs'], ['React', 'react'], ['TypeScript', 'typescript'], ['Node.js', 'nodejs'],
  ['Go', 'go'], ['PHP', 'php'], ['Python', 'python'], ['PostgreSQL', 'postgresql'],
  ['Supabase', 'supabase'], ['Docker', 'docker'], ['Arch Linux', 'archlinux'], ['GitHub', 'github'],
];

export function TechLogoGrid() {
  return (
    <ul className="tech" aria-label="Teknologi yang dipakai">
      {technologies.map(([name, file]) => (
        <li key={file}><Image src={`/skill-logos/${file}.svg`} alt="" width={28} height={28} />{name}</li>
      ))}
    </ul>
  );
}
