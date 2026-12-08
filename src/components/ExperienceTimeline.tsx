import { useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type Ref } from 'react'
import './ExperienceTimeline.css'

import { roles, orderedRoles } from './teachingRoles'

const firstYear = Math.min(...roles.map(role => role.start))
const lastYear = Math.max(...roles.map(role => role.end))
const years = Array.from({ length: lastYear - firstYear + 1 }, (_, index) => firstYear + index)

// Add PDFs to public/certificates, then set pdfUrl to '/certificates/filename.pdf'.
type Qualification = { title: string; issuer: string; status: string; pdfUrl: string | null; imageUrls?: string[] }
const qualifications: Qualification[] = [
  { title: 'Diploma in English Language Teaching', issuer: 'Impact Institute', status: 'Ongoing', pdfUrl: null },
  { title: 'B.A. in English', issuer: 'Dagon University', status: '2026', pdfUrl: null },
  { title: 'DELTA Module One from A to Z Preparation Course', issuer: 'Udemy · Waleed Waley', status: '13 Dec 2025 · 4.5 hours', pdfUrl: '/certificates/delta-module-one-preparation.pdf', imageUrls: ['/certificates/delta-module-one-preparation.webp'] },
  { title: 'Preparing your ESL Students for Cambridge Exam Success', issuer: 'Twinkl PD', status: '19 Mar 2025 · 2 hours', pdfUrl: '/certificates/cambridge-exam-success.pdf', imageUrls: ['/certificates/cambridge-exam-success.webp'] },
  { title: '120-Hour TEFL', issuer: 'Teacher Record', status: '20 Sep 2024', pdfUrl: '/certificates/swemm-yee-linn-tefl.pdf', imageUrls: ['/certificates/swemm-yee-linn-tefl-page-1.webp', '/certificates/swemm-yee-linn-tefl-page-2.webp'] },
  { title: 'Pre-CELTA', issuer: 'Teaching Agency', status: '3 Jun 2024', pdfUrl: '/certificates/pre-celta.pdf', imageUrls: ['/certificates/pre-celta.webp'] },
]

export type ExperienceTimelineHandle = {
  openCertificate: (index: number, trigger: HTMLButtonElement) => void
}

