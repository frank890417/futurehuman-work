import { EMERGING, localePath, pick, ui, type LocaleCode } from '../content'
import { PageHead } from '../components/Bits'
import { Cites, References, numberSources } from '../components/References'
import { EmergingEvolution } from '../components/EvolutionGraph'
import { Hiring } from '../components/Hiring'

export function EmergingJobPage({ l, id }: { l: LocaleCode; id: string }) {
  const u = ui(l), p = u.pages.emerging
  const e = EMERGING.find(x => x.id === id)!
  const { refs, nums } = numberSources([e.evidence])
  return (
    <main className="job-page">
      <p className="crumbs"><a href={localePath(l, '/emerging/')}>{p.title}</a>　/　{u.emergingCat[e.category as keyof typeof u.emergingCat]}</p>
      <PageHead title={l === 'en' ? e.en : e.zh}>
        <p className="occ-sub">{l === 'en' ? e.zh : e.en}　·　{p.since} {e.since}　·　{u.status[e.status]}</p>
      </PageHead>
      <p className="job-summary">{pick(e, 'what', l)}<Cites list={nums[0]} /></p>
      <h2 className="h-small">{p.from}</h2>
      <p>{pick(e, 'from', l)}</p>
      <EmergingEvolution l={l} id={id} />
      <Hiring l={l} emergingIds={[id]} />
      <References l={l} refs={refs} />
    </main>
  )
}
