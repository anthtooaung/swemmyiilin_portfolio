import { useEffect, useRef, useState } from 'react'
import { PortfolioChatbot } from './components/PortfolioChatbot'
import './App.css'
import { ExperienceTimeline, type ExperienceTimelineHandle } from './components/ExperienceTimeline'
import { HeroSection } from './components/HeroSection'
import { AboutSection } from './components/AboutSection'
import { TeachingApproachSection } from './components/TeachingApproachSection'
import { SelectedWorkSection } from './components/SelectedWorkSection'
import { ContactSection } from './components/ContactSection'
import { PortfolioFooter } from './components/PortfolioFooter'
import portfolio from './data/data.json'
import './mobile-reference.css'
import './content-motion.css'
import { useContentMotion } from './hooks/useContentMotion'

type NavSection = 'home' | 'about' | 'work' | 'experience' | 'contact'
const navItems = portfolio.navigation.items as { id: NavSection; label: string; isContact?: boolean }[]
function App() {
  useContentMotion()
  const experienceTimeline = useRef<ExperienceTimelineHandle>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeNav, setActiveNav] = useState<NavSection>('home')
  const [hoveredNav, setHoveredNav] = useState<NavSection | null>(null)
  const [navIndicator, setNavIndicator] = useState<{ left: number; width: number }>({ left: 0, width: 0 })
  const [showBackToTop, setShowBackToTop] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const menuDialog = useRef<HTMLDialogElement>(null)
  const menuTrigger = useRef<HTMLButtonElement>(null)
  const hero = useRef<HTMLDivElement>(null)
  const about = useRef<HTMLElement>(null)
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
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header"><div className="container nav-wrap">
      <a className="brand" href="#home" aria-label={`${portfolio.profile.name} home`}><span className="brand-avatar"><img src={portfolio.profile.images.portrait} alt="" width="1136" height="1385"/></span><span>{portfolio.profile.name.toUpperCase()}<small>{portfolio.profile.role.toUpperCase()}</small></span></a>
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
        <div className="mobile-menu-heading"><div><h2 id="mobile-menu-title">{portfolio.navigation.mobileTitle}</h2><p>{portfolio.navigation.mobileSubtitle}</p></div><button className="mobile-menu-close" aria-label="Close menu" autoFocus onClick={() => setMenuOpen(false)}>×</button></div>
        <nav className="mobile-menu-links" aria-label="Mobile navigation">{navItems.map(item => <a key={item.id} href={`#${item.id}`} aria-current={activeNav === item.id ? 'location' : undefined} className={item.isContact ? 'mobile-menu-contact' : undefined} onClick={() => {
          manualNavUntilRef.current = Date.now() + 850
          activeNavRef.current = item.id
          setActiveNav(item.id)
          setHoveredNav(null)
          setMenuOpen(false)
        }}>{item.label}</a>)}</nav>
        <div className="mobile-menu-footer"><p>Based in {portfolio.profile.location}</p><a href={`mailto:${portfolio.profile.email}`}>{portfolio.profile.email}</a></div>
      </div>
    </dialog>
    <main id="main">
      <HeroSection experienceTimeline={experienceTimeline} backdropRef={hero}/>
      <AboutSection sectionRef={about}/>
      <TeachingApproachSection/>
      <SelectedWorkSection/>
      <ExperienceTimeline ref={experienceTimeline} cv={portfolio.profile.cv}/>
      <ContactSection sectionRef={contact}/>
    </main>
    <PortfolioFooter/>
    <a className={showBackToTop && !chatOpen ? 'back-to-top is-visible' : 'back-to-top'} aria-hidden={!showBackToTop || chatOpen} tabIndex={showBackToTop && !chatOpen ? 0 : -1} href="#home" aria-label="Back to top" title="Back to top"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 14 6-6 6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg></a>
    <PortfolioChatbot open={chatOpen} onOpenChange={setChatOpen} />

  </>
}
export default App

