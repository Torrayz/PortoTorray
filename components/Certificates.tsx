import type { PublicCredential } from '@/lib/supabase';
import { profile } from '@/content/profile';
import css from './Certificates.module.css';

const date = (value: string) => new Date(value + 'T00:00:00Z').toLocaleDateString('id-ID', { year: 'numeric', month: 'long', timeZone: 'UTC' });

/** Published certificates are lit panes. Until there are any, the planned ones stand there dark and say so. */
export function Certificates({ items }: { items: PublicCredential[] }) {
  return (
    <ul className={css.panes}>
      {items.length
        ? items.map(({ id, title, issuer, summary, issued_on, verification_url }) => (
          <li key={id} data-lit>
            <h2 className="t2">{title}</h2>
            <p>{issuer}</p>
            {summary && <p>{summary}</p>}
            <p className={css.state}>
              {issued_on && date(issued_on)}
              {verification_url && <a className="link" href={verification_url} target="_blank" rel="noopener noreferrer">Lihat bukti<span className="sr"> {title} (tab baru)</span></a>}
            </p>
          </li>
        ))
        : profile.certificates.map(({ name, detail }) => (
          <li key={name}><h2 className="t2">{name}</h2><p>{detail}</p><p className={css.state}>Belum dipublikasikan</p></li>
        ))}
    </ul>
  );
}
