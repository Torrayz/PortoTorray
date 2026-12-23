'use client';

import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { profile } from '@/content/profile';
import type { PublicRepository } from '@/lib/github';
import { lineOf } from '@/lib/spectrum';
import css from './Archive.module.css';

const FIRST = 12;

/** Every public repository, asked from GitHub when the reader gets close, so the page itself never waits for it. */
export function Archive() {
  const root = useRef<HTMLElement>(null);
  const [repos, setRepos] = useState<PublicRepository[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState('');
  const [archived, setArchived] = useState(false);
  const [all, setAll] = useState(false);
  const words = useDeferredValue(query.trim().toLowerCase());

  useEffect(() => {
    let left = false;
    const sight = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      sight.disconnect();
      fetch('/api/github').then((response) => (response.ok ? response.json() : Promise.reject()))
        .then(({ repositories }: { repositories?: PublicRepository[] }) => { if (left) return; if (repositories?.length) setRepos(repositories); else setFailed(true); })
        .catch(() => { if (!left) setFailed(true); });
    }, { rootMargin: '600px 0px' });
    sight.observe(root.current!);
    return () => { left = true; sight.disconnect(); };
  }, []);

  const languages = useMemo(() => Array.from(new Set((repos ?? []).flatMap((repo) => repo.language ?? []))).sort(), [repos]);
  const matches = useMemo(() => (repos ?? []).filter((repo) =>
    (archived || !repo.archived) && (!language || repo.language === language) && `${repo.name} ${repo.description} ${repo.language}`.toLowerCase().includes(words)), [repos, words, language, archived]);
  const shown = all ? matches : matches.slice(0, FIRST);

  return (
    <section ref={root} className={css.root} aria-labelledby="repositori">
      <div className={css.head}>
        <h2 id="repositori" className="t2">Semua kode</h2>
        <p className="lead">Repositori publik saya di GitHub, termasuk latihan kuliah dan eksperimen kecil.</p>
      </div>
      {!repos ? (
        <p className={css.state} role="status">
          {failed ? <>Daftarnya belum bisa diambil dari GitHub. <a className="link" href={`${profile.github}?tab=repositories`} target="_blank" rel="noopener noreferrer">Buka langsung di GitHub</a></> : 'Mengambil daftar dari GitHub'}
        </p>
      ) : (
        <>
          <div className={css.tools}>
            <label>Cari<input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nama atau teknologi" /></label>
            <label>Bahasa<select value={language} onChange={(e) => setLanguage(e.target.value)}><option value="">Semua bahasa</option>{languages.map((name) => <option key={name}>{name}</option>)}</select></label>
            <label className={css.check}><input type="checkbox" checked={archived} onChange={(e) => setArchived(e.target.checked)} />Tampilkan yang diarsipkan</label>
          </div>
          <ul className={css.list}>
            {shown.map((repo) => (
              <li key={repo.id}>
                <h3><a href={repo.html_url} target="_blank" rel="noopener noreferrer">{repo.name}</a></h3>
                <p>{repo.description}</p>
                <p className={css.language}>{repo.language && <><i style={{ '--c': lineOf(repo.language).color }} />{repo.language}</>}{repo.archived && ' (arsip)'}</p>
              </li>
            ))}
          </ul>
          <p className={css.state} role="status">{matches.length === 0 && 'Tidak ada repositori yang cocok. Coba kata lain atau pilih semua bahasa.'}</p>
          {matches.length > shown.length && <button type="button" className="btn btn-line" onClick={() => setAll(true)}>Tampilkan semua {matches.length} repositori</button>}
        </>
      )}
    </section>
  );
}
