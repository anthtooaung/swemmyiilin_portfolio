import { useEffect, useRef, useState } from 'react'
import './ExperienceTimeline.css'

const roles = [
  {
    date: '2017 — Present', title: 'Freelance teaching & learner support', organisation: 'Independent practice',
    overview: 'I began by supporting matriculation students as a freelance assistant teacher, helping learners work through difficult material and build confidence in their studies.',
    duties: ['Monitor learning progress and provide constructive feedback.', 'Guide students through academic challenges with encouragement.', 'Encourage responsibility and positive learning habits.'],
  },
  {
    date: '2023 — 2024', title: 'Assistant Teacher', organisation: 'Mercury Private High School · Full-time',
    overview: 'I supported lead teachers with lesson preparation and daily classroom activities, helping maintain an organised and supportive learning environment.',
    duties: ['Prepare classroom activities and learning materials with lead teachers.', 'Support classroom routines and behaviour management.', 'Help students participate in a safe, welcoming classroom.'],
  },
]

// Add PDFs to public/certificates, then set pdfUrl to '/certificates/filename.pdf'.
type Qualification = { title: string; issuer: string; status: string; pdfUrl: string | null }
const qualifications: Qualification[] = [
  { title: 'Diploma in English Language Teaching', issuer: 'Impact Institute', status: 'Ongoing', pdfUrl: null },
  { title: 'B.A. in English', issuer: 'Dagon University', status: '2026', pdfUrl: null },
  { title: '120-Hour TEFL', issuer: 'Teacher Record', status: 'Certificate', pdfUrl: null },
  { title: 'Pre-CELTA for Teachers', issuer: 'Teaching Agency', status: 'Professional training', pdfUrl: null },
]

function RoleOverview({ role, index }: { role: typeof roles[number]; index: number }) {
  const [open, setOpen] = useState(false)
  const pinned = useRef(false)
  const intro = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = () => { pinned.current = false; setOpen(false) }
    const outside = (event: PointerEvent) => { if (!intro.current?.contains(event.target as Node)) close() }
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') close() }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape) }
  }, [open])
  return <div ref={intro} className="experience-role-intro"
    onPointerLeave={event => { if (event.pointerType === 'mouse' && !pinned.current && !intro.current?.querySelector(':focus-visible')) setOpen(false) }}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) { pinned.current = false; setOpen(false) } }}>
    <h4><button className="experience-role-title" aria-expanded={open} aria-controls={`role-overview-${index}`}
      onPointerEnter={event => { if (event.pointerType === 'mouse') setOpen(true) }}
      onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setOpen(true) }}
      onClick={() => { pinned.current = !pinned.current; setOpen(pinned.current) }}>{role.title}</button></h4>
    <p className="experience-org">{role.organisation}</p>
    <div id={`role-overview-${index}`} className="experience-overview" hidden={!open}>
      <p className="experience-place">Yangon, Myanmar</p><p>{role.overview}</p>
    </div>
  </div>
}

