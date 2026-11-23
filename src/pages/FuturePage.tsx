import { JOBS, ui, type LocaleCode } from '../content'
import { JobCard } from '../components/JobCard'
import { PageHead } from '../components/Bits'

const THEMES = ['trust', 'care', 'culture', 'physical', 'learning', 'community'] as const

export function FuturePage({ l }: { l: LocaleCode }) {
  const u = ui(l), p = u.pages.future
  const conv = JOBS.filter(j => j.kind === 'conversation'), drafts = JOBS.filter(j => j.kind === 'draft')
  return (
    <main className="wide">
      <PageHead eyebrow="futurehuman.work" title={p.title} lede={p.lede} />
      <section className="jobs flat">
        <h2>{p.fromConversation}<span className="count">{conv.length}</span></h2>
        <ol className="job-list">{conv.map(j => <JobCard key={j.slug} job={j} l={l} />)}</ol>
      </section>
      {drafts.length > 0 && <h2 className="drafts-h">{p.drafts}<span className="count">{drafts.length}</span></h2>}
      {THEMES.map(t => {
        const rows = drafts.filter(j => j.theme === t)
        if (!rows.length) return null
        return (
          <section className="jobs flat" key={t}>
            <h3 className="theme-h">{u.futureThemes[t]}</h3>
            <ol className="job-list">{rows.map(j => <JobCard key={j.slug} job={j} l={l} />)}</ol>
          </section>
        )
      })}
    </main>
  )
}
