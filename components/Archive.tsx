'use client';

import { useMemo, useState } from 'react';
import type { PublicRepository } from '@/lib/github';

const FIRST = 12;

export function Archive({ repos }: { repos: PublicRepository[] }) {
  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [all, setAll] = useState(false);

  const languages = useMemo(
    () => Array.from(new Set(repos.map((r) => r.language).filter((x): x is string => Boolean(x)))).sort(),
    [repos],
  );
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return repos.filter((r) =>
      (showArchived || !r.archived) &&
      (!language || r.language === language) &&
      [r.name, r.description, r.language].join(' ').toLowerCase().includes(q));
  }, [repos, query, language, showArchived]);
  const visible = all ? matches : matches.slice(0, FIRST);

  return (
    <section className="section" id="archive">
      <div className="section-head">
        <h2>Semua repositori</h2>
        <p>Kode publik di GitHub, termasuk latihan kuliah dan eksperimen kecil.</p>
      </div>
      {repos.length === 0 ? (
        <p className="empty">Daftar dari GitHub sedang tidak tersedia. <a className="link" href="https://github.com/Torrayz?tab=repositories" target="_blank" rel="noopener noreferrer">Buka profil GitHub</a></p>
      ) : (
        <>
          <div className="filters">
            <input id="repo-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama atau teknologi" aria-label="Cari repositori" />
            <select id="repo-language" value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Saring menurut bahasa pemrograman">
              <option value="">Semua bahasa</option>
              {languages.map((x) => <option key={x}>{x}</option>)}
            </select>
            <label><input id="repo-archived" type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} /> Termasuk arsip</label>
          </div>
          <ul className="rows repo-rows">
            {visible.map((repo) => (
              <li key={repo.id}>
                <h3><a href={repo.html_url} target="_blank" rel="noopener noreferrer">{repo.name}</a></h3>
                <p>{repo.description}</p>
                <p>{repo.language}{repo.archived && ' (arsip)'}</p>
              </li>
            ))}
          </ul>
          {matches.length === 0 && <p className="empty">Tidak ada repositori yang cocok.</p>}
          {matches.length > visible.length && (
            <button type="button" className="btn btn-line" onClick={() => setAll(true)}>Tampilkan semua ({matches.length})</button>
          )}
        </>
      )}
    </section>
  );
}
