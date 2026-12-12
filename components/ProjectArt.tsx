import type { Project } from '@/lib/projects';

const covers: Record<string, { width: number; height: number; alt: string }> = {
  stryde: { width: 840, height: 432, alt: 'Sepatu lari hitam dan kuning dari katalog STRYDE' },
  newshub: { width: 1440, height: 590, alt: 'Halaman depan NewsHub dengan tautan untuk membaca artikel dan masuk ke redaksi' },
  'idx-screener': { width: 950, height: 700, alt: 'Grafik harga saham dan daftar pantauan di dashboard IDX Screener Pro' },
};

export function ProjectArt({ project, decorative = false }: { project: Project; decorative?: boolean }) {
  if (project.slug === 'opencode-agentrouter') {
    return (
      <ol className={`case-art project-${project.tint} request-flow`} aria-label="Alur permintaan ke model AI">
        <li>OpenCode<small>Mengirim pesan dan konteks</small></li>
        <li>Proxy lokal<small>Menyesuaikan format pesan</small></li>
        <li>AgentRouter<small>Mengirim balasan model secara bertahap</small></li>
      </ol>
    );
  }
  const cover = covers[project.slug];
  if (!cover) {
    return (
      <div className={`case-art project-${project.tint}`}>
        <div className="case-art-inner">
          <span>PROJECT {project.number} / TORRAYZ</span>
          <strong>{project.name}</strong>
          <p>{project.category} / {project.year}</p>
        </div>
      </div>
    );
  }
  return (
    <div className={`project-art art-${project.slug}`}>
      {project.slug === 'stryde' && <strong aria-hidden="true">{project.name}</strong>}
      <img
        src={`/${project.slug}.webp`}
        width={cover.width}
        height={cover.height}
        loading="lazy"
        alt={decorative ? '' : cover.alt}
      />
    </div>
  );
}
