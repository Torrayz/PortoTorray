'use client';

import { useEffect, useRef, useState } from 'react';
import { DEFAULT_THEME, getTheme, THEME_KEY, themes, type ThemeId } from '@/lib/themes';

export function ThemePicker() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeId>(DEFAULT_THEME);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => { setTheme(getTheme(document.documentElement.dataset.theme).id); }, []);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); box.current?.querySelector('button')?.focus(); } };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [open]);

  function pick(id: ThemeId) {
    document.documentElement.dataset.theme = id;
    try { localStorage.setItem(THEME_KEY, id); } catch { /* private mode: the choice lasts for this visit */ }
    setTheme(id);
  }

  return (
    <div className="theme" ref={box}>
      <button type="button" className="theme-toggle" aria-expanded={open} aria-controls="theme-list" aria-label="Ganti warna situs" onClick={() => setOpen(!open)}><span /></button>
      <div className="theme-list" id="theme-list" role="group" aria-label="Warna situs" hidden={!open}>
        {themes.map(({ id, label, swatch }) => (
          <button type="button" key={id} aria-pressed={theme === id} onClick={() => pick(id)}><span style={{ background: swatch }} />{label}</button>
        ))}
      </div>
    </div>
  );
}
