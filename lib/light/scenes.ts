import { ADVANCE } from './glyphs';
import { mix } from './motion';
import type { Pose, Vec2 } from './renderer';

/**
 * One camera, five stops: the whole word, then O, A, Y and Z.
 * Positions are relative to the letter a stop looks at, so changing the spacing of the word never breaks a composition.
 */
type Stop = {
  letter: number | null;
  /** Space between letters, and how far the word is broken into two rows (0 or 1). */
  gap: number; stack: number;
  target: Vec2; distance: number; pitch: number; fov: number; shift: Vec2;
  aim: Vec2; angle: number; half: number; lines: [number, number, number]; power: number;
  /** How far the lamp turns from edge to edge, in radians. */
  reach: number;
  exposure: number; lens: [number, number, number]; shade: Pose['shade'];
  /** A strong beam heads for the text here, so the shade reaches as far as the paragraph does. */
  over?: true;
};

const O = 1, A = 4, Y = 5, Z = 6;
const SINGLE: Stop['lines'] = [4, 0.18, 0];

const wide: Stop[] = [
  { letter: null, gap: 0.11, stack: 0, target: [0, -1.12], distance: 9.4, pitch: 0.88, fov: 0.58, shift: [0, 0], aim: [0, 0], angle: -1.72, half: 3.64, lines: [1.04, 0.2, 0.012], power: 1.6, reach: 0.62, exposure: 1.5, lens: [0.22, 1.5, 0.22], shade: [0, 1, -0.7, 0.88, 0.05] },
  { letter: O, gap: 3.6, stack: 0, target: [0, -0.75], distance: 6.2, pitch: 0.72, fov: 0.5, shift: [-0.52, 0], aim: [0, 0], angle: -1.6, half: 0.52, lines: [0.16, 0.06, 0], power: 2.2, reach: 0.36, exposure: 1.5, lens: [0.22, 1.5, 0.22], shade: [0.88, 0.47, -1.06, 0.95, 0.06] },
  { letter: A, gap: 3.6, stack: 0, target: [0, -0.55], distance: 6.4, pitch: 0.72, fov: 0.5, shift: [-0.3, 0], aim: [-0.16, 0], angle: -1.25, half: 0.09, lines: SINGLE, power: 4, reach: 0.3, exposure: 1.5, lens: [0.22, 1.5, 0.22], shade: [0.88, 0.47, -1.15, 0.7, 0.1] },
  { letter: Y, gap: 3.6, stack: 0, target: [0, -0.62], distance: 6.2, pitch: 0.72, fov: 0.5, shift: [-0.46, 0], aim: [0, 0], angle: -1.5708, half: 0.42, lines: [0.28, 0.09, 0], power: 2.4, reach: 0.3, exposure: 1.5, lens: [0.22, 1.5, 0.22], shade: [0.6, 0.8, -0.98, 0.7, 0.05], over: true },
  { letter: Z, gap: 3.6, stack: 0, target: [0, -0.2], distance: 6, pitch: 0.66, fov: 0.5, shift: [-0.46, 0], aim: [-0.05, 0.3], angle: -0.8, half: 0.09, lines: SINGLE, power: 3.6, reach: 0.3, exposure: 1.5, lens: [0.22, 1.5, 0.22], shade: [0.88, 0.47, -1.1, 0.7, 0.08] },
];

const tall: Stop[] = [
  { ...wide[0], gap: 0.1, stack: 1, target: [0, -1.9], distance: 14.6, pitch: 0.6, fov: 0.6, aim: [0, 0.6], half: 2.2, lines: [0.5, 0.15, 0.012], power: 1.8, exposure: 1.6, shade: [0, 1, -0.62, 0.72, 0.05] },
  { ...wide[1], target: [0, -1.3], distance: 8.4, shift: [0, 0], shade: [0, 1, -0.55, 0.66, 0.05] },
  { ...wide[2], target: [0.1, -1.25], distance: 8.6, shift: [0, 0], shade: [0, 1, -0.55, 0.66, 0.05] },
  { ...wide[3], target: [0, -1.25], distance: 8.4, shift: [0, 0], shade: [0, 1, -0.55, 0.66, 0.05] },
  { ...wide[4], target: [0, -1.1], distance: 8.4, shift: [0, 0], shade: [0, 1, -0.55, 0.66, 0.05] },
];

