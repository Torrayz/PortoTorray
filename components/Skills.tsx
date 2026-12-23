import { profile } from '@/content/profile';
import { lineOf } from '@/lib/spectrum';
import css from './Skills.module.css';

/** Four skills, one glass letter each. The light behind them is drawn by Film. */
export function Skills() {
  return (
    <section id="keahlian" aria-label="Keahlian">
      {profile.expertise.map(({ title, heading, summary, optics, tools }) => (
        <article key={title} className={css.scene} data-stop>
          <div className={css.text}>
            <h2 className="t2">{heading}</h2>
            <p className="lead">{summary}</p>
            <ul className={css.tools} aria-label={`Teknologi untuk ${title.toLowerCase()}`}>
              {tools.map((tool) => <li key={tool} style={{ '--c': lineOf(tool).color }}>{tool}</li>)}
            </ul>
            <p className={css.optics}>{optics}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
