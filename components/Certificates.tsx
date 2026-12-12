import Link from'next/link';import{ArrowUpRight,FileBadge2,FileText,ShieldCheck}from'lucide-react';
import type{PublicCredential}from'@/lib/supabase';import{Reveal}from'./Reveal';
const placeholders=[{title:'TOEFL',subtitle:'Language proficiency',icon:FileText},{title:'BNSP',subtitle:'Professional competency',icon:ShieldCheck},{title:'Programming',subtitle:'Technical courses',icon:FileBadge2}];
export function Certificates({items=[],compact=false}:{items?:PublicCredential[];compact?:boolean}){
 const hasItems=items.length>0;
 return (
  <section className={'cert-section' + (compact ? ' cert-compact' : '')} id="certificates">
   <div className="container">
    <div className="section-heading compact-heading">
     <div>
      <span className="overline">{compact ? '04 / Pendidikan' : 'EDUCATION & EVIDENCE'}</span>
      <h2>Certificates <em>&amp; credentials.</em></h2>
      <p>{hasItems ? 'Sertifikat yang sudah saya publikasikan.' : 'Belum ada sertifikat yang dipublikasikan.'}</p>
     </div>
     {compact && (
      <Link href="/certificates" className="text-link">
       {hasItems ? 'Lihat sertifikat' : 'Lihat status sertifikasi'} <ArrowUpRight size={17} aria-hidden />
      </Link>
     )}
    </div>
    {(hasItems || !compact) && (
     <div className="cert-grid">
      {hasItems ? items.map((c, i) => (
       <Reveal key={c.id} delay={i * .06}>
        <article className="cert-card">
         <div className="cert-card-icon"><FileBadge2 size={27} aria-hidden /><span>{String(i+1).padStart(2,'0')}</span></div>
         <h3>{c.title}</h3>
         <p>{c.issuer}</p>
         {c.issued_on && <span className="cert-date">Issued {new Date(c.issued_on+'T00:00:00Z').toLocaleDateString('id-ID',{year:'numeric',month:'long',timeZone:'UTC'})}</span>}
         {c.verification_url && <a href={c.verification_url} target="_blank" rel="noopener noreferrer" className="cert-link">View credential <ArrowUpRight size={14} aria-hidden /></a>}
         <span className="cert-state">Owner-published record</span>
        </article>
       </Reveal>
      )) : placeholders.map((x, i) => (
       <Reveal key={x.title} delay={i * .08}>
        <article className="cert-card cert-placeholder">
         <div className="cert-card-icon"><x.icon size={27} aria-hidden /><span>{String(i+1).padStart(2,'0')}</span></div>
         <h3>{x.title}</h3>
         <p>{x.subtitle}</p>
         <span className="cert-state">Evidence not published yet</span>
        </article>
       </Reveal>
      ))}
     </div>
    )}
   </div>
  </section>
 )
}
