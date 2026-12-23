import 'react';

declare module 'react' {
  /** Custom properties are ordinary values here: spectral colours, widths and progress are handed to CSS this way. */
  interface CSSProperties { [property: `--${string}`]: string | number | undefined }
}
