import type { CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { getLook, type Project } from '@/lib/projects';
import { RequestFlow } from './RequestFlow';

export function fieldStyle(slug: string) {
  const { field, ink } = getLook(slug);
  return { '--field': field, '--on-field': ink } as CSSProperties;
}

/** A flat colour field carrying the project's own capture. `wide` spans the full row. */
export function ProjectPanel({ project, wide = false }: { project: Project; wide?: boolean }) {
  const { image } = getLook(project.slug);
  return (
    <article className={`panel panel-${project.slug}${wide ? ' panel-wide' : ''}`} style={fieldStyle(project.slug)}>
      <div className="panel-copy">
        <h3><Link href={`/projects/${project.slug}`}>{project.name}</Link></h3>
        <div>
          <p>{project.summary}</p>
          <p className="panel-stack">{project.stack.join(', ')}</p>
        </div>
      </div>
      <div className="panel-art">
        {image
          ? <Image src={image.src} width={image.width} height={image.height} alt="" sizes={wide ? '100vw' : '(max-width: 800px) 100vw, 50vw'} />
          : <RequestFlow />}
      </div>
    </article>
  );
}