export function ExperienceTimeline({ cv }: { cv: string }) {
  const history = useRef<HTMLDivElement>(null)
  const certificateDialog = useRef<HTMLDialogElement>(null)
  const certificateTrigger = useRef<HTMLButtonElement | null>(null)
  const [certificate, setCertificate] = useState<Qualification | null>(null)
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
  useEffect(() => {
    const root = history.current
    if (!root) return
    const dots = [...root.querySelectorAll<HTMLElement>('.experience-dot')]
    const records = [...root.querySelectorAll<HTMLElement>('.experience-record')]
    const track = root.querySelector<HTMLElement>('.experience-track')!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    const draw = () => {
      frame = 0
      const positions = dots.map(dot => { const rect = dot.getBoundingClientRect(); return rect.top + rect.height / 2 })
      const first = positions[0]
      const length = positions[positions.length - 1] - first
      const threshold = innerHeight * .82
      const progress = motion.matches ? 1 : Math.max(0, Math.min(1, (threshold - first) / Math.max(1, length)))
      track.style.top = `${first - root.getBoundingClientRect().top}px`
      track.style.height = `${length}px`
      track.style.setProperty('--progress', String(progress))
      records.forEach((record, index) => {
        const reached = motion.matches || positions[index] <= threshold
        record.classList.toggle('is-reached', reached)
        if (reached) record.classList.add('is-revealed')
      })
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(draw) }
    const observer = new ResizeObserver(schedule)
    observer.observe(root)
    root.classList.add('has-reveal')
    draw()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    motion.addEventListener('change', schedule)
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); motion.removeEventListener('change', schedule) }
  }, [])
  return <section id="experience" className="experience-section-new" aria-labelledby="career-heading"><div className="container">
    <header className="experience-header"><p className="eyebrow">EXPERIENCE & EDUCATION</p><div className="experience-heading-row">
      <h2 id="career-heading">Rooted in teaching.<br/><em>Always learning.</em></h2>
      <a className="text-link" href={cv} target="_blank" rel="noreferrer">View full CV <span className="tiny-document" aria-hidden="true">▤</span></a>
    </div></header>
    <div className="experience-grid"><div>
      <div className="experience-column-heading"><h3>Teaching experience</h3><span>Yangon, Myanmar</span></div>
      <div ref={history} className="experience-history"><div className="experience-track" aria-hidden="true"><i/></div><ol>
        {roles.map((role, index) => <li key={role.title} className="experience-record">
          <p className="experience-date">{role.date}<span className="experience-dot" aria-hidden="true"/></p>
          <article className="experience-body"><RoleOverview role={role} index={index}/><ul className="experience-duties" aria-label="Responsibilities">{role.duties.map(duty => <li key={duty}>{duty}</li>)}</ul></article>
        </li>)}
      </ol></div>
    </div><aside id="education" className="experience-education" aria-labelledby="education-heading"><h3 id="education-heading">Education & training</h3><ul>
      {qualifications.map(item => <li key={item.title}><button className="certificate-trigger" aria-haspopup="dialog" onClick={event => { certificateTrigger.current = event.currentTarget; setCertificate(item) }}>
        <span className={item.status === 'Ongoing' ? 'experience-study' : 'certificate-status'}>{item.status}</span>
        <span className="certificate-title">{item.title}</span><span className="certificate-issuer">{item.issuer}</span>
        <span className="certificate-action">View certificate <span aria-hidden="true">▤</span></span>
      </button></li>)}
    </ul></aside></div>
    <dialog ref={certificateDialog} className="certificate-dialog" aria-labelledby="certificate-heading" onCancel={() => setCertificate(null)} onClose={() => setCertificate(null)}>
      {certificate && <div className="certificate-dialog-content">
        <button className="certificate-close" aria-label="Close certificate" autoFocus onClick={() => setCertificate(null)}>×</button>
        <p className="eyebrow">EDUCATION & TRAINING</p><h3 id="certificate-heading">{certificate.title}</h3>
        <p className="certificate-details">{certificate.issuer} · {certificate.status}</p>
        {certificate.pdfUrl ? <>
          <object className="certificate-pdf" data={certificate.pdfUrl} type="application/pdf" aria-label={`${certificate.title} certificate PDF`}>
            <p>Preview unavailable in this browser. Open the PDF using the link below.</p>
          </object>
          <a className="button primary" href={certificate.pdfUrl} target="_blank" rel="noreferrer">Open certificate PDF</a>
        </> : <div className="certificate-placeholder"><span aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M8 12h8M8 16h5"/></svg></span><h4>Certificate PDF coming soon</h4><p>{certificate.status === 'Ongoing' ? 'This course is ongoing. The certificate will be available here once it has been added.' : 'The certificate has not been uploaded yet. Please check back later.'}</p></div>}
      </div>}
    </dialog>
  </div></section>
}
