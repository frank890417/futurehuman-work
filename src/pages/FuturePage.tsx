import { JOBS, ui, type LocaleCode } from '../content'
import { JobCard } from '../components/JobCard'
import { PageHead } from '../components/Bits'
import { CardGrid, SectionHead } from '../components/Card'

const THEMES = ['trust', 'care', 'culture', 'physical', 'learning', 'community'] as const

export function FuturePage({ l }: { l: LocaleCode }) {
  const u = ui(l), p = u.pages.future
  return (
    <main className="wide">
      <PageHead eyebrow="futurehuman.work" title={p.title} lede={p.lede} />
      {THEMES.map(t => {
        const rows = JOBS.filter(j => j.theme === t)
        if (!rows.length) return null
        return (
          <section className="jobs flat" key={t}>
            <SectionHead className="theme-h" title={u.futureThemes[t]} count={rows.length} />
            <CardGrid ordered className="job-list">{rows.map(j => <JobCard key={j.slug} job={j} l={l} />)}</CardGrid>
          </section>
        )
      })}
    </main>
  )
}
