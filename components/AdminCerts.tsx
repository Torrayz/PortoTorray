'use client';

import { Fragment, useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import type { User } from '@supabase/supabase-js';
import { getBrowserSupabase, type Credential } from '@/lib/supabase';
import css from './AdminCerts.module.css';

const BUCKET = 'torrayz-private-credentials', MAX_SIZE = 6 * 1024 * 1024;
/** Accepted proof files and the extension each is stored with. */
const FILE_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' };
/** The database only accepts these values; the labels are for people. */
const CATEGORIES = { TOEFL: 'TOEFL', BNSP: 'BNSP', Programming: 'Pemrograman', Other: 'Lainnya' };

type Status = Credential['status'];
type Draft = { title: string; category: string; issuer: string; issued_on: string; summary: string; verification_url: string; status: Status };
const EMPTY: Draft = { title: '', category: 'Programming', issuer: '', issued_on: '', summary: '', verification_url: '', status: 'draft' };

export function AdminCerts() {
  const supabase = getBrowserSupabase(), picker = useRef<HTMLInputElement>(null);
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(Boolean(supabase));
  /** The account that turned out to be the owner's. */
  const [owner, setOwner] = useState(''), authorized = user !== null && user.id === owner;
  const [draft, setDraft] = useState(EMPTY);
  const [rows, setRows] = useState<Credential[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  /** Counts what was saved: every new certificate gets fresh fields, so none of them is marked as a mistake. */
  const [saved, setSaved] = useState(0);
  const change = (part: Partial<Draft>) => setDraft((now) => ({ ...now, ...part }));

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    void supabase.auth.getUser().then(({ data }) => { if (active) { setUser(data.user); setChecking(false); } });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => { active = false; subscription.unsubscribe(); };
  }, [supabase]);

  const refresh = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from('portfolio_credentials').select('*').order('created_at', { ascending: false });
    if (error) setNotice(`Daftar sertifikat gagal dimuat: ${error.message}`); else setRows((data ?? []) as Credential[]);
  }, [supabase]);

  useEffect(() => {
    if (!supabase || !user) return;
    let active = true;
    void (async () => {
      const { data, error } = await supabase.from('app_memberships').select('role').eq('user_id', user.id).eq('app_key', 'TORRAYZ_STUDIO').maybeSingle();
      if (!active) return;
      if (error || !['owner', 'admin'].includes(data?.role ?? '')) { setNotice('Akun ini bukan pemilik portofolio.'); return; }
      setOwner(user.id); await refresh();
    })();
    return () => { active = false; };
  }, [supabase, user, refresh]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    const data = new FormData(event.currentTarget);
    setBusy(true); setNotice('');
    const { error } = await supabase.auth.signInWithPassword({ email: String(data.get('email')).trim(), password: String(data.get('password')) });
    setBusy(false);
    if (error) setNotice(error.code === 'invalid_credentials' ? 'Email atau kata sandinya salah.' : `Belum bisa masuk: ${error.message}`);
  }

  function signOut() {
    setNotice(''); setOwner(''); setRows([]);
    void supabase?.auth.signOut();
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !authorized || !user) return;
    const file = picker.current?.files?.[0], link = draft.verification_url.trim();
    if (draft.status === 'published' && !file && !link) { setNotice('Tambahkan berkas bukti atau tautan verifikasi sebelum menerbitkan.'); return; }
    if (file && (file.size > MAX_SIZE || !FILE_TYPES[file.type])) { setNotice('Berkas harus JPG, PNG, WEBP, atau PDF dan paling besar 6 MB.'); return; }
    setBusy(true); setNotice('');
    let storage_path: string | null = null;
    if (file) {
      storage_path = `${user.id}/${crypto.randomUUID()}.${FILE_TYPES[file.type]}`;
      const { error } = await supabase.storage.from(BUCKET).upload(storage_path, file, { cacheControl: '3600', upsert: false, contentType: file.type });
      if (error) { setNotice(`Berkas gagal diunggah: ${error.message}`); setBusy(false); return; }
    }
    const { error } = await supabase.from('portfolio_credentials').insert({
      title: draft.title.trim(), category: draft.category, issuer: draft.issuer.trim(), issued_on: draft.issued_on || null, summary: draft.summary.trim(),
      verification_url: link || null, status: draft.status, storage_path, created_by: user.id,
    });
    if (error) {
      if (storage_path) await supabase.storage.from(BUCKET).remove([storage_path]);
      setNotice(`Sertifikat gagal disimpan: ${error.message}`);
    } else {
      setNotice(draft.status === 'published' ? 'Sertifikat tersimpan dan tampil di situs.' : 'Sertifikat tersimpan sebagai draf.');
      setDraft(EMPTY); setSaved((count) => count + 1);
      await refresh();
    }
    setBusy(false);
  }

  async function setStatus(row: Credential, status: Status) {
    if (!supabase || !authorized) return;
    setBusy(true);
    const { error } = await supabase.from('portfolio_credentials').update({ status, updated_at: new Date().toISOString() }).eq('id', row.id);
    if (error) setNotice(`Status gagal diubah: ${error.message}`);
    else { setNotice(status === 'published' ? 'Sertifikat diterbitkan.' : 'Sertifikat dikembalikan ke draf.'); await refresh(); }
    setBusy(false);
  }

  async function showProof(row: Credential) {
    if (!supabase || !row.storage_path) return;
    const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(row.storage_path, 60);
    if (error) setNotice('Berkas bukti belum bisa dibuka.'); else if (data?.signedUrl) window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
  }

  async function remove(row: Credential) {
    if (!supabase || !authorized || !window.confirm(`Hapus sertifikat "${row.title}" untuk selamanya?`)) return;
    setBusy(true);
    const { error } = await supabase.from('portfolio_credentials').delete().eq('id', row.id);
    if (error) setNotice(`Sertifikat gagal dihapus: ${error.message}`);
    else {
      if (row.storage_path) await supabase.storage.from(BUCKET).remove([row.storage_path]);
      setNotice('Sertifikat dihapus.'); await refresh();
    }
    setBusy(false);
  }

  const message = <p role="status" className={css.notice}>{notice}</p>;
  if (!supabase) return <p className="lead">Supabase belum disambungkan. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, lalu jalankan ulang situsnya.</p>;
  if (checking) return <p className="lead" role="status">Memeriksa akun</p>;
  if (!user) {
    return (
      <form onSubmit={signIn} className={css.form}>
        <label>Email<input type="email" name="email" required autoComplete="email" /></label>
        <label>Kata sandi<input type="password" name="password" required autoComplete="current-password" /></label>
        <button className="btn" disabled={busy}>{busy ? 'Memeriksa' : 'Masuk'}</button>
        {message}
      </form>
    );
  }
  if (!authorized) return <div className={css.form}>{message}<button type="button" className="btn btn-line" onClick={signOut}>Keluar</button></div>;

  return (
    <div className={css.desk}>
      <form className={css.form} onSubmit={save}>
        <h2 className="t2">Tambah sertifikat</h2>
        <Fragment key={saved}>
          <label>Nama sertifikat<input value={draft.title} onChange={(e) => change({ title: e.target.value })} minLength={3} maxLength={150} required /></label>
          <label className={css.half}>Jenis<select value={draft.category} onChange={(e) => change({ category: e.target.value })}>{Object.entries(CATEGORIES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label className={css.half}>Tanggal terbit<input type="date" value={draft.issued_on} onChange={(e) => change({ issued_on: e.target.value })} /></label>
          <label>Penerbit, sesuai yang tertulis di sertifikat<input value={draft.issuer} onChange={(e) => change({ issuer: e.target.value })} minLength={2} maxLength={150} required /></label>
          <label>Ringkasan<textarea value={draft.summary} onChange={(e) => change({ summary: e.target.value })} maxLength={1000} rows={3} /></label>
          <label>Tautan verifikasi, kalau ada<input type="url" value={draft.verification_url} onChange={(e) => change({ verification_url: e.target.value })} placeholder="https://" pattern="https://.*" maxLength={500} /></label>
          <label>Berkas bukti, tetap pribadi (JPG, PNG, WEBP, atau PDF sampai 6 MB)<input ref={picker} type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" /></label>
          <label>Tampil di situs<select value={draft.status} onChange={(e) => change({ status: e.target.value as Status })}><option value="draft">Belum, simpan sebagai draf</option><option value="published">Ya, terbitkan keterangannya</option></select></label>
        </Fragment>
        <button className="btn" disabled={busy}>{busy ? 'Menyimpan' : 'Simpan sertifikat'}</button>
        {message}
      </form>
      <section aria-labelledby="tersimpan">
        <h2 id="tersimpan" className="t2">Tersimpan</h2>
        {rows.length ? (
          <ul className={css.rows}>
            {rows.map((row) => (
              <li key={row.id}>
                <h3 className="t3">{row.title}</h3>
                <p>{row.issuer}. {row.status === 'published' ? 'Tampil di situs.' : 'Masih draf.'}</p>
                <div>
                  <button type="button" className="link" disabled={busy} onClick={() => setStatus(row, row.status === 'draft' ? 'published' : 'draft')}>{row.status === 'draft' ? 'Terbitkan' : 'Jadikan draf'}</button>
                  {row.storage_path && <button type="button" className="link" onClick={() => showProof(row)}>Buka bukti</button>}
                  <button type="button" className={`link ${css.remove}`} disabled={busy} onClick={() => remove(row)}>Hapus</button>
                </div>
              </li>
            ))}
          </ul>
        ) : <p className={css.none}>Belum ada sertifikat. Tambahkan yang pertama lewat formulir.</p>}
        <p className={css.account}>Masuk sebagai {user.email}. <button type="button" className="link" onClick={signOut}>Keluar</button></p>
      </section>
    </div>
  );
}
