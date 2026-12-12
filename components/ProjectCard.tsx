'use client';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { Project } from '@/lib/projects';
import { ProjectArt } from './ProjectArt';

export function ProjectCard({ project, index, featured = false }: {
  project: Project;
  index: number;
  featured?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.article
      className={`project-card project-${project.tint}${featured ? ' project-featured' : ''}`}
      initial={{ y: 34 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: reduce ? 0 : 0.55, delay: reduce ? 0 : index * 0.07 }}
    >
      <Link
        href={'/projects/' + project.slug}
        className="project-card-link"
        aria-label={`Baca studi kasus ${project.name}`}
      >
        <ProjectArt project={project} decorative />
        <div className="project-card-info">
          <p className="project-meta">{project.category} / {project.year}</p>
          <div className="project-card-title">
            <h3>{project.name}</h3>
            {!featured && <ArrowUpRight size={22} aria-hidden />}
          </div>
          <p>{featured ? project.headline : project.summary}</p>
          {featured && <ul className="project-highlights">
            {project.highlights.slice(0, 3).map(highlight => <li key={highlight}>{highlight}</li>)}
          </ul>}
          <div className="project-card-tech">
            {project.stack.slice(0, 3).map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
          {featured && (
            <span className="project-action">
              Baca studi kasus <ArrowUpRight size={18} aria-hidden />
            </span>
          )}
        </div>
      </Link>
    </motion.article>
  );
}
