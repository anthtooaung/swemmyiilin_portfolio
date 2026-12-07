import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { PortfolioChatbot } from './components/PortfolioChatbot'
import './App.css'
import { ExperienceTimeline, type ExperienceTimelineHandle } from './components/ExperienceTimeline'
import './mobile-reference.css'
import './content-motion.css'
import { useContentMotion } from './hooks/useContentMotion'

const cv = '/resources/swemm-yee-linn-cv.pdf'
const linkedin = 'https://www.linkedin.com/in/swemm-yee-linn-0a3864371'
const email = 'swemmyeelinnedu@gmail.com'
const telegram = 'https://t.me/Swemm_Yee_Linn'
const facebook = 'https://www.facebook.com/share/14w5G25TBpv/'
const approaches = [
  { num: '01', name: 'Individualised support', text: 'I break challenging tasks into manageable steps with clear explanations, offering extra guidance when needed while encouraging learners to think independently rather than giving answers away.' },
  { num: '02', name: 'Positive behaviour', text: 'Through consistency, clear expectations, and calm encouragement, I use positive reinforcement to help students build self-discipline, responsibility, and mutual respect.' },
  { num: '03', name: 'Inclusive environment', text: 'I help create a welcoming classroom where differences are respected, every student feels safe to participate, and learners grow by learning from one another.' },
  { num: '04', name: 'Monitoring progress', text: 'I observe participation and understanding during lessons, stepping in early when difficulties arise and sharing key observations with the class teacher.' },
  { num: '05', name: 'Social & emotional support', text: 'Through active listening, patience, and empathy, I build trusting relationships that help students express themselves, cooperate, and grow in confidence.' },
]
const resources = [
  { title: 'Linguistics in Language Teaching', category: 'APPLIED LINGUISTICS', kind: 'linguistics', cover: 'Language,\nthought &\nlearning.', description: 'Exploring psycholinguistics and cognitive linguistics, with a look at pronunciation differences between American and British English.', detail: 'This resource brings together perspectives on how learners process language and how linguistic awareness can inform English teaching.', note: 'Focus: language processing and pronunciation', url: '/resources/linguistics-in-language-teaching.pdf', link: 'View PDF' },
  { title: 'The Role of Errors', category: 'COLLABORATIVE RESEARCH', kind: 'errors', cover: 'Mistakes\nmake room\nfor growth.', description: 'A collaborative TKT research project on the errors learners make and what those errors can teach us.', detail: 'Created with other TKT participants, this project explores types of learner errors and their role in language learning and feedback.', note: 'Contribution: collaborative research and resource creation', url: '/resources/the-role-of-errors.pdf', link: 'Read the resource' },
  { title: 'My AI Chat Model', category: 'EDUCATIONAL TECHNOLOGY', kind: 'ai', cover: 'A space\nfor better\nquestions.', description: 'A personalised Gemini chat model exploring English teaching, linguistics, literature, and related topics.', detail: 'An exploration of AI-assisted educational support across ELT, linguistics, literature, business English, and child psychology. Responses should be reviewed against reliable teaching sources.', note: 'Platform: Gemini · Personal educational exploration', url: 'https://gemini.google.com/customize/skills/d/1TbhJafr_-e1KNxw68BCQST0L6ccJlV19?usp=sharing', link: 'Explore on Gemini' },
]
type NavSection = 'home' | 'about' | 'work' | 'experience' | 'contact'
const navItems: { id: NavSection; label: string; isContact?: boolean }[] = [
  { id: 'home', label: 'Overview' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Selected work' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Let’s connect', isContact: true },
]
function App() {
  useContentMotion()
  const experienceTimeline = useRef<ExperienceTimelineHandle>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeNav, setActiveNav] = useState<NavSection>('home')
  const [hoveredNav, setHoveredNav] = useState<NavSection | null>(null)
  const [navIndicator, setNavIndicator] = useState<{ left: number; width: number }>({ left: 0, width: 0 })
  const [openPrinciple, setOpenPrinciple] = useState<number | null>(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)
  const [showBackToTop, setShowBackToTop] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const menuDialog = useRef<HTMLDialogElement>(null)
  const menuTrigger = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const hero = useRef<HTMLDivElement>(null)
  const about = useRef<HTMLElement>(null)
  const approachSection = useRef<HTMLElement>(null)
  const approachHeading = useRef<HTMLDivElement>(null)
  const travelRail = useRef<HTMLDivElement>(null)
  const travelSticky = useRef<HTMLDivElement>(null)
  const contact = useRef<HTMLElement>(null)
  const navLinkRefs = useRef<Record<NavSection, HTMLAnchorElement | null>>({ home: null, about: null, work: null, experience: null, contact: null })
  const manualNavUntilRef = useRef(0)
  const activeNavRef = useRef<NavSection>('home')

  useEffect(() => {
    const syncIndicator = () => {
      const target = hoveredNav ?? activeNav
      const link = navLinkRefs.current[target]
      if (!link || link.offsetWidth === 0) return
      setNavIndicator({ left: link.offsetLeft, width: link.offsetWidth })
    }
    syncIndicator()
    window.addEventListener('resize', syncIndicator)
    document.fonts?.ready.then(syncIndicator)
    return () => window.removeEventListener('resize', syncIndicator)
  }, [activeNav, hoveredNav])

  useEffect(() => {
    let rafId = 0
    let routeTimer = 0
    const sections = ['home', 'about', 'approach', 'work', 'experience', 'contact'] as const
    const visibleSection = () => {
      if (Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight) return 'contact'
      for (let i = sections.length - 1; i >= 0; i--) {
        const section = document.getElementById(sections[i])
        if (section && section.getBoundingClientRect().top <= 160) return sections[i]
      }
      return 'home'
    }
    const syncRoute = () => {
      const id = visibleSection()
      const target = document.getElementById(location.hash.slice(1))
      if (target && document.getElementById(id)?.contains(target)) return
      history.replaceState(history.state, '', '#' + id)
    }
    const measure = () => {
      rafId = 0
      if (Date.now() < manualNavUntilRef.current) return
      const section = visibleSection()
      const current = section === 'approach' ? 'about' : section
      if (activeNavRef.current !== current) {
        activeNavRef.current = current
        setActiveNav(current)
      }
    }
    const onScroll = () => {
      window.clearTimeout(routeTimer)
      routeTimer = window.setTimeout(syncRoute, 120)
      if (!rafId) rafId = window.requestAnimationFrame(measure)
    }
    measure()
    if (!location.hash) syncRoute()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.clearTimeout(routeTimer)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen || !menuDialog.current) return
    const drawer = menuDialog.current
    drawer.showModal()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const desktop = matchMedia('(min-width: 701px)')
    const onResize = () => { if (desktop.matches) setMenuOpen(false) }
    desktop.addEventListener('change', onResize)
    return () => {
      drawer.close()
      document.body.style.overflow = previousOverflow
      desktop.removeEventListener('change', onResize)
      if (!desktop.matches) menuTrigger.current?.focus({ preventScroll: true })
    }
  }, [menuOpen])

  useEffect(() => {
    let previousScroll = window.scrollY
    let scrollingUp = false
    let hideTimer: number | undefined
    const updateBackToTop = () => {
      const currentScroll = Math.max(0, window.scrollY)
      const delta = currentScroll - previousScroll
      // Ignore tiny movements so the button does not flicker while scrolling.
      if (Math.abs(delta) >= 6) {
        scrollingUp = delta < 0
        previousScroll = currentScroll
      }
      const distanceToBottom = document.documentElement.scrollHeight - window.innerHeight - currentScroll
      const pastIntro = currentScroll > window.innerHeight * 0.6
      const nearBottom = distanceToBottom <= 160
      window.clearTimeout(hideTimer)
      setShowBackToTop(pastIntro && (nearBottom || scrollingUp))
      if (pastIntro && scrollingUp && !nearBottom) {
        hideTimer = window.setTimeout(() => {
          scrollingUp = false
          setShowBackToTop(false)
        }, 2000)
      }
    }
    updateBackToTop()
    window.addEventListener('scroll', updateBackToTop, { passive: true })
    window.addEventListener('resize', updateBackToTop)
    return () => {
      window.clearTimeout(hideTimer)
      window.removeEventListener('scroll', updateBackToTop)
      window.removeEventListener('resize', updateBackToTop)
    }
  }, [])

  useEffect(() => {
    const backdrop = hero.current
    const stage = backdrop?.querySelector<HTMLElement>('.hero-section')
    const header = document.querySelector<HTMLElement>('.site-header')
    if (!backdrop || !stage) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let previousScroll = window.scrollY
    let direction = 1
    let offset = 0
    let previousTime = performance.now()

    function updateScroll(time: number) {
      frame = 0
      if (!backdrop || !stage) return
      if (reducedMotion.matches) {
        offset = 0
        previousScroll = window.scrollY
        backdrop.style.removeProperty('--hero-scroll-opacity')
        backdrop.style.removeProperty('--hero-scroll-offset')
        return
      }
      const delta = window.scrollY - previousScroll
      if (Math.abs(delta) >= 2) {
        direction = delta > 0 ? 1 : -1
        previousScroll = window.scrollY
      }
      // Measure the stationary parent, independently of its animated content.
      const top = backdrop.getBoundingClientRect().top
      const height = stage.offsetHeight
      const headerHeight = header?.offsetHeight ?? 0
      const visible = Math.min(top + height - headerHeight, window.innerHeight - top)
      const progress = Math.max(0, Math.min(1, visible / Math.max(1, height * 0.85)))
      const eased = progress * progress * (3 - 2 * progress)
      backdrop.style.setProperty('--hero-scroll-opacity', String(eased))
      // Downward scrolling reveals from below; upward scrolling reveals from above.
      // Ease direction changes so reversing halfway through never causes a jump.
      const targetOffset = (1 - eased) * 24 * direction
      const elapsed = Math.min(32, Math.max(0, time - previousTime))
      previousTime = time
      offset += (targetOffset - offset) * (1 - Math.exp(-elapsed / 90))
      if (Math.abs(targetOffset - offset) < 0.05) offset = targetOffset
      backdrop.style.setProperty('--hero-scroll-offset', `${offset}px`)
      if (offset !== targetOffset) frame = window.requestAnimationFrame(updateScroll)
    }
    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(updateScroll)
    }
    updateScroll(performance.now())
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    reducedMotion.addEventListener('change', scheduleUpdate)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      reducedMotion.removeEventListener('change', scheduleUpdate)
    }
  }, [])
  useEffect(() => {
    const sections = [about.current, contact.current].filter((section): section is HTMLElement => section !== null)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let previousScroll = window.scrollY
    let direction = 1
    function updateSections() {
      frame = 0
      const delta = window.scrollY - previousScroll
      if (Math.abs(delta) >= 2) {
        direction = delta > 0 ? 1 : -1
        previousScroll = window.scrollY
      }
      const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0
      sections.forEach(section => {
        if (reducedMotion.matches) {
          section.style.removeProperty('--section-reveal')
          section.style.removeProperty('--section-shift')
          return
        }
        // Measure the stationary section so animated children cannot affect progress.
        const bounds = section.getBoundingClientRect()
        const visible = Math.min(bounds.bottom - headerHeight, window.innerHeight - bounds.top)
        const revealDistance = Math.min(bounds.height * 0.4, (window.innerHeight - headerHeight) * 0.4)
        const progress = Math.max(0, Math.min(1, visible / Math.max(1, revealDistance)))
        const eased = progress * progress * (3 - 2 * progress)
        section.style.setProperty('--section-reveal', String(eased))
        section.style.setProperty('--section-shift', `${(1 - eased) * 22 * direction}px`)
      })
    }
    function scheduleSections() {
      if (!frame) frame = window.requestAnimationFrame(updateSections)
    }
    updateSections()
    window.addEventListener('scroll', scheduleSections, { passive: true })
    window.addEventListener('resize', scheduleSections)
    reducedMotion.addEventListener('change', scheduleSections)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', scheduleSections)
      window.removeEventListener('resize', scheduleSections)
      reducedMotion.removeEventListener('change', scheduleSections)
      sections.forEach(section => {
        section.style.removeProperty('--section-reveal')
        section.style.removeProperty('--section-shift')
      })
    }
  }, [])
  useEffect(() => {
    const section = approachSection.current
    const heading = approachHeading.current
    const rail = travelRail.current
    const sticky = travelSticky.current
    if (!section || !heading || !rail || !sticky) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    function syncHeadingOffset() {
      if (!section || !heading) return
      section.style.setProperty('--approach-heading-h', `${Math.ceil(heading.offsetHeight) + 22}px`)
    }
    function updateDock() {
      frame = 0
      if (!section || !rail || !sticky) return
      if (window.innerWidth <= 900 || reducedMotion.matches) {
        section.style.setProperty('--approach-dock', '1')
        return
      }
      const railRect = rail.getBoundingClientRect()
      const stickyRect = sticky.getBoundingClientRect()
      const remaining = railRect.bottom - stickyRect.bottom
      const raw = 1 - remaining / 170
      const clamped = Math.max(0, Math.min(1, raw))
      const eased = clamped * clamped * (3 - 2 * clamped)
      section.style.setProperty('--approach-dock', eased.toFixed(3))
    }
    function scheduleDock() {
      if (!frame) frame = window.requestAnimationFrame(updateDock)
    }
    function onResize() {
      syncHeadingOffset()
      scheduleDock()
    }
    syncHeadingOffset()
    updateDock()
    document.fonts?.ready.then(onResize)
    window.addEventListener('scroll', scheduleDock, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    reducedMotion.addEventListener('change', scheduleDock)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', scheduleDock)
      window.removeEventListener('resize', onResize)
      reducedMotion.removeEventListener('change', scheduleDock)
      section.style.removeProperty('--approach-dock')
      section.style.removeProperty('--approach-heading-h')
    }
  }, [])
  const resource = selected === null ? null : resources[selected]
  function movePortrait(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || !window.matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (min-width: 701px)').matches) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1))
    const y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1))
    event.currentTarget.style.setProperty('--portrait-x', `${x * 9}px`)
    event.currentTarget.style.setProperty('--portrait-y', `${y * 4}px`)
    event.currentTarget.style.setProperty('--portrait-turn', `${x * 2.2}deg`)
  }
  function resetPortrait(event: PointerEvent<HTMLDivElement>) {
    for (const key of ['--portrait-x', '--portrait-y', '--portrait-turn']) event.currentTarget.style.removeProperty(key)
  }
  function openResource(index: number) { setSelected(index); dialog.current?.showModal() }
  async function copyEmail() { try { await navigator.clipboard.writeText(email); setCopied(true); window.setTimeout(() => setCopied(false), 2500) } catch { window.location.href = `mailto:${email}` } }
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header"><div className="container nav-wrap">
      <a className="brand" href="#home" aria-label="Swemm Yee Linn home"><span className="brand-avatar"><img src="/images/swemm-glasses-hero.webp" alt="" width="1136" height="1385"/></span><span>SWEMM YEE LINN<small>ENGLISH LANGUAGE EDUCATOR</small></span></a>
      <button ref={menuTrigger} className="menu-toggle" aria-haspopup="dialog" aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? 'Close' : 'Menu'}</button>
      <nav id="navigation" className={menuOpen ? 'navigation open' : 'navigation'} aria-label="Main navigation" onMouseLeave={() => setHoveredNav(null)}>
        {navItems.map(item => {
          const isCurrent = activeNav === item.id
          const isHighlighted = (hoveredNav ?? activeNav) === item.id
          return <a
            key={item.id}
            ref={el => { navLinkRefs.current[item.id] = el }}
            href={`#${item.id}`}
            className={[item.isContact && 'nav-contact', isCurrent && 'active', isHighlighted && 'is-highlighted'].filter(Boolean).join(' ')}
            aria-current={isCurrent ? 'location' : undefined}
            onMouseEnter={() => setHoveredNav(item.id)}
            onFocus={() => setHoveredNav(item.id)}
            onBlur={() => setHoveredNav(null)}
            onClick={() => {
              manualNavUntilRef.current = Date.now() + 850
              activeNavRef.current = item.id
              setActiveNav(item.id)
              setHoveredNav(null)
              setMenuOpen(false)
            }}
          >{item.label}</a>
        })}
        <span className="nav-indicator" aria-hidden="true" style={{ width: navIndicator.width, transform: `translate3d(${navIndicator.left}px, 0, 0)`, opacity: navIndicator.width > 0 && (hoveredNav ?? activeNav) !== 'contact' ? 1 : 0 }} />
      </nav>
    </div></header>
    <dialog ref={menuDialog} id="mobile-navigation" className="mobile-menu-drawer" aria-labelledby="mobile-menu-title"
      onCancel={() => setMenuOpen(false)} onClose={() => setMenuOpen(false)}
      onClick={event => {
        if (event.target !== event.currentTarget) return
        const bounds = event.currentTarget.getBoundingClientRect()
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) setMenuOpen(false)
      }}>
      <div className="mobile-menu-content">
        <div className="mobile-menu-heading"><div><h2 id="mobile-menu-title">Swemm Yee Linn</h2><p>English language educator</p></div><button className="mobile-menu-close" aria-label="Close menu" autoFocus onClick={() => setMenuOpen(false)}>×</button></div>
        <nav className="mobile-menu-links" aria-label="Mobile navigation">{navItems.map(item => <a key={item.id} href={`#${item.id}`} aria-current={activeNav === item.id ? 'location' : undefined} className={item.isContact ? 'mobile-menu-contact' : undefined} onClick={() => {
          manualNavUntilRef.current = Date.now() + 850
          activeNavRef.current = item.id
          setActiveNav(item.id)
          setHoveredNav(null)
          setMenuOpen(false)
        }}>{item.label}</a>)}</nav>
        <div className="mobile-menu-footer"><p>Based in Yangon, Myanmar</p><a href={`mailto:${email}`}>{email}</a></div>
      </div>
    </dialog>
    <main id="main">
      <div ref={hero} className="hero-backdrop hero-entered"><section id="home" className="hero-section container">
        <div className="hero-copy"><p className="eyebrow"><span className="short-line"/> ENGLISH LANGUAGE EDUCATOR</p><h1 className="hero-wordmark">Swemm <em>Yee Linn</em></h1><p className="hero-intro">I help learners build confidence in English through structured lessons, guided practice, and feedback they can use.</p><div className="hero-location"><span className="location-symbol" aria-hidden="true">⌖</span> Based in Yangon, Myanmar</div></div>
        <div className="hero-portrait-wrap" onPointerMove={movePortrait} onPointerLeave={resetPortrait}><img className="hero-cutout" src="/images/swemm-hero.webp" alt="Swemm Yee Linn in a navy suit with arms crossed" width="1253" height="1253" fetchPriority="high"/></div>
        <div className="hero-side-actions"><p className="hero-side-label">Selected teaching resources and projects</p><div className="hero-actions"><a className="button primary" href="#work">Explore my teaching work</a><a className="text-link" href={cv} target="_blank" rel="noreferrer">View my CV <span className="tiny-document" aria-hidden="true">▤</span></a></div></div>
      </section>
      <div className="credentials-strip"><dl className="container credentials"><div><dt>Teaching experience</dt><dd><span className="credential-full">Since 2017</span><span className="credential-mobile">Since 2017</span><a className="credential-hit-area" href="#experience" aria-label="View teaching experience"/></dd></div><div><dt><span className="credential-full">Teaching qualification</span><span className="credential-mobile">English degree</span></dt><dd><span className="credential-full">B.A. in English</span><span className="credential-mobile">B.A. in English</span><button className="credential-hit-area" aria-label="View B.A. in English certificate" aria-haspopup="dialog" onClick={event => experienceTimeline.current?.openCertificate(1, event.currentTarget)}/></dd></div><div><dt><span className="credential-full">Current study</span><span className="credential-mobile">English language teaching</span></dt><dd><span className="credential-full">Diploma in English Language Teaching</span><span className="credential-mobile">Diploma · ongoing</span><button className="credential-hit-area" aria-label="View Diploma in English Language Teaching certificate" aria-haspopup="dialog" onClick={event => experienceTimeline.current?.openCertificate(0, event.currentTarget)}/></dd></div></dl></div>
      </div>
      <section ref={about} id="about" className="about-section"><div className="section container about-layout"><img className="about-portrait" src="/images/swemm-about-cutout.webp" alt="Swemm Yee Linn seated at his laptop" /><div className="about-text"><div className="about-heading"><p className="eyebrow">ABOUT ME</p><h2>My background in<br/><em>English teaching</em></h2><p className="about-intro">I believe confidence grows when learning feels clear, supportive, and meaningful.</p></div><div className="about-copy"><p>My journey in English Language Teaching began in 2017 as a Private English Tutor, providing personalised one-to-one instruction tailored to individual learning needs. From 2018 to 2020, I also served as a Volunteer English Teacher at the Free Funeral Service Society (F.F.S.S), Yangon. In 2024–2026, I expanded my professional experience at WE Educate English Language Center, serving as a Part-Time Academic Coordinator and Teaching Assistant at Mercury Private School.</p><p>Today, my interests bring together English language teaching, applied linguistics, and thoughtful uses of educational technology. I continue to learn through training, collaborative research, and developing teaching resources.</p><a className="button experience-button" href="#experience">Explore my experience <span aria-hidden="true">→</span></a></div></div></div></section>
      <section id="approach" ref={approachSection} className="approach-section">
        <div className="container">
          <div className="approach-layout">
            <div className="approach-heading-rail">
              <div ref={approachHeading} className="approach-heading">
                <p className="eyebrow">TEACHING PHILOSOPHY</p>
                <h2>How I support<br/><em>my learners</em></h2>
                <p className="approach-lead">Every learner deserves to feel valued, supported, and confident. As a Teaching Assistant, I support students academically, socially, and emotionally—working closely with the class teacher to guide each learner forward.</p>
              </div>
            </div>
            <div ref={travelRail} className="approach-travel-rail" aria-hidden="true">
              <div ref={travelSticky} className="approach-travel-sticky">
                <div className="approach-living-photo">
                  <img src="/images/teaching-classroom.webp" alt="" width="1280" height="960" loading="lazy" />
                </div>
              </div>
            </div>
            <div className="approach-interactive">
              <ol className="approach-pillars">
                {approaches.map(item => (
                  <li className="approach-pillar" key={item.num}>
                    <span className="approach-pillar-num">{item.num}</span>
                    <div className="approach-pillar-body">
                      <h3>{item.name}</h3>
                      <p>{item.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="lesson-notes">
              {approaches.map((item, index) => (
                <div className="lesson-item" key={item.num}>
                  <h3 className="lesson-question">
                    <button className="lesson-toggle" id={`principle-toggle-${index}`} aria-expanded={openPrinciple === index} aria-controls={`principle-panel-${index}`} onClick={() => setOpenPrinciple(current => current === index ? null : index)}>
                      <span className="lesson-toggle-label"><span className="lesson-num">{item.num}</span>{item.name}</span>
                    </button>
                  </h3>
                  <div className={`lesson-panel${openPrinciple === index ? ' is-open' : ''}`} id={`principle-panel-${index}`} role="region" aria-labelledby={`principle-toggle-${index}`} aria-hidden={openPrinciple !== index} inert={openPrinciple !== index}>
                    <div className="lesson-panel-inner">
                      <article>
                        <p>{item.text}</p>
                      </article>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <aside className="approach-commitment" aria-label="My Commitment">
              <div className="commitment-photo-blend" aria-hidden="true">
                <img src="/images/teaching-classroom.webp" alt="" width="1280" height="960" loading="lazy" />
              </div>
              <div className="approach-commitment-body">
                <div className="approach-commitment-head">
                  <p className="eyebrow">MY COMMITMENT</p>
                  <h3><em>Empowering confident,</em> independent learners.</h3>
                </div>
                <p className="approach-commitment-copy">I believe the greatest impact of an educator is not measured by what a child learns today, but by the confidence, curiosity and courage they carry into tomorrow.</p>
              </div>
            </aside>
          </div>
        </div>
      </section>
      <section id="work" className="section container selected-work">
        <div className="work-intro"><div><p className="eyebrow">SELECTED WORK</p><h2>Language teaching<br/><em>in practice</em></h2></div><p>A selection of resources I’ve developed, research I’ve worked on with colleagues, and tools I’m exploring for English education.</p></div>
        <div className="work-list">{resources.map((item, i) => <article className="work-entry work-entry-featured" key={item.title}>
          <div className="work-photo-blend" aria-hidden="true"><img src={i === 0 ? "/images/language-learning-desk.webp" : i === 1 ? "/images/learner-errors-desk.webp" : "/images/ai-education-gemini.webp"} alt="" width={i === 0 ? 640 : i === 1 ? 1672 : 2752} height={i === 0 ? 640 : i === 1 ? 941 : 1536} loading="lazy" style={i === 2 ? { objectPosition: "60% center" } : undefined} /></div>
          <div className="work-description"><div className="work-heading"><p className="eyebrow">{item.category}</p><h3>{item.title}</h3></div><p>{item.description}</p><dl className="work-facts"><div><dt>Focus</dt><dd>{i === 0 ? 'Language processing and pronunciation' : i === 1 ? 'Learner errors and constructive feedback' : 'English teaching and related subjects'}</dd></div><div><dt>Format</dt><dd>{i === 0 ? 'Teaching resource' : i === 1 ? 'Collaborative research presentation' : 'Personal AI exploration'}</dd></div></dl><button className="button primary project-details-button" aria-label={`View project details for ${item.title}`} onClick={() => openResource(i)} aria-haspopup="dialog">View project details <span aria-hidden="true">+</span></button></div>
        </article>)}</div>
      </section>
      <ExperienceTimeline ref={experienceTimeline} cv={cv}/>
      <section ref={contact} id="contact" className="contact-section" aria-labelledby="contact-heading"><div className="container contact-layout">
        <div className="contact-portrait"><img src="/images/swemm-glasses-hero.webp" alt="Swemm Yee Linn wearing glasses and a navy suit, adjusting his tie" width="1136" height="1385" loading="lazy"/></div>
        <div className="contact-copy"><p className="eyebrow">LET’S CONNECT</p><h2 id="contact-heading">Teaching enquiries<br/>& <em>collaborations</em></h2><p>For teaching opportunities, classroom collaborations, or a conversation about English language learning.</p><p className="contact-location">Based in Yangon, Myanmar.</p><a className="contact-email" href={`mailto:${email}`}>{email}</a><nav className="contact-social-links" aria-label="Social contact links">
          <a href={telegram} target="_blank" rel="noopener noreferrer">Telegram<span className="sr-only"> (opens in a new tab)</span></a>
          <a href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn<span className="sr-only"> (opens in a new tab)</span></a>
          <a href={facebook} target="_blank" rel="noopener noreferrer">Facebook<span className="sr-only"> (opens in a new tab)</span></a>
        </nav><div className="contact-actions"><a className="button primary" href={`mailto:${email}`}>Get in touch</a><button className="text-link" onClick={copyEmail}>{copied ? 'Email copied' : 'Copy email address'}</button><span className="sr-only" role="status">{copied ? 'Email address copied to clipboard' : ''}</span></div></div>
      </div></section>
    </main>
    <footer className="portrait-footer">
      <div className="container footer-main">
        <div className="footer-introduction"><p className="eyebrow">ENGLISH LANGUAGE EDUCATOR</p><a href="#home" className="footer-name"><span className="brand-avatar footer-avatar"><img src="/images/swemm-glasses-hero.webp" alt="" width="1136" height="1385" loading="lazy"/></span><span>Swemm <em>Yee Linn</em></span></a><p>Based in Yangon, Myanmar.</p><p className="footer-copyright">© {new Date().getFullYear()} Swemm Yee Linn</p></div>
        <nav className="footer-links" aria-label="Footer navigation"><div><h3>Explore</h3><a href="#about">About me</a><a href="#work">Teaching work</a><a href="#experience">Experience</a><a href={cv} target="_blank" rel="noopener noreferrer">View my CV</a></div><div><h3>Connect</h3><a href={`mailto:${email}`}>Gmail</a><a href={telegram} target="_blank" rel="noopener noreferrer">Telegram</a><a href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a><a href={facebook} target="_blank" rel="noopener noreferrer">Facebook</a></div></nav>
      </div>
    </footer>
    <a className={showBackToTop && !chatOpen ? 'back-to-top is-visible' : 'back-to-top'} aria-hidden={!showBackToTop || chatOpen} tabIndex={showBackToTop && !chatOpen ? 0 : -1} href="#home" aria-label="Back to top" title="Back to top"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 14 6-6 6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg></a>
    <PortfolioChatbot open={chatOpen} onOpenChange={setChatOpen} />
    <dialog ref={dialog} className="resource-dialog" onClick={e => { if (e.target === e.currentTarget) dialog.current?.close() }} aria-labelledby="resource-dialog-title">{resource && <div className="dialog-content"><button className="dialog-close" aria-label="Close resource details" onClick={() => dialog.current?.close()}>×</button><p className="eyebrow">{resource.category}</p><h2 id="resource-dialog-title">{resource.title}</h2><p>{resource.detail}</p><p className="resource-note">{resource.note}</p>{selected === 0 && <p>Read the full Linguistics in Language Teaching resource as a PDF.</p>}<a className="button primary" href={resource.url} target="_blank" rel="noreferrer">{resource.link}</a></div>}</dialog>
  </>
}
export default App

