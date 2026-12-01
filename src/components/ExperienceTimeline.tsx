import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react'
import { createPortal } from 'react-dom'
import './ExperienceTimeline.css'

const roles = [
  {
    date: '2024 — 2025',
    title: 'Teaching Assistant',
    organisation: 'Mercury Private High School · Teaching Support Experience',
    overview: 'Worked alongside another teacher, supporting classroom activities and contributing to students’ learning experiences.',
    duties: [
      'Assisted the lead teacher in facilitating daily classroom learning and collaborative tasks.',
      'Provided one-to-one guidance to learners needing extra help and understanding lesson content.',
      'Encouraged active participation while maintaining a positive, organised, and supportive classroom.',
    ],
    competencies: ['Classroom Support', 'Student Engagement', 'Teacher Collaboration', 'Learner Assistance'],
  },
  {
    date: '2024 — 2025',
    title: 'Part-Time Academic Coordinator',
    organisation: 'WE Educate English Language Center',
    overview: 'Contributed to academic operations and educational programme coordination, supporting effective teaching delivery and a positive learning environment.',
    duties: [
      'Supported the planning, organisation and coordination of academic programmes and daily educational activities.',
      'Facilitated communication and coordination among teaching staff to support effective lesson delivery.',
      'Supported student learning experiences and helped maintain a learner-centred academic environment.',
      'Assisted with academic scheduling, documentation and day-to-day administrative operations.',
      'Contributed to maintaining organised academic processes and supporting the smooth operation of educational programmes.',
    ],
    competencies: ['Academic Coordination', 'Teacher Support', 'Student Engagement', 'Administrative Management', 'Organisation'],
  },
  {
    date: '2018 — 2023',
    title: 'Freelance Private English Tutor',
    organisation: 'One-to-One English Language Instruction',
    overview: 'Provided personalised English language tutoring, supporting individual learners in developing their English language skills according to their learning needs and proficiency levels.',
    duties: [
      'Planned and delivered individualised grammar, vocabulary, and skills lessons with supplementary practice materials.',
      'Adapted explanations and methods to address each learner’s proficiency level and learning difficulties.',
      'Monitored progress with constructive feedback to build confidence and independent learning habits.',
    ],
    competencies: ['Individualised Instruction', 'Lesson Planning', 'Differentiated Learning', 'Progress Monitoring', 'Learner Motivation'],
  },
  {
    date: '2017 — 2018',
    title: 'Volunteer English Teacher',
    organisation: 'Free Funeral Service Society (F.F.S.S.), Yangon · Volunteer Teaching',
    overview: 'Contributed to educational activities as a volunteer English teacher, demonstrating a commitment to community engagement and providing learning support.',
    duties: [
      'Explained foundational English concepts using clear, accessible approaches for community learners.',
      'Supported classroom activities to strengthen students’ understanding and active participation.',
      'Helped foster a welcoming, encouraging learning environment.',
    ],
    competencies: ['Community Engagement', 'Educational Support', 'Communication', 'Patience', 'Social Responsibility'],
  },
]

const timelinePeriods = [...new Set(roles.map(role => role.date))].map(date => ({
  date,
  roles: roles.map((role, index) => ({ role, index })).filter(({ role }) => role.date === date),
}))

// Add PDFs to public/certificates, then set pdfUrl to '/certificates/filename.pdf'.
type Qualification = { title: string; issuer: string; status: string; pdfUrl: string | null; imageUrls?: string[] }
const qualifications: Qualification[] = [
  { title: 'Diploma in English Language Teaching', issuer: 'Impact Institute', status: 'Ongoing', pdfUrl: null },
  { title: 'B.A. in English', issuer: 'Dagon University', status: '2026', pdfUrl: null },
  { title: 'DELTA Module One from A to Z Preparation Course', issuer: 'Udemy · Waleed Waley', status: '13 Dec 2025 · 4.5 hours', pdfUrl: '/certificates/delta-module-one-preparation.pdf', imageUrls: ['/certificates/delta-module-one-preparation.png'] },
  { title: 'Preparing your ESL Students for Cambridge Exam Success', issuer: 'Twinkl PD', status: '19 Mar 2025 · 2 hours', pdfUrl: '/certificates/cambridge-exam-success.pdf', imageUrls: ['/certificates/cambridge-exam-success.png'] },
  { title: '120-Hour TEFL', issuer: 'Teacher Record', status: '20 Sep 2024', pdfUrl: '/certificates/swemm-yee-linn-tefl.pdf', imageUrls: ['/certificates/swemm-yee-linn-tefl-page-1.png', '/certificates/swemm-yee-linn-tefl-page-2.png'] },
  { title: 'Pre-CELTA', issuer: 'Teaching Agency', status: '3 Jun 2024', pdfUrl: '/certificates/pre-celta.pdf', imageUrls: ['/certificates/pre-celta.png'] },
]

