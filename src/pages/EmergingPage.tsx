import { EMERGING, localePath, OCCUPATIONS, occName, pick, ui, type LocaleCode } from '../content'
import { PageHead } from '../components/Bits'
import { Card, CardGrid, CardLink, SectionHead } from '../components/Card'
import { Cites, References, numberSources } from '../components/References'

const CATS = ['build', 'data', 'governance', 'business', 'creative', 'human-loop', 'physical'] as const

export function EmergingPage({ l }: { l: LocaleCode }) {
  const u = ui(l), p = u.pages.emerging
  // 依頁面上出現的順序排好，再把所有出處編成一份參考資料
  const ordered = CATS.flatMap(c => EMERGING.filter(e => e.category === c).sort((a, b) => a.since - b.since))
  const { refs, nums } = numberSources(ordered.map(e => e.evidence))
  const citesOf = (id: string) => nums[ordered.findIndex(e => e.id === id)]
  return (
    <main className="wide">
      <PageHead eyebrow="futurehuman.work" title={p.title} lede={p.lede}>
        <p className="byline">{l === 'en' ? `${EMERGING.length} roles, ${refs.length} sources` : `${EMERGING.length} 個職業，${refs.length} 份出處`}</p>
      </PageHead>
      {CATS.map(c => {
        const rows = ordered.filter(e => e.category === c)
        if (!rows.length) return null
        return (
          <section className="em-group" key={c}>
            <SectionHead title={u.emergingCat[c]} count={rows.length} />
            <CardGrid className="em-list">
              {rows.map(e => (
                <Card key={e.id} id={e.id} className={`em st-${e.status}`}>
                  <div className="em-top">
                    <h3><CardLink href={localePath(l, `/emerging/${e.id}/`)}>{l === 'en' ? e.en : e.zh}</CardLink></h3>
                    <span className="em-meta">{p.since} {e.since}　·　<span className="st">{u.status[e.status]}</span></span>
                  </div>
                  <p className="em-alt">{l === 'en' ? e.zh : e.en}</p>
                  <p>{pick(e, 'what', l)}<Cites list={citesOf(e.id)} /></p>
                  <p className="em-from"><span>{p.from}：</span>{pick(e, 'from', l)}</p>
                  {(e.fromOccupations || []).length > 0 && (
                    <p className="em-links">{(e.fromOccupations || []).map(id => { const o = OCCUPATIONS.find(x => x.id === id); return o ? <a key={id} className="mini" href={localePath(l, `/atlas/${id}/`)}>{occName(o, l)}</a> : null })}</p>
                  )}
                </Card>
              ))}
            </CardGrid>
          </section>
        )
      })}
      <div className="essay-refs"><References l={l} refs={refs} /></div>
    </main>
  )
}
