import { EMERGING, localePath, OCCUPATIONS, occName, pick, ui, type LocaleCode } from '../content'
import { PageHead, Sources } from '../components/Bits'

const CATS = ['build', 'data', 'governance', 'business', 'creative', 'human-loop', 'physical'] as const

export function EmergingPage({ l }: { l: LocaleCode }) {
  const u = ui(l), p = u.pages.emerging
  return (
    <main className="wide">
      <PageHead eyebrow="futurehuman.work" title={p.title} lede={p.lede} />
      {CATS.map(c => {
        const rows = EMERGING.filter(e => e.category === c).sort((a, b) => a.since - b.since)
        if (!rows.length) return null
        return (
          <section className="em-group" key={c}>
            <h2>{u.emergingCat[c]}<span className="count">{rows.length}</span></h2>
            <ul className="em-list">
              {rows.map(e => (
                <li key={e.id} id={e.id} className={`em st-${e.status}`}>
                  <div className="em-top">
                    <h3>{l === 'en' ? e.en : e.zh}</h3>
                    <span className="em-meta">{p.since} {e.since}　·　<span className="st">{u.status[e.status]}</span></span>
                  </div>
                  <p className="em-alt">{l === 'en' ? e.zh : e.en}</p>
                  <p>{pick(e, 'what', l)}</p>
                  <p className="em-from"><span>{p.from}：</span>{pick(e, 'from', l)}
                    {(e.fromOccupations || []).map(id => { const o = OCCUPATIONS.find(x => x.id === id); return o ? <a key={id} className="mini" href={localePath(l, `/atlas/${id}/`)}>{occName(o, l)}</a> : null })}
                  </p>
                  <Sources items={e.evidence} title={p.sources} l={l} />
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </main>
  )
}
