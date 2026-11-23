import { JOBS, origin, ui, type LocaleCode } from '../content'
import { Field } from '../components/Field'
import { JobCard } from '../components/JobCard'
import { EngineerMap } from '../components/EngineerMap'

export function Home({ l }: { l: LocaleCode }) {
  const u = ui(l), o = origin(l)
  return (
    <>
      <header className="hero">
        <Field />
        <div className="hero-text">
          <p className="eyebrow">futurehuman.work</p>
          <h1>{u.heroTitleLines.map((line, i) => <span key={i}>{line}<br /></span>)}</h1>
          <p className="lede">{u.heroLede}</p>
          <p className="byline">{u.byline}</p>
        </div>
      </header>
      <main>
        <article className="essay" id="origin">
          <h2>{o.title}</h2>
          <div dangerouslySetInnerHTML={{ __html: o.html }} />
          {o.note && <p className="note">{o.note}</p>}
        </article>
        <EngineerMap l={l} />
        <section className="jobs" id="jobs">
          <h2>{u.jobsTitle}</h2>
          <p className="section-lede">{u.jobsLede}</p>
          <ol className="job-list">{JOBS.map(j => <JobCard key={j.slug} job={j} l={l} />)}</ol>
        </section>
      </main>
    </>
  )
}
