'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Project } from '@/lib/projects';
import { linesOf, position } from '@/lib/spectrum';
import { Pane } from './Pane';
import css from './Index.module.css';

/**
 * All projects as rows of one spectrogram: a glance shows what each is made of.
 * The row in focus opens up, its lines widen until they have become the screen of the project.
 */
export function Index({ projects }: { projects: Project[] }) {
  const [open, setOpen] = useState(projects[0]?.slug);
  return (
    <ol className={css.rows}>
      {projects.map((project, i) => {
        const { slug, name, summary, category, year, stack } = project, lines = linesOf(stack);
        // One slit in the mask for every line; widened to the full row they show the whole picture.
        const slits = { '--slits': lines.map(() => 'linear-gradient(#000, #000)').join(','), '--places': lines.map((line) => `${(position(line.nm) * 100).toFixed(1)}% 0`).join(',') };
        return (
          <li key={slug} data-open={slug === open || undefined}>
            <Link href={`/projects/${slug}`} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOpen(slug); }} onFocus={() => setOpen(slug)}>
              <span className={css.text}><strong>{name}</strong><span>{summary}</span></span>
              <span className={css.beam}>
                {lines.map((line) => <i key={line.name} style={{ '--at': position(line.nm), '--c': line.color }} />)}
                <span className={css.picture} style={slits}><Pane project={project} sizes="(min-width: 60rem) 50vw, 100vw" priority={i === 0} /></span>
              </span>
              <span className={css.kind}>{category}, {year}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