function RoleOverview({ role, index }: { role: typeof roles[number]; index: number }) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const tip = useRef<HTMLDivElement>(null)
  const pinned = useRef(false)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const cancelClose = () => { if (closeTimer.current) clearTimeout(closeTimer.current) }
  const close = () => { cancelClose(); pinned.current = false; setOpen(false) }
  const leave = () => {
    cancelClose()
    if (!pinned.current && !trigger.current?.matches(':focus-visible')) closeTimer.current = setTimeout(() => setOpen(false), 140)
  }
  useLayoutEffect(() => {
    if (!open) return
    const position = () => {
      if (!trigger.current || !tip.current) return
      const anchor = trigger.current.getBoundingClientRect()
      const popup = tip.current
      const width = popup.offsetWidth
      const height = popup.offsetHeight
      const left = Math.max(16, Math.min(anchor.left, document.documentElement.clientWidth - width - 16))
      const above = anchor.top >= height + 24
      const top = above ? anchor.top - height - 10 : anchor.bottom + 10
      popup.style.left = `${left}px`
      popup.style.top = `${Math.max(12, Math.min(top, innerHeight - height - 12))}px`
      popup.style.setProperty('--tip-x', `${Math.max(14, Math.min(width - 14, anchor.left + Math.min(anchor.width / 2, 36) - left))}px`)
      popup.dataset.side = above ? 'above' : 'below'
    }
    position()
    window.addEventListener('scroll', position, true)
    window.addEventListener('resize', position)
    const outside = (event: PointerEvent) => {
      if (!trigger.current?.contains(event.target as Node) && !tip.current?.contains(event.target as Node)) close()
    }
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') close() }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('scroll', position, true)
      window.removeEventListener('resize', position)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
      cancelClose()
    }
  }, [open])
  return <div className="experience-role-intro">
    <h4><button ref={trigger} className="experience-role-title" aria-expanded={open} aria-controls={`role-overview-${index}`} aria-describedby={open ? `role-overview-${index}` : undefined}
      onPointerEnter={event => { if (event.pointerType === 'mouse') { cancelClose(); setOpen(true) } }}
      onPointerLeave={event => { if (event.pointerType === 'mouse') leave() }}
      onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setOpen(true) }}
      onBlur={close}
      onClick={() => { cancelClose(); pinned.current = !pinned.current; setOpen(pinned.current) }}>{role.title}</button></h4>
    <p className="experience-org">{role.organisation}</p>
    {open && createPortal(<div ref={tip} id={`role-overview-${index}`} role="tooltip" className="role-tooltip" onPointerEnter={cancelClose} onPointerLeave={leave}>
      <p className="role-tooltip-place">{role.date} · Yangon, Myanmar</p><p>{role.overview}</p>
    </div>, document.body)}
  </div>
}

export type ExperienceTimelineHandle = {
  openCertificate: (index: number, trigger: HTMLButtonElement) => void
}

export function ExperienceTimeline({ cv, ref }: { cv: string; ref?: Ref<ExperienceTimelineHandle> }) {
  const history = useRef<HTMLDivElement>(null)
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
    <div className="experience-grid"><div>
      <div className="experience-column-heading"><h3>Teaching experience</h3><span>Yangon, Myanmar</span></div>
      <div ref={history} className="experience-history"><div className="experience-track" aria-hidden="true"><i/></div><ol>
        {timelinePeriods.map(period => <li key={period.date} className="experience-record">
          <p className="experience-date">{period.date}<span className="experience-dot" aria-hidden="true"/></p>
          <div className="experience-body">
            {period.roles.map(({ role, index }) => <article key={role.title} className="experience-role">
              <RoleOverview role={role} index={index}/>
              <ul className="experience-duties" aria-label={`${role.title} responsibilities`}>{role.duties.map(duty => <li key={duty}>{duty}</li>)}</ul>
              <p className="experience-competencies"><strong>Competencies</strong> {role.competencies.join(' · ')}</p>
            </article>)}
          </div>
        </li>)}
      </ol></div>
    </div><aside id="education" className="experience-education" aria-labelledby="education-heading"><h3 id="education-heading">Education & training</h3><ul>
      {qualifications.map(item => <li key={item.title}><button className="certificate-trigger" aria-haspopup="dialog" onClick={event => { certificateTrigger.current = event.currentTarget; setCertificate(item) }}>
        <span className={item.status === 'Ongoing' ? 'experience-study' : 'certificate-status'}>{item.status}</span>
        <span className="certificate-title">{item.title}</span><span className="certificate-issuer">{item.issuer}</span>
        <span className="certificate-action">View certificate <span aria-hidden="true">▤</span></span>
      </button></li>)}
    </ul></aside></div>
    <dialog ref={certificateDialog} className="certificate-dialog" aria-labelledby="certificate-heading"
      onClick={event => {
        if (event.target !== event.currentTarget) return
        const bounds = event.currentTarget.getBoundingClientRect()
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) setCertificate(null)
      }} onCancel={() => setCertificate(null)} onClose={() => setCertificate(null)}>
      {certificate && <div className="certificate-dialog-content">
        <button className="certificate-close" aria-label="Close certificate" autoFocus onClick={() => setCertificate(null)}>×</button>
        <p className="eyebrow">EDUCATION & TRAINING</p><h3 id="certificate-heading">{certificate.title}</h3>
        <p className="certificate-details">{certificate.issuer} · {certificate.status}</p>
        {certificate.pdfUrl ? <>
          {certificate.imageUrls?.length ? certificate.imageUrls.map((imageUrl, index) => <img key={imageUrl} className="certificate-image" src={imageUrl} alt={`${certificate.title} ${index === 0 ? 'certificate' : 'course transcript'} — page ${index + 1} of ${certificate.imageUrls!.length}`} width="1414" height="2000"/>) : <object className="certificate-pdf" data={certificate.pdfUrl} type="application/pdf" aria-label={`${certificate.title} certificate PDF`}>
            <p>Preview unavailable in this browser. Open the PDF using the link below.</p>
          </object>}
          <a className="button primary" href={certificate.pdfUrl} target="_blank" rel="noreferrer">Open certificate PDF</a>
        </> : <div className="certificate-placeholder"><span aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M8 12h8M8 16h5"/></svg></span><h4>Certificate PDF coming soon</h4><p>{certificate.status === 'Ongoing' ? 'This course is ongoing. The certificate will be available here once it has been added.' : 'The certificate has not been uploaded yet. Please check back later.'}</p></div>}
      </div>}
    </dialog>
  </div></section>
}
