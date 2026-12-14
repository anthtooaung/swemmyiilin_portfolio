import type { RefObject } from 'react'
import portfolio from '../data/data.json'

export function AboutSection({ sectionRef }: { sectionRef: RefObject<HTMLElement | null> }) {
  return <section ref={sectionRef} id="about" className="about-section"><div className="section container about-layout"><img className="about-portrait" src={portfolio.profile.images.about} alt={portfolio.profile.images.aboutAlt} /><div className="about-text"><div className="about-heading"><p className="eyebrow">{portfolio.about.eyebrow}</p><h2>{portfolio.about.heading}<br/><em>{portfolio.about.headingEmphasis}</em></h2><p className="about-intro">{portfolio.about.intro}</p></div><div className="about-copy">{portfolio.about.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}<a className="button experience-button" href="#experience">{portfolio.about.cta} <span aria-hidden="true">→</span></a></div></div></div></section>
}
