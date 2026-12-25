import Link from 'next/link';
import { WALL, alone, hang, type Bay as Place } from '@/lib/gallery';
import type { Project } from '@/lib/projects';
import { Hall } from './Hall';
import { Pane, Spill, paneLight, paneWidth } from './Pane';
import css from './Gallery.module.css';

/** Height of a pane on the wall in screen heights: its label fits above it, and its neighbours stay in sight. */
const TALL = 0.46;

/** One project on the wall: its name and summary, its screen, and the light below it. */
function Bay({ project, place: { x, pane, width }, at, as: Tag = 'li', intro }: { project: Project; place: Place; at: number; as?: 'li' | 'div'; intro?: string }) {
  const href = `/projects/${project.slug}`, words = project.name.split(' ').flatMap((word, i) => [i > 0 && ' ', <span key={word} data-glow>{word}</span>]);
  return (
    <Tag className={css.bay} data-at={at} style={{ '--x': x, '--pane': pane, '--w': width }}>
      <div className={css.label}>
        {intro ? <h2 id="berikutnya"><span>{intro}</span> <Link href={href}>{words}</Link></h2> : <h3><Link href={href}>{words}</Link></h3>}
        <p>{project.summary}</p>
        {!intro && <p className={css.made}>{project.stack.join(', ')}</p>}
      </div>
      <Link href={href} className={css.pane} tabIndex={-1} aria-hidden="true" data-pane {...paneLight(project)}>
        <Pane project={project} sizes="(min-width: 60rem) 54vw, 86vw" />
      </Link>
      <div className={css.spill}><Spill project={project} /></div>
    </Tag>
  );
}

/** The same view of a single project, used as the way on to the next one. */
export function NextProject({ project }: { project: Project }) {
  const { place, length } = alone(paneWidth(project), 0.6), { x, pane, width } = place;
  return (
    <Hall labelledBy="berikutnya" className={`${css.root} ${css.single}`} length={length} stops={[{ centre: (x + pane + width) / 2, width: pane + width - x, yaw: 0.15 }]} sway={0.06}>
      <Bay project={project} place={place} at={0} as="div" intro="Proyek berikutnya" />
    </Hall>
  );
}

/**
 * The project wall. As plain HTML it is a row that can be swiped, with the colours of every screen falling on the ground below it.
 * On wide screens with a mouse, Hall turns the same elements into a room to walk through.
 */
export function Gallery({ projects }: { projects: Project[] }) {
  const { bays, length } = hang(projects.map(paneWidth), WALL.intro + 0.3);
  return (
    <Hall
      id="karya" labelledBy="karya-judul" className={css.root} length={length} glance={0.2} horizon={0.335}
      stops={[{ centre: WALL.before + 1.62, width: 0, tall: TALL, yaw: 0.36 }, ...bays.map(({ pane, width }) => ({ centre: pane + width / 2, width, tall: TALL, yaw: 0.1 }))]}
    >
      <div className={css.intro} data-at={0} style={{ '--x': WALL.before }}>
        <h2 id="karya-judul" className="giant"><span data-glow>Karya</span></h2>
        <p className="lead">Setiap layar memancarkan warnanya sendiri ke lantai. Masuk ke salah satunya untuk membaca cara kerjanya.</p>
        <Link className="link" href="/projects">Semua karya dan kode</Link>
      </div>
      <ol className={css.bays}>
        {projects.map((project, i) => <Bay key={project.slug} project={project} place={bays[i]} at={i + 1} />)}
      </ol>
    </Hall>
  );
}