export const LAST_STOP = wide.length - 1;
/** Where the lamp rests: slightly to the right, so the A throws its colours across the picture. */
export const LAMP_REST = 0.48;

const mixAll = <T extends number[]>(a: T, b: T, t: number) => a.map((v, i) => mix(v, b[i], t)) as T;

function rowCentres(ids: number[], gap: number) {
  let x = -(ids.reduce((sum, i) => sum + ADVANCE[i], 0) + gap * (ids.length - 1)) / 2;
  return ids.map((i) => { const centre = x + ADVANCE[i] / 2; x += ADVANCE[i] + gap; return centre; });
}

function place(gap: number, stack: number) {
  const one = rowCentres([0, 1, 2, 3, 4, 5, 6], gap), two = [...rowCentres([0, 1, 2], gap), ...rowCentres([3, 4, 5, 6], gap)];
  const letters = new Float32Array(28);
  one.forEach((x, i) => letters.set([mix(x, two[i], stack), mix(0, i < 3 ? 0.6 : -0.6, stack), 1, 0], i * 4));
  return letters;
}

/** Widens the shade until it covers a paragraph whose upper right corner is at `corner` (-1 to 1). */
const cover = ({ over, shade: [x, y, from, width, keep] }: Stop, corner?: Vec2): Pose['shade'] => [x, y, over && corner ? Math.max(from, corner[0] * x + corner[1] * y - width * 0.4) : from, width, keep];

/**
 * @param progress 0 is the word, 1 to 4 are the letters; fractions travel between them.
 * @param lamp -1 (left) to 1 (right).
 * @param corners where the paragraph of every stop reaches furthest into the picture.
 */
export function poseAt(progress: number, lamp: number, aspect: number, corners: (Vec2 | undefined)[] = []): Pose {
  const portrait = aspect < 0.86, stops = portrait ? tall : wide;
  const p = Math.min(Math.max(progress, 0), LAST_STOP), i = Math.min(Math.floor(p), LAST_STOP - 1);
  const linear = p - i, t = linear * linear * (3 - 2 * linear), a = stops[i], b = stops[i + 1];
  // The word opens up quickly, then the camera flies through the gap.
  // Beside a single letter there is room for the whole width of the screen, so its neighbours stay out of the picture.
  const apart = (s: Stop) => (s.letter === null ? s.gap : s.gap * Math.max(1, 1 + (aspect - 1.55) * 0.56));
  const open = Math.min(t * 1.35, 1), gap = mix(apart(a), apart(b), open), stack = mix(a.stack, b.stack, open), letters = place(gap, stack);
  const at = (s: Stop): Vec2 => (s.letter === null ? [0, 0] : [letters[s.letter * 4], letters[s.letter * 4 + 1]]);
  const anchor = mixAll(at(a), at(b), t), travel = Math.sin(Math.PI * t);
  const add = (v: Vec2): Vec2 => [anchor[0] + v[0], anchor[1] + v[1]];
  // Narrow landscape windows step back; there the letter also moves nearer to the middle.
  const room = portrait ? Math.max(0.46 / aspect, 0.72) : Math.max(1, 1.6 / aspect), side = portrait ? 1 : Math.min(Math.max((aspect - 0.7) / 0.9, 0), 1.25);
  const shift = mixAll(a.shift, b.shift, t);
  return {
    target: add(mixAll(a.target, b.target, t)), distance: mix(a.distance, b.distance, t) * room + travel * 1.1,
    pitch: mix(a.pitch, b.pitch, t), yaw: 0, fov: mix(a.fov, b.fov, t), shift: [shift[0] * side, shift[1]],
    letters, height: 0.34,
    beam: {
      aim: add(mixAll(a.aim, b.aim, t)), angle: mix(a.angle, b.angle, t) - (lamp - LAMP_REST) * mix(a.reach, b.reach, t) / 2 * 1.2,
      half: mix(a.half, b.half, t), spread: 0, lines: mixAll(a.lines, b.lines, t), power: mix(a.power, b.power, t),
    },
    exposure: mix(a.exposure, b.exposure, t), lens: mixAll(a.lens, b.lens, t), shade: mixAll(cover(a, corners[i]), cover(b, corners[i + 1]), t),
  };
}
