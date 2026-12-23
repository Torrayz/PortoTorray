/** Advance widths of the wide light cut (`.giant`), in em and including its letter spacing. Measured in the browser. */
const EM: Record<string, number> = {
  a: 0.62, b: 0.68, c: 0.59, d: 0.68, e: 0.65, f: 0.42, g: 0.67, h: 0.63, i: 0.18, j: 0.19, k: 0.59, l: 0.18, m: 1.01, n: 0.63, o: 0.66, p: 0.68, q: 0.68,
  r: 0.35, s: 0.56, t: 0.41, u: 0.62, v: 0.6, w: 0.95, x: 0.61, y: 0.6, z: 0.59, A: 0.82, B: 0.76, C: 0.82, D: 0.83, E: 0.67, F: 0.62, G: 0.86, H: 0.83,
  I: 0.2, J: 0.59, K: 0.75, L: 0.62, M: 0.99, N: 0.82, O: 0.9, P: 0.72, Q: 0.9, R: 0.74, S: 0.73, T: 0.73, U: 0.81, V: 0.8, W: 1.23, X: 0.83, Y: 0.74, Z: 0.75, ' ': 0.26,
};

/** How wide a line of large type gets, so a name can fill the page without running over the edge. */
export const ems = (text: string) => Array.from(text).reduce((sum, letter) => sum + (EM[letter] ?? 0.75), 0) * 1.02;

/** The widest single word, for screens where the name breaks into lines. */
export const widestWord = (text: string) => Math.max(...text.split(' ').map(ems));
