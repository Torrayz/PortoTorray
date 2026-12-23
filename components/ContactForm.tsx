'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import css from './ContactForm.module.css';

const topics = [
  { value: 'Project collaboration', label: 'Kolaborasi proyek' },
  { value: 'Product idea', label: 'Ide produk atau aplikasi' },
  { value: 'Technical discussion', label: 'Diskusi teknis' },
  { value: 'Other', label: 'Lainnya' },
];

type State = { kind: 'idle' | 'busy' | 'sent' } | { kind: 'error'; text: string };

export function ContactForm() {
  /** When the form appeared and when it was first touched. */
  const opened = useRef(0), touched = useRef(0);
  const [state, setState] = useState<State>({ kind: 'idle' });
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { opened.current = Date.now(); }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.kind === 'busy') return;
    setState({ kind: 'busy' });
    const data = new FormData(event.currentTarget);
    // The server turns away forms sent within a second (robots) or after 45 minutes. Counting from the first touch lets people read in peace.
    const first = touched.current || opened.current, startedAt = Date.now() - first > 1500 ? first : opened.current;
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(['name', 'email', 'subject', 'message', 'website'].map((key) => [key, data.get(key)])), startedAt }),
      });
      const result = (await response.json()) as { ok?: boolean; message?: string };
      if (!response.ok || !result.ok) throw new Error(result.message || 'Pesan belum terkirim. Coba lagi sebentar lagi.');
      form.current?.reset();
      opened.current = Date.now(); touched.current = 0;
      setState({ kind: 'sent' });
    } catch (error) {
      const offline = error instanceof TypeError || error instanceof SyntaxError;
      setState({ kind: 'error', text: offline || !(error instanceof Error) ? 'Pesan belum terkirim karena sambungan terputus. Tulisanmu masih ada, coba kirim lagi.' : error.message });
    }
  }

  return (
    <form ref={form} onSubmit={submit} onFocus={() => { touched.current ||= Date.now(); }} className={css.form}>
      <label className={css.half}>Nama<input required minLength={2} maxLength={90} name="name" autoComplete="name" /></label>
      <label className={css.half}>Email<input required type="email" maxLength={180} name="email" autoComplete="email" /></label>
      <fieldset>
        <legend>Topik</legend>
        {topics.map(({ value, label }, i) => (
          <label key={value}><input type="radio" name="subject" value={value} defaultChecked={i === 0} /><span>{label}</span></label>
        ))}
      </fieldset>
      <label>Pesan<textarea name="message" minLength={20} maxLength={4000} required rows={4} aria-describedby="pesan-bantuan" /></label>
      <p id="pesan-bantuan" className={css.help}>Minimal 20 karakter. Pesan masuk ke kotak masuk pribadi dan tidak ditampilkan ke publik.</p>
      <label className="honeypot" aria-hidden="true">Kosongkan<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <div className={css.end}>
        <button className={css.send} aria-disabled={state.kind === 'busy' || undefined} type="submit">{state.kind === 'busy' ? 'Mengirim pesan' : 'Kirim pesan'}</button>
        <p role="status" className={css.status} data-kind={state.kind}>
          {state.kind === 'sent' && 'Pesan terkirim. Terima kasih sudah menghubungi saya.'}
          {state.kind === 'error' && state.text}
        </p>
      </div>
    </form>
  );
}