export function ExperienceTimeline({ cv, ref }: { cv: string; ref?: Ref<ExperienceTimelineHandle> }) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [hovered, setHovered] = useState<string | null>(null)
  const [focused, setFocused] = useState<string | null>(null)
  const activeRole = hovered ?? focused
  const letterDialog = useRef<HTMLDialogElement>(null)
  const [letterRole, setLetterRole] = useState<typeof roles[number] | null>(null)
  useEffect(() => {
    if (!letterRole) return
    const dialog = letterDialog.current
    dialog?.showModal()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      dialog?.close()
      document.body.style.overflow = overflow
    }
  }, [letterRole])
  const certificateDialog = useRef<HTMLDialogElement>(null)
  const certificateTrigger = useRef<HTMLButtonElement | null>(null)
  const [certificate, setCertificate] = useState<Qualification | null>(null)
  useImperativeHandle(ref, () => ({
    openCertificate(index, trigger) {
      const item = qualifications[index]
      if (!item) return
      certificateTrigger.current = trigger
      setCertificate(item)
    },
  }), [])
  useEffect(() => {
    if (!certificate) return
    const dialog = certificateDialog.current
    if (!dialog) return
    dialog.showModal()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = previousOverflow
      certificateTrigger.current?.focus({ preventScroll: true })
    }
  }, [certificate])
  return <section id="experience" className="xp" aria-labelledby="career-heading"><div className="container">
    <header className="experience-header">
      <div className="experience-header-left">
        <p className="eyebrow">EXPERIENCE & EDUCATION</p>
        <h2 id="career-heading">Rooted in teaching<br/><em>Always learning</em></h2>
      </div>
      <div className="experience-header-right">
        <p className="experience-intro">
          My journey spans community-based teaching, one-to-one English tutoring, classroom support, and academic coordination—adapting my approach to help every learner build confidence in a positive environment.
          {' '}<a className="cv-inline-end" href={cv} target="_blank" rel="noreferrer">View full CV</a>
        </p>
      </div>
    </header>
    <figure className="xp-span" aria-labelledby="career-span-title">
      <div className="xp-subhead"><h3 id="career-span-title">Career span</h3><span>{firstYear} — {lastYear} · Yangon, Myanmar</span></div>
      <div className="xp-gantt-scroll" tabIndex={0} role="region" aria-labelledby="career-span-title">
        <table className="xp-gantt" aria-labelledby="career-span-title">
          <colgroup><col className="xp-role-col"/>{years.map(year => <col key={year}/>)}</colgroup>
          <thead><tr><th className="xp-corner" rowSpan={2} scope="col">Teaching role</th><th colSpan={years.length}>Years of service</th></tr>
            <tr>{years.map(year => <th key={year} scope="col">{year}</th>)}</tr></thead>
          <tbody>{orderedRoles.map((role, index) => <tr key={role.id} className={activeRole === role.id ? 'is-hot' : ''}>
            <th scope="row"><a className="xp-role-link" href={`#${role.id}`}>
              <span>{role.chartTitle}</span><small>{role.chartOrganisation}</small>
            </a></th>
            {years.map(year => <td key={year}>{year === role.start && <a href={`#${role.id}`} aria-label={`${role.title}, ${role.start} to ${role.end}. View role`}
            className={`xp-bar ${role.end === lastYear ? 'is-current' : ''} ${activeRole === role.id ? 'is-hot' : ''}`}
            onPointerEnter={() => setHovered(role.id)} onPointerLeave={() => setHovered(null)}
            onFocus={() => setFocused(role.id)} onBlur={() => setFocused(null)}
            style={{ '--n': role.end - role.start + 1, '--i': index } as CSSProperties}>
            {role.start}–{role.end}
          </a>}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
      <figcaption className="xp-span-legend"><span className="xp-cur"><i/>Most recent</span><span><i/>Earlier roles</span><span>Select a role or date bar to view its details</span></figcaption>
    </figure>
    <div className="xp-ledger"><div className="xp-subhead"><h3>Teaching experience</h3><span>Earliest start first</span></div>
      <ol className="xp-roles">{orderedRoles.map(role => <li id={role.id} key={role.id} tabIndex={-1}
        className={`xp-role ${activeRole === role.id ? 'is-hot' : ''}`}
        onPointerEnter={() => setHovered(role.id)} onPointerLeave={() => setHovered(null)}
        onFocus={() => setFocused(role.id)} onBlur={() => setFocused(null)}>
        <div className="xp-when"><span className="xp-num" aria-hidden="true"/><b>{role.start} — {role.end}</b>
          <span className="xp-chip">{role.category}</span></div>
        <div className="xp-what"><h4>{role.title}</h4><p className="xp-org">
            {role.contactUrl ? <a href={role.contactUrl} target="_blank" rel="noopener noreferrer"
              aria-label={`${role.organisation} on Facebook (opens in a new tab)`}>{role.organisation}<span aria-hidden="true">&nbsp;↗</span></a> : role.organisation}
          </p>
          <p className="xp-overview">{role.overview}</p>
          <div className="xp-actions">
            <button className="text-link" aria-expanded={!!expanded[role.id]} aria-controls={role.id + '-duties'}
              onClick={() => setExpanded(previous => ({ ...previous, [role.id]: !previous[role.id] }))}>
              Responsibilities <span aria-hidden="true">{expanded[role.id] ? '−' : '+'}</span>
            </button>
            {role.letter && <button className="text-link" aria-haspopup="dialog" onClick={() => setLetterRole(role)}>Recommendation letter</button>}
          </div>
          <div id={role.id + '-duties'} className="xp-disclosure" inert={!expanded[role.id]}>
            <div><ul className="xp-duties">{role.duties.map(duty => <li key={duty}>{duty}</li>)}</ul></div>
          </div>
        </div>
        <div className="xp-skills"><p className="xp-label">Competencies</p><ul>{role.competencies.map(skill => <li key={skill}>{skill}</li>)}</ul></div>
      </li>)}</ol>
    </div>
    <aside id="education" className="xp-edu" aria-labelledby="education-heading">
      <div className="xp-edu-head"><h3 id="education-heading">Academic Qualifications &amp; Professional Development</h3><span>Select to view certificate</span></div><ul>
      {qualifications.map(item => <li key={item.title}><button aria-haspopup="dialog" onClick={event => { certificateTrigger.current = event.currentTarget; setCertificate(item) }}>
        <span className={`xp-status ${item.status === 'Ongoing' ? 'xp-ongoing' : ''}`}>{item.status}</span>
        <strong>{item.title}</strong><small>{item.issuer}</small>
      </button></li>)}
    </ul></aside>
    <dialog ref={letterDialog} className="certificate-dialog letter-dialog" aria-label={`Recommendation letter from ${letterRole?.chartOrganisation ?? ''}`}
      onClose={() => setLetterRole(null)} onClick={event => {
        if (event.target === event.currentTarget) letterDialog.current?.close()
      }}>
      {letterRole && <div className="letter-pages">
        <button className="certificate-close" aria-label="Close recommendation letter" autoFocus onClick={() => letterDialog.current?.close()}>×</button>
        {letterRole.letter?.map((src, index) => <img key={src} src={src} alt={`${letterRole.chartOrganisation} recommendation letter, page ${index + 1}`}/>)}
      </div>}
    </dialog>
    <dialog ref={certificateDialog} className={`certificate-dialog ${certificate?.status === 'Ongoing' ? 'diploma-notice' : ''}`} aria-labelledby="certificate-heading"
      onClick={event => {
        if (event.target !== event.currentTarget) return
        const bounds = event.currentTarget.getBoundingClientRect()
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) setCertificate(null)
      }} onCancel={() => setCertificate(null)} onClose={() => setCertificate(null)}>
      {certificate && <div className="certificate-dialog-content">
        <button className="certificate-close" aria-label="Close certificate" autoFocus onClick={() => setCertificate(null)}>×</button>
        <p className="eyebrow">Academic Qualifications & Professional Development</p><h3 id="certificate-heading">{certificate.title}</h3>
        <p className="certificate-details">{certificate.issuer} · {certificate.status}</p>
        {certificate.imageUrls?.length ? certificate.imageUrls.map((imageUrl, index) => <img key={imageUrl} className="certificate-image" src={imageUrl} alt={`${certificate.title} ${index === 0 ? 'certificate' : 'course transcript'} — page ${index + 1} of ${certificate.imageUrls!.length}`} width="1414" height="2000"/>) : <div className="certificate-placeholder"><span aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M8 12h8M8 16h5"/></svg></span><h4>Certificate coming soon</h4><p>{certificate.status === 'Ongoing' ? 'I’m currently studying for this diploma. Its certificate will appear here after I complete the course.' : 'The certificate has not been uploaded yet. Please check back later.'}</p></div>}
      </div>}
    </dialog>
  </div></section>
}
