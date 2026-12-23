import type { Project } from '@/lib/projects';
import { ems, widestWord } from '@/lib/type';
import { Hall } from './Hall';
import { Pane, Spill, paneLight, paneWidth } from './Pane';
import css from './Opening.module.css';

/** Opens a case study: the screen stands in the hall and lights the floor. Scrolling walks up to it until it fills the view. */
export function Opening({ project }: { project: Project }) {
  const width = paneWidth(project), x = 2.4, centre = x + width / 2;
  return (
    <Hall
      labelledBy="nama" className={css.root} length={x + width + 2.4} sway={0.07}
      stops={[{ centre, width, fill: 0.62, tall: 0.56, right: true }, { centre, width, fill: 0.94, tall: 0.83 }]}
      front={
        <div className={css.front}>
          <h1 id="nama" style={{ '--ems': ems(project.name), '--word': widestWord(project.name) }}>{project.name}</h1>
          <div className={css.facts}>
            <p>{project.headline}</p>
            <div className={css.actions}>
              {project.live && <a className="btn" href={project.live} target="_blank" rel="noopener noreferrer">Buka situs<span className="sr"> {project.name} (tab baru)</span></a>}
              <a className={project.live ? 'link' : 'btn'} href={project.repo} target="_blank" rel="noopener noreferrer">Kode di GitHub<span className="sr"> (tab baru)</span></a>
            </div>
          </div>
        </div>
      }
    >
      <div className={css.pane} data-pane {...paneLight(project)} style={{ '--x': x, '--w': width }}>
        <Pane project={project} alt={project.image?.alt} sizes="(min-width: 60rem) 94vw, 100vw" priority />
      </div>
      <div className={css.spill} style={{ '--x': x, '--w': width }}><Spill project={project} /></div>
    </Hall>
  );
}
