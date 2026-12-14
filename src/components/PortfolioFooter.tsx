import portfolio from '../data/data.json'

export function PortfolioFooter() {
  const { profile, footer } = portfolio
  return <footer className="portrait-footer"><div className="container footer-main">
    <div className="footer-introduction"><p className="eyebrow">{footer.eyebrow}</p><a href="#home" className="footer-name"><span className="brand-avatar footer-avatar"><img src={profile.images.portrait} alt="" width="1136" height="1385" loading="lazy"/></span><span>{profile.firstName} <em>{profile.lastName}</em></span></a><p>{footer.location}</p><p className="footer-copyright">© {new Date().getFullYear()} {profile.name}</p></div>
    <nav className="footer-links" aria-label="Footer navigation"><div><h3>{footer.exploreHeading}</h3>{footer.exploreLinks.map(item => <a href={item.href} key={item.href}>{item.label}</a>)}<a href={profile.cv} target="_blank" rel="noopener noreferrer">{footer.cvLabel}</a></div><div><h3>{footer.connectHeading}</h3><a href={`mailto:${profile.email}`}>{footer.socialNames.email}</a><a href={profile.links.telegram} target="_blank" rel="noopener noreferrer">{footer.socialNames.telegram}</a><a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">{footer.socialNames.linkedin}</a><a href={profile.links.facebook} target="_blank" rel="noopener noreferrer">{footer.socialNames.facebook}</a></div></nav>
  </div></footer>
}
