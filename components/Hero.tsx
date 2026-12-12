'use client';

import Link from 'next/link';
import type { PointerEvent } from 'react';
import { ArrowDown, BriefcaseBusiness, GitBranch, GraduationCap, MapPin } from 'lucide-react';
import { profile, roleLines } from '@/content/profile';

function trackPointer(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return;
  const scene = event.currentTarget;
  const rect = scene.getBoundingClientRect();
  scene.style.setProperty('--x', String((event.clientX - rect.left) / rect.width - 0.5));
  scene.style.setProperty('--y', String((event.clientY - rect.top) / rect.height - 0.5));
}

function Portrait() {
  return (
    <div
      className="portrait"
      onPointerMove={trackPointer}
      onPointerLeave={({ currentTarget }) => {
        currentTarget.style.removeProperty('--x');
        currentTarget.style.removeProperty('--y');
      }}
    >
      <div className="portrait-layers">
        <div className="portrait-sun" />
        <div className="orbit orbit-back" />
        <img
          className="portrait-photo"
          src="/torrayz.webp"
          width="600"
          height="900"
          fetchPriority="high"
          alt="Tri Puji Antoro (Torrayz)"
        />
        <div className="orbit orbit-front" />
        <img className="key key-shell" src="/key-shell.webp" width="360" height="360" alt="" />
        <img className="key key-code" src="/key-code.webp" width="360" height="360" alt="" />
        <img className="key key-braces" src="/key-braces.webp" width="360" height="360" alt="" />
      </div>
    </div>
  );
}

export function Hero({ repoCount }: { repoCount: number }) {
  return (
    <section className="hero" id="home">
      <div className="container hero-grid-layout">
        <div className="hero-intro">
          <p className="overline">
            <span className="overline-rule" />
            {profile.name}
          </p>
          <h1 lang="en">
            {roleLines[0]} <br />
            {roleLines[1]} <br />
            <em>{roleLines[2]}.</em>
          </h1>
          <p className="hero-lead">{profile.headline}</p>
          <div className="hero-buttons">
            <Link className="btn btn-light" href="#work">
              Lihat proyek <ArrowDown size={18} aria-hidden />
            </Link>
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline-dark"
            >
              <img src="/skill-logos/github.svg" width="19" height="19" alt="" /> GitHub
            </a>
          </div>
        </div>
        <Portrait />
      </div>
      <div className="container hero-facts">
        <div className="fact">
          <BriefcaseBusiness aria-hidden />
          <div>
            <strong>{profile.companyRole}</strong>
            {profile.company}
          </div>
        </div>
        <div className="fact">
          <GraduationCap aria-hidden />
          <div>
            <strong>S1 Teknik Informatika</strong>UNPAM · Sedang ditempuh
          </div>
        </div>
        <div className="fact">
          <GitBranch aria-hidden />
          <div>
            <strong>{repoCount || 'GitHub'}</strong>Public repositories
          </div>
        </div>
        <div className="fact">
          <MapPin aria-hidden />
          <div>
            <strong>Tangerang, Banten</strong>Indonesia
          </div>
        </div>
      </div>
    </section>
  );
}
