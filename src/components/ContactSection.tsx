import { useState, type RefObject } from 'react'
import portfolio from '../data/data.json'

type ContactSectionProps = { sectionRef: RefObject<HTMLElement | null> }

export function ContactSection({ sectionRef }: ContactSectionProps) {
  const { contact, profile } = portfolio
  const [copied, setCopied] = useState(false)
  async function copyEmail() {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); window.setTimeout(() => setCopied(false), 2500) }
    catch { window.location.href = `mailto:${profile.email}` }
  }

  return <section ref={sectionRef} id="contact" className="contact-section" aria-labelledby="contact-heading"><div className="container contact-layout">
    <div className="contact-portrait"><img src={profile.images.portrait} alt={profile.images.portraitAlt} width="1136" height="1385" loading="lazy"/></div>
    <div className="contact-copy"><p className="eyebrow">{contact.eyebrow}</p><h2 id="contact-heading">{contact.heading.map(line => <span key={line}>{line} </span>)}</h2><p>{contact.intro}</p><a className="contact-email" href={`mailto:${profile.email}`}>{profile.email}</a><nav className="contact-social-links" aria-label="Social contact links">
      <a href={profile.links.telegram} target="_blank" rel="noopener noreferrer">{contact.socialNames.telegram}<span className="sr-only"> {contact.newTabHint}</span></a><a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">{contact.socialNames.linkedin}<span className="sr-only"> {contact.newTabHint}</span></a><a href={profile.links.facebook} target="_blank" rel="noopener noreferrer">{contact.socialNames.facebook}<span className="sr-only"> {contact.newTabHint}</span></a>
    </nav><div className="contact-actions"><a className="button primary" href={`mailto:${profile.email}`}>{contact.connectButton}</a><button className="text-link" onClick={copyEmail}>{copied ? contact.copiedButton : contact.copyButton}</button><span className="sr-only" role="status">{copied ? contact.copiedStatus : ''}</span></div></div>
  </div></section>
}
