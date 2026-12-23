/** Page colours live in app/globals.css under the same ids; the tints and lights below drive the 3D story. */
export type ThemeId = 'malam' | 'hutan' | 'anggur' | 'terang';
type Rgb = [number, number, number];
export type Theme = { id: ThemeId; label: string; swatch: string; dark: boolean; rim: number; tints: Rgb[] };

/** Tints per stage: assembled, interface, AI, data, server, assembled. */
export const themes: Theme[] = [
  { id: 'malam', label: 'Malam', swatch: '#1b2a56', dark: true, rim: 0x7c9bff, tints: [[16, 24, 48], [21, 34, 94], [74, 29, 30], [8, 58, 54], [27, 37, 66], [16, 24, 48]] },
  { id: 'hutan', label: 'Hutan', swatch: '#14493c', dark: true, rim: 0x74e0bd, tints: [[10, 38, 32], [16, 44, 74], [72, 36, 24], [9, 66, 52], [20, 42, 46], [10, 38, 32]] },
  { id: 'anggur', label: 'Anggur', swatch: '#5c1830', dark: true, rim: 0xff9a8c, tints: [[44, 14, 28], [38, 24, 78], [92, 28, 26], [18, 54, 54], [42, 24, 46], [44, 14, 28]] },
  { id: 'terang', label: 'Terang', swatch: '#e1e7f1', dark: false, rim: 0xffffff, tints: [[225, 231, 241], [217, 225, 250], [250, 226, 216], [211, 236, 228], [214, 220, 233], [225, 231, 241]] },
];
export const DEFAULT_THEME: ThemeId = 'malam';
export const THEME_KEY = 'torrayz-theme';
export const getTheme = (id?: string) => themes.find((t) => t.id === id) ?? themes[0];

/** Runs before first paint. `?tema=hutan` opens a page in a given theme. */
export const themeScript = `(function(){try{var a=${JSON.stringify(themes.map((t) => t.id))},q=new URLSearchParams(location.search).get('tema'),s=localStorage.getItem('${THEME_KEY}'),t=a.indexOf(q)>-1?q:a.indexOf(s)>-1?s:null;if(t){document.documentElement.dataset.theme=t;if(t===q)localStorage.setItem('${THEME_KEY}',t)}}catch(e){}})()`;
