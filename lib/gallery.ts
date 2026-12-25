/** Measurements of the project wall, in units of one pane height. The same numbers place the HTML and the light. */
export const WALL = { label: 1.08, apart: 0.13, between: 0.17, intro: 1.9, before: 2, after: 4 };

export type Bay = { x: number; pane: number; width: number };

/** Hangs panes of the given widths close together, each with its label above it. `start` is kept free for an introduction. */
export function hang(widths: number[], start: number) {
  let x = WALL.before + start;
  const bays = widths.map((width): Bay => { const bay = { x, pane: x, width }; x += width + WALL.between; return bay; });
  return { bays, length: x + WALL.after };
}

/** A single pane with its label on the left. */
export function alone(width: number, start: number) {
  const x = WALL.before + start, place: Bay = { x, pane: x + WALL.label + WALL.apart, width };
  return { place, length: place.pane + width + WALL.after };
}
