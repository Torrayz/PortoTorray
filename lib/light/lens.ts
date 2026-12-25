/**
 * The edge of the navigation glass bends what lies behind it. This draws the map that `feDisplacementMap` reads:
 * red moves the picture sideways, green up and down, and the grey in the middle leaves it alone.
 */
export function lensMap(width: number, height: number, bevel: number) {
  const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
  const pen = canvas.getContext('2d'); if (!pen) return '';
  const image = pen.createImageData(width, height), { data } = image;
  // A quarter circle: flat towards the middle, steep at the rim. That is how thick glass with a rounded edge refracts.
  const bend = (distance: number) => (distance >= bevel ? 0 : 1 - Math.sqrt(1 - (1 - distance / bevel) ** 2));
  const across = Float32Array.from({ length: width }, (_, x) => bend(x) - bend(width - 1 - x));
  const down = Float32Array.from({ length: height }, (_, y) => bend(y) - bend(height - 1 - y));
  for (let y = 0, i = 0; y < height; y++) for (let x = 0; x < width; x++, i += 4) data.set([128 + across[x] * 127, 128 + down[y] * 127, 128, 255], i);
  pen.putImageData(image, 0, 0);
  return canvas.toDataURL('image/png');
}
