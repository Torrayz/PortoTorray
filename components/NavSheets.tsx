import Image from 'next/image';
import Link from 'next/link';
import { facts, profile } from '@/content/profile';
import { projects } from '@/lib/projects';
import { letterOf } from '@/lib/skills';
import { Thumb } from './Pane';
import css from './NavSheets.module.css';

/** What unfolds below the navigation. Plain HTML from the server, so the menu adds no project data to the script. */
export function SkillsPanel() {
  return (
    <ul className={css.skills}>
      {profile.expertise.map(({ id, title, tools }, i) => (
        <li key={id}>
          <Link href={`/#${id}`}>
            <Image src={letterOf(i)} alt="" width={1280} height={960} sizes="22rem" quality={82} />
            <strong>{title}</strong>
            <span>{tools.join(', ')}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function WorkPanel() {
  return (
    <>
      <ul className={css.work}>
        {projects.map((project) => (
          <li key={project.slug}>
            <Link href={`/projects/${project.slug}`}><Thumb project={project} sizes="20rem" /><strong>{project.name}</strong><span>{project.category}</span></Link>
          </li>
        ))}
      </ul>
      <p className={css.end}><Link className="link" href="/projects">Semua karya dan kode</Link></p>
    </>
  );
}

export function AboutPanel() {
  return (
    <div className={css.about}>
      <Image src="/portrait.webp" alt="" width={1200} height={1800} sizes="16rem" quality={82} />
      <div>
        <p className="t2">{profile.name}</p>
        <p>{profile.headline}</p>
        <p className={css.ways}>
          <Link className="link" href="/about">Selengkapnya</Link>
          <Link className="link" href="/certificates">Sertifikat</Link>
          <a className="link" href={profile.github} target="_blank" rel="noopener noreferrer">GitHub<span className="sr"> (tab baru)</span></a>
        </p>
      </div>
      <dl>{facts.map(({ name, value }) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
    </div>
  );
}

/** The whole site on one screen of a phone. */
export function MenuSheet() {
  return (
    <nav className={css.menu} aria-label="Navigasi utama">
      <section><Link href="/#keahlian">Keahlian</Link><ul>{profile.expertise.map(({ id, title }) => <li key={id}><Link href={`/#${id}`}>{title}</Link></li>)}</ul></section>
      <section><Link href="/projects">Karya</Link><ul>{projects.map(({ slug, name }) => <li key={slug}><Link href={`/projects/${slug}`}>{name}</Link></li>)}</ul></section>
      <section><Link href="/about">Tentang</Link><p>{profile.role}, {profile.location}</p></section>
      <section className={css.call}><Link href="/contact">Hubungi saya</Link><a className="link" href={profile.github} target="_blank" rel="noopener noreferrer">GitHub<span className="sr"> (tab baru)</span></a></section>
    </nav>
  );
}
