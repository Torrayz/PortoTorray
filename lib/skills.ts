import type { Project } from './projects';
import { projects } from './projects';
import { lineOf, linesOf } from './spectrum';

/** Stills of the four glass letters, in the order of `profile.expertise`. From the same renderer as the home page. */
export const letterOf = (index: number) => `/cahaya/huruf-${['o', 'a', 'y', 'z'][index]}.webp`;

/** Projects that share a technology with an area of work. Changing a project's stack changes this by itself. */
export function proofOf(tools: readonly string[]): Project[] {
  const wanted = new Set(tools.map((tool) => lineOf(tool).name));
  return projects.filter(({ stack }) => linesOf(stack).some((line) => wanted.has(line.name)));
}
