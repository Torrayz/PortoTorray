/** The glass letters of the home page, drawn flat. Same proportions as lib/light/glyphs.ts. */
const LETTERS: Array<[number, string]> = [
  [42, 'M-42 0H42V27H13.5V100H-13.5V27H-42Z'],
  [145, 'M0 0A50 50 0 0 1 0 100A50 50 0 0 1 0 0Z'],
  [248, 'M-40 0H9A31 31 0 0 1 18.5 60.5L45.8 100H13.6L-13 61.5V100H-40Z'],
  [343, 'M-40 0H9A31 31 0 0 1 18.5 60.5L45.8 100H13.6L-13 61.5V100H-40Z'],
  [449.5, 'M0 -1L53.8 100H-53.8Z'],
  [563, 'M-50 0H-18.45L0 28.4L18.45 0H50L13.5 56.2V100H-13.5V56.2Z'],
  [665, 'M-42 0H42V25L-2 73H42V100H-42V75L2 27H-42Z'],
];

export function Wordmark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 707 100" fill="currentColor" aria-hidden="true">
      {LETTERS.map(([x, d]) => <path key={x} transform={`translate(${x} 0)`} d={d} />)}
    </svg>
  );
}
