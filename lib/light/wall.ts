import { clamp } from './motion';

/** Where an element stands on the wall, in units, measured from its lower left corner. Transforms are ignored on purpose. */
export function measure(el: HTMLElement, world: HTMLElement, unit: number) {
  let x = 0, y = 0;
  for (let node: HTMLElement | null = el; node && node !== world; node = node.offsetParent as HTMLElement | null) { x += node.offsetLeft; y += node.offsetTop; }
  return { x: x / unit, y: -(y + el.offsetHeight) / unit, w: el.offsetWidth / unit, h: el.offsetHeight / unit };
}

const linear = (v: number) => (v / 255) ** 2.2;

/** Brings a screenshot to an even brightness and takes most of the white out, so a pale screen still throws the colour it was designed in. */
function tint(area: ImageData) {
  const d = area.data, split = (i: number) => { const c = [linear(d[i]), linear(d[i + 1]), linear(d[i + 2])]; return { c, white: Math.min(...c) * 0.86 }; };
  let total = 0;
  for (let i = 0; i < d.length; i += 16) { const { c, white } = split(i); total += c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1 - white; }
  const gain = clamp(0.36 / (total / (d.length / 16) + 0.004), 0.6, 8);
  for (let i = 0; i < d.length; i += 4) { const { c, white } = split(i); for (let k = 0; k < 3; k++) d[i + k] = 255 * clamp((c[k] - white) * gain) ** (1 / 2.2); }
  return area;
}

/**
 * One picture of everything that shines on the wall: screenshots (`data-light`), spectra (`data-lines`) and words (`data-glow`).
 * The room works out all of its light from this picture.
 */
export async function paintWall(world: HTMLElement, unit: number, length: number, height: number, widest: number) {
  const wall = document.createElement('canvas'), scale = Math.min(widest / length, 420);
  wall.width = Math.round(length * scale); wall.height = Math.round(height * scale);
  const pen = wall.getContext('2d', { willReadFrequently: true })!, all = (name: string) => Array.from(world.querySelectorAll<HTMLElement>(name));
  const place = (el: HTMLElement) => { const { x, y, w, h } = measure(el, world, unit); return { x: Math.round(x * scale), y: wall.height - Math.round((y + h) * scale), w: Math.round(w * scale), h: Math.round(h * scale) }; };
  pen.fillStyle = '#000'; pen.fillRect(0, 0, wall.width, wall.height);

  await Promise.all(all('[data-light]').map(async (pane) => {
    const { x, y, w, h } = place(pane), image = new Image(); image.src = pane.dataset.light!;
    try { await image.decode(); } catch { return; }
    pen.drawImage(image, x, y, w, h);
    pen.putImageData(tint(pen.getImageData(x, y, w, h)), x, y);
  }));

  pen.globalCompositeOperation = 'lighter';
  for (const pane of all('[data-lines]')) {
    const { x, y, w, h } = place(pane), half = h * 0.07;
    for (const [at, colour] of JSON.parse(pane.dataset.lines!) as [number, string][]) {
      const middle = x + at * w, spread = pen.createLinearGradient(middle - half, 0, middle + half, 0);
      spread.addColorStop(0, '#000'); spread.addColorStop(0.5, colour); spread.addColorStop(1, '#000');
      pen.fillStyle = spread; pen.fillRect(middle - half, y, half * 2, h);
    }
  }

  await document.fonts.ready;
  for (const word of all('[data-glow]')) {
    const { x, y, w, h } = place(word), style = getComputedStyle(word), text = word.textContent ?? '';
    pen.font = `${style.fontWeight} ${(parseFloat(style.fontSize) / unit) * scale}px ${style.fontFamily}`;
    if ('fontStretch' in pen) pen.fontStretch = 'extra-expanded';
    const ink = pen.measureText(text), foot = (h - ink.fontBoundingBoxAscent - ink.fontBoundingBoxDescent) / 2 + ink.fontBoundingBoxDescent;
    pen.save(); pen.translate(x, y + h - foot); pen.scale(w / Math.max(ink.width, 1), 1);
    // Glass letters bend each colour a little differently.
    for (const [colour, shift] of [['#f00', -1], ['#0f0', 0], ['#00f', 1]] as const) { pen.fillStyle = colour; pen.fillText(text, shift * scale * 0.014, 0); }
    pen.restore();
  }
  return wall;
}
