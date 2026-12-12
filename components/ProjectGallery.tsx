import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { agentRouter, selectedProjects } from '@/lib/projects';
import { ProjectCard } from './ProjectCard';

export function ProjectGallery({ featured = false }: { featured?: boolean }) {
  return (
    <div className={featured ? 'work-cards work-featured-grid' : 'work-cards'}>
      <Link className="integration-link" href={`/projects/${agentRouter.slug}`}>
        <div>
          <p className="project-meta">{agentRouter.category} / {agentRouter.year}</p>
          <h3>{agentRouter.name}</h3>
        </div>
        <p>{agentRouter.summary}</p>
        <span className="text-link">Baca studi kasus <ArrowUpRight size={17} aria-hidden /></span>
      </Link>
      {selectedProjects.map((project, index) => (
        <ProjectCard key={project.slug} project={project} index={index} featured={featured && index === 0} />
      ))}
    </div>
  );
}
