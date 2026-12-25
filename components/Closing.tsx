import Link from 'next/link';
import { facts, profile } from '@/content/profile';
import { ContactForm } from './ContactForm';
import { Sheets } from './Sheets';
import { Wordmark } from './Wordmark';
import css from './Closing.module.css';

/**
 * Every page ends in light: a red, a green and a blue sheet slide over each other and add up to white paper.
 * The dark text is there from the start and becomes readable when the light arrives.
 * `page` is the contact page itself, where the sheets come together on their own.
 */
export function Closing({ form = false, page = false }: { form?: boolean; page?: boolean }) {
  const Root = page ? 'div' : 'footer', Title = page ? 'h1' : 'h2';
  return (
    <Root className={`${css.root} ${page ? css.page : ''}`} id="kontak">
      <Sheets alone={page} />
      <div className={css.body}>
        <div className={css.head}>
          <Title className="t1">Ceritakan yang ingin kamu bangun</Title>
          <p className="lead">Tulis kebutuhan atau pertanyaanmu. Saya baca sendiri setiap pesan yang masuk.</p>
          {!form && <Link className={css.write} href="/contact">Tulis pesan</Link>}
          <dl className={css.facts}>{facts.map(({ name, value }) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
        </div>
        {form && <ContactForm />}
        <div className={css.foot}>
          <p>{profile.name}</p>
          <nav aria-label="Navigasi bawah">
            <Link className="link" href="/projects">Karya</Link>
            <Link className="link" href="/about">Tentang</Link>
            <Link className="link" href="/certificates">Sertifikat</Link>
            <a className="link" href={profile.github} target="_blank" rel="noopener noreferrer">GitHub<span className="sr"> (tab baru)</span></a>
          </nav>
        </div>
        <Wordmark className={css.mark} />
      </div>
    </Root>
  );
}
