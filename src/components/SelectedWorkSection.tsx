import { useRef, useState } from 'react'
import portfolio from '../data/data.json'

const { work } = portfolio
const resources = work.projects

export function SelectedWorkSection() {
  const [selected, setSelected] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const resource = selected === null ? null : resources[selected]

  function openResource(index: number) { setSelected(index); dialog.current?.showModal() }

  return <>
    <section id="work" className="section container selected-work">
      <div className="work-intro"><div><p className="eyebrow">{work.eyebrow}</p><h2>{work.heading}<br/><em>{work.headingEmphasis}</em></h2></div><p>{work.intro}</p></div>
      <div className="work-list">{resources.map((item, i) => <article className="work-entry work-entry-featured" key={item.title}>
        <div className="work-photo-blend" aria-hidden="true"><img src={item.image} alt="" width={item.imageWidth} height={item.imageHeight} loading="lazy" style={item.imagePosition ? { objectPosition: item.imagePosition } : undefined} /></div>
        <div className="work-description"><div className="work-heading"><p className="eyebrow">{item.category}</p><h3>{item.title}</h3></div><p>{item.description}</p><dl className="work-facts"><div><dt>Focus</dt><dd>{item.focus}</dd></div><div><dt>Format</dt><dd>{item.format}</dd></div></dl>
          {item.planUrl ? (
            <div className="lesson-links">
              <a className="button primary" href={item.url} target="_blank" rel="noreferrer">{item.link}</a>
              <a className="button primary" href={item.planUrl} target="_blank" rel="noreferrer">Sample lesson plan</a>
            </div>
          ) : (
            <button className="button primary project-details-button" aria-label={`View project details for ${item.title}`} onClick={() => openResource(i)} aria-haspopup="dialog">View project details <span aria-hidden="true">+</span></button>
          )}
        </div>
      </article>)}</div>
    </section>
    <dialog ref={dialog} className="resource-dialog" onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }} aria-labelledby="resource-dialog-title">{resource && <div className="dialog-content"><button className="dialog-close" aria-label="Close resource details" onClick={() => dialog.current?.close()}>×</button><p className="eyebrow">{resource.category}</p><h2 id="resource-dialog-title">{resource.title}</h2><p>{resource.detail}</p><p className="resource-note">{resource.note}</p>{resource.extraDetail && <p>{resource.extraDetail}</p>}<a className="button primary" href={resource.url} target="_blank" rel="noreferrer">{resource.link}</a></div>}</dialog>
  </>
}
