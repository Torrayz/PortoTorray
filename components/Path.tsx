import type { Step } from '@/lib/projects';
import { Track } from './Track';
import css from './Path.module.css';

/**
 * A request as a ray of light on an optical bench. Every step is a sheet of glass set at 45 degrees:
 * what passes continues to the right, what a step turns away falls out of the beam as a coloured ray.
 */
export function Path({ steps, label }: { steps: readonly Step[]; label: string }) {
  return (
    <Track className={css.bench}>
      <ol className={css.path} aria-label={label} style={{ '--n': steps.length }}>
        {steps.map(({ at, does, stops }, i) => (
          <li key={at} style={{ '--i': i }}>
            <div className={css.pass}>
              <h3>{at}</h3>
              <p>{does}</p>
            </div>
            <span className={css.beam} aria-hidden="true"><i /></span>
            {stops ? <p className={css.stop}><span className="sr">Ditahan di sini: </span>{stops}</p> : <span />}
          </li>
        ))}
      </ol>
    </Track>
  );
}
