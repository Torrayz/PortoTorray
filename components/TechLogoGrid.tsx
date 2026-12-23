import Image from 'next/image';

/** Brand artwork from Devicon (https://github.com/devicons/devicon), served locally. */
const technologies: Record<string, string> = {
  nextjs: 'Next.js', react: 'React', typescript: 'TypeScript', nodejs: 'Node.js', go: 'Go', php: 'PHP',
  python: 'Python', postgresql: 'PostgreSQL', supabase: 'Supabase', docker: 'Docker', archlinux: 'Arch Linux', github: 'GitHub',
};

export function TechLogoGrid({ only = Object.keys(technologies) }: { only?: readonly string[] }) {
  return (
    <ul className="tech" aria-label="Teknologi yang dipakai">
      {only.map((file) => (
        <li key={file}><Image src={`/skill-logos/${file}.svg`} alt="" width={26} height={26} />{technologies[file]}</li>
      ))}
    </ul>
  );
}
