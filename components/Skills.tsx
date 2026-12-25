import Link from 'next/link';
import { profile } from '@/content/profile';
import { proofOf } from '@/lib/skills';
import { lineOf } from '@/lib/spectrum';
import { Thumb } from './Pane';
import css from './Skills.module.css';

/** Four skills, one glass letter each: what I make, with which tools, and where it can be seen. The light behind them is drawn by Film. */
export function Skills() {
  return (
    <section id="keahlian" aria-label="Keahlian">
      {profile.expertise.map(({ id, title, summary, does, tools }) => (
        <article key={id} id={id} className={css.scene} data-stop>
          <div className={css.text}>
            <h2 className="t1">{title}</h2>
            <p className="lead">{summary}</p>
            <ul className={css.does}>{does.map((thing) => <li key={thing}>{thing}</li>)}</ul>
            <ul className={css.tools} aria-label={`Teknologi untuk ${title.toLowerCase()}`}>
              {tools.map((tool) => <li key={tool} style={{ '--c': lineOf(tool).color }}>{tool}</li>)}
            </ul>
            <ul className={css.proof} aria-label="Terlihat di proyek">
              {proofOf(tools).map((project) => <li key={project.slug}><Link href={`/projects/${project.slug}`}><Thumb project={project} sizes="12rem" /><span>{project.name}</span></Link></li>)}
            </ul>
          </div>
        </article>
      ))}
    </section>
  );
}
