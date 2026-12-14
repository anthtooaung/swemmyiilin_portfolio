import { useRef, type PointerEvent, type RefObject } from 'react'
import type { ExperienceTimelineHandle } from './ExperienceTimeline'
import portfolio from '../data/data.json'

type HeroSectionProps = {
  experienceTimeline: RefObject<ExperienceTimelineHandle | null>
  backdropRef: RefObject<HTMLDivElement | null>
}

export function HeroSection({ experienceTimeline, backdropRef }: HeroSectionProps) {
  const portrait = useRef<HTMLDivElement>(null)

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

  return <div ref={backdropRef} className="hero-backdrop hero-entered"><section id="home" className="hero-section container">
    <div className="hero-copy"><p className="eyebrow"><span className="short-line"/> {portfolio.hero.eyebrow.toUpperCase()}</p><h1 className="hero-wordmark">{portfolio.profile.firstName} <em>{portfolio.profile.lastName}</em></h1><p className="hero-intro">{portfolio.hero.intro}</p><div className="hero-location"><span className="location-symbol" aria-hidden="true">⌖</span> {portfolio.hero.locationPrefix} {portfolio.profile.location}</div></div>
    <div ref={portrait} className="hero-portrait-wrap" onPointerMove={movePortrait} onPointerLeave={resetPortrait}><img className="hero-cutout" src={portfolio.profile.images.hero} alt={portfolio.profile.images.heroAlt} width="1253" height="1253" fetchPriority="high"/></div>
    <div className="hero-side-actions"><p className="hero-side-label">{portfolio.hero.projectsLabel}</p><div className="hero-actions"><a className="button primary" href="#work">{portfolio.hero.workButton}</a><a className="text-link" href={portfolio.profile.cv} target="_blank" rel="noreferrer">{portfolio.hero.cvButton} <span className="tiny-document" aria-hidden="true">▤</span></a></div></div>
  </section>
  <div className="credentials-strip"><dl className="container credentials">{portfolio.hero.credentials.map(item => <div key={item.label}><dt><span className="credential-full">{item.label}</span><span className="credential-mobile">{item.mobileLabel}</span></dt><dd><span className="credential-full">{item.value}</span><span className="credential-mobile">{item.mobileValue}</span>{'href' in item ? <a className="credential-hit-area" href={item.href} aria-label="View teaching experience"/> : <button className="credential-hit-area" aria-label={`View ${item.value} certificate`} aria-haspopup="dialog" onClick={event => experienceTimeline.current?.openCertificate(item.certificateIndex, event.currentTarget)}/>}</dd></div>)}</dl></div>
  </div>
}
