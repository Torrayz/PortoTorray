import { ViewTransition } from 'react';
import Image, { getImageProps } from 'next/image';
import type { Project } from '@/lib/projects';
import { linesOf, position } from '@/lib/spectrum';
import css from './Pane.module.css';

type Look = { project: Project; sizes: string; alt?: string; priority?: boolean };

/** A project without a screenshot shines with the spectrum of its stack. */
function Lines({ stack }: { stack: string[] }) {
  return <span className={css.lines} aria-hidden="true">{linesOf(stack).map((line) => <i key={line.name} style={{ '--at': position(line.nm), '--c': line.color }} />)}</span>;
}

/** The screen of a project. It keeps its identity between pages, so it travels from the gallery to its own page. */
export function Pane({ project: { slug, image, stack }, sizes, alt = '', priority }: Look) {
  return (
    <ViewTransition name={`karya-${slug}`} share="morph" default="none">
      {image ? <Image className={css.screen} src={image.src} alt={alt} width={image.width} height={image.height} sizes={sizes} quality={82} {...(priority && { loading: 'eager', fetchPriority: 'high' })} /> : <Lines stack={stack} />}
    </ViewTransition>
  );
}

/** A small copy of that screen, for lists and menus. */
export function Thumb({ project: { image, stack }, sizes }: { project: Project; sizes: string }) {
  return image ? <Image className={css.thumb} src={image.src} alt="" width={image.width} height={image.height} sizes={sizes} quality={82} /> : <Lines stack={stack} />;
}

/** What the light of that screen looks like once it has reached the floor; drawn by CSS where the hall is not rendered. */
export function Spill({ project: { image, stack } }: { project: Project }) {
  return (
    <span className={css.spill} aria-hidden="true">
      {image ? <Image src={image.src} alt="" width={image.width} height={image.height} sizes="64px" /> : <Lines stack={stack} />}
    </span>
  );
}

/** Tells the light in the hall what a pane shows: a small copy of its screenshot, or its spectral lines. */
export function paneLight({ image, stack }: Project) {
  if (!image) return { 'data-lines': JSON.stringify(linesOf(stack).map((line) => [position(line.nm), line.color])) };
  return { 'data-light': getImageProps({ src: image.src, alt: '', width: 192, height: Math.round((192 * image.height) / image.width) }).props.src };
}

/** Width of a pane that is one unit high. */
export const paneWidth = ({ image }: Project) => (image ? image.width / image.height : 1.6);
