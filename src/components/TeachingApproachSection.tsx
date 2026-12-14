import { useEffect, useRef, useState } from 'react'
import portfolio from '../data/data.json'

const { approach } = portfolio
const approaches = approach.principles

export function TeachingApproachSection() {
  const section = useRef<HTMLElement>(null)
  const heading = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const sticky = useRef<HTMLDivElement>(null)
  const [openPrinciple, setOpenPrinciple] = useState<number | null>(0)

  useEffect(() => {
    const sectionElement = section.current
    const headingElement = heading.current
    const railElement = rail.current
    const stickyElement = sticky.current
    if (!sectionElement || !headingElement || !railElement || !stickyElement) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    function syncHeadingOffset() {
      if (sectionElement && headingElement) sectionElement.style.setProperty('--approach-heading-h', `${Math.ceil(headingElement.offsetHeight) + 22}px`)
    }
    function updateDock() {
      frame = 0
      if (!sectionElement || !railElement || !stickyElement) return
      if (window.innerWidth <= 900 || reducedMotion.matches) {
        sectionElement.style.setProperty('--approach-dock', '1')
        return
      }
      const railRect = railElement.getBoundingClientRect()
      const stickyRect = stickyElement.getBoundingClientRect()
      const raw = 1 - (railRect.bottom - stickyRect.bottom) / 170
      const clamped = Math.max(0, Math.min(1, raw))
      sectionElement.style.setProperty('--approach-dock', (clamped * clamped * (3 - 2 * clamped)).toFixed(3))
    }
    function scheduleDock() { if (!frame) frame = window.requestAnimationFrame(updateDock) }
    function onResize() { syncHeadingOffset(); scheduleDock() }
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
      sectionElement.style.removeProperty('--approach-dock')
      sectionElement.style.removeProperty('--approach-heading-h')
    }
  }, [])

  return <section id="approach" ref={section} className="approach-section"><div className="container"><div className="approach-layout">
    <div className="approach-heading-rail"><div ref={heading} className="approach-heading"><p className="eyebrow">{approach.eyebrow}</p><h2>{approach.heading}<br/><em>{approach.headingEmphasis}</em></h2><p className="approach-lead">{approach.intro}</p></div></div>
    <div ref={rail} className="approach-travel-rail" aria-hidden="true"><div ref={sticky} className="approach-travel-sticky"><div className="approach-living-photo"><img src={approach.image} alt="" width="1280" height="960" loading="lazy" /></div></div></div>
    <div className="approach-interactive"><ol className="approach-pillars">{approaches.map(item => <li className="approach-pillar" key={item.num}><span className="approach-pillar-num">{item.num}</span><div className="approach-pillar-body"><h3>{item.name}</h3><p>{item.text}</p></div></li>)}</ol></div>
    <div className="lesson-notes">{approaches.map((item, index) => <div className="lesson-item" key={item.num}><h3 className="lesson-question"><button className="lesson-toggle" id={`principle-toggle-${index}`} aria-expanded={openPrinciple === index} aria-controls={`principle-panel-${index}`} onClick={() => setOpenPrinciple(current => current === index ? null : index)}><span className="lesson-toggle-label"><span className="lesson-num">{item.num}</span>{item.name}</span></button></h3><div className={`lesson-panel${openPrinciple === index ? ' is-open' : ''}`} id={`principle-panel-${index}`} role="region" aria-labelledby={`principle-toggle-${index}`} aria-hidden={openPrinciple !== index} inert={openPrinciple !== index}><div className="lesson-panel-inner"><article><p>{item.text}</p></article></div></div></div>)}</div>
    <aside className="approach-commitment" aria-label="My Commitment"><div className="commitment-photo-blend" aria-hidden="true"><img src={approach.image} alt="" width="1280" height="960" loading="lazy" /></div><div className="approach-commitment-body"><div className="approach-commitment-head"><p className="eyebrow">{approach.commitmentLabel}</p><h3><em>{approach.commitmentHeading}</em> {approach.commitmentHeadingEnd}</h3></div><p className="approach-commitment-copy">{approach.commitmentText}</p></div></aside>
  </div></div></section>
}
