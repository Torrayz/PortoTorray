import type { PublicCredential } from '@/lib/supabase';
import { profile } from '@/content/profile';

const formatDate = (date: string) =>
  new Date(date + 'T00:00:00Z').toLocaleDateString('id-ID', { year: 'numeric', month: 'long', timeZone: 'UTC' });

/** Real records when there are any; otherwise the planned categories, clearly marked as unpublished. */
export function Certificates({ items }: { items: PublicCredential[] }) {
  return (
    <ul className="rows cert-rows">
      {items.length
        ? items.map((c) => (
          <li key={c.id}>
            <h3>{c.title}</h3>
            <p>{c.issuer}{c.summary && <><br />{c.summary}</>}</p>
            <p>
              {c.issued_on && formatDate(c.issued_on)}
              {c.verification_url && <><br /><a className="link" href={c.verification_url} target="_blank" rel="noopener noreferrer">Lihat bukti</a></>}
            </p>
          </li>
        ))
        : profile.certificates.map(({ name, detail }) => (
          <li key={name}><h3>{name}</h3><p>{detail}</p><p>Belum dipublikasikan</p></li>
        ))}
    </ul>
  );
}
