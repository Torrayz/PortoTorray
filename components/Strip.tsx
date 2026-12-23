import { bands, linesOf, position } from '@/lib/spectrum';
import css from './Strip.module.css';

/** The spectrum of one project: only the lines of the technologies it uses. */
export function Strip({ stack, title }: { stack: string[]; title: string }) {
  const lines = linesOf(stack);
  return (
    <section className={css.root} aria-labelledby="spektrum">
      <h2 id="spektrum" className="t3">{title}</h2>
      <div className={css.band} aria-hidden="true">{lines.map((line) => <i key={line.name} style={{ '--at': position(line.nm), '--c': line.color }} />)}</div>
      <div className={css.regions} aria-hidden="true">{bands.map((band) => <span key={band.id} style={{ '--at': position((band.from + band.to) / 2) }}>{band.name}</span>)}</div>
      <ul>{lines.map((line) => <li key={line.name} style={{ '--c': line.color }}>{line.name}</li>)}</ul>
    </section>
  );
}
