import { EMERGING, FINDINGS, JOBS, OCCUPATIONS, OPENINGS, REPORT, localePath, origin, ui, type LocaleCode } from '../content'
import { Field } from '../components/Field'
import { JobCard } from '../components/JobCard'
import { EngineerMap } from '../components/EngineerMap'
import { JobSearch } from '../components/JobSearch'
import { Procession } from '../components/Procession'
import { CardGrid, SectionHead } from '../components/Card'
import { GuideCards } from './GuidePage'

export function Home({ l }: { l: LocaleCode }) {
  const u = ui(l), o = origin(l)
  return (
    <>
      <header className="hero hero-walk">
        <Field />
        <div className="hero-head">
          <p className="eyebrow">futurehuman.work</p>
          <h1>{u.heroTitleLines.map((line, i) => <span key={i}>{line}<br /></span>)}</h1>
          <p className="lede">{u.heroLede}</p>
          <p className="byline">{u.byline}</p>
        </div>
        <div className="hero-tools">
          <JobSearch l={l} id="hero-search" />
          <nav className="hero-doors" aria-label={l === 'en' ? 'Where to start' : '從哪裡開始'}>
            <a href={localePath(l, '/tree/')}>{l === 'en' ? 'The family tree of work' : '看職業全圖譜'}<span aria-hidden="true">→</span></a>
            <a href={localePath(l, '/future/')}>{l === 'en' ? 'Future jobs' : '看未來職業'}<span aria-hidden="true">→</span></a>
            <a href={localePath(l, '/openings/')}>{l === 'en' ? 'Hiring now' : '正在徵人的新工作'}<span aria-hidden="true">→</span></a>
          </nav>
        </div>
        <Procession l={l} />
      </header>
      <main>
        <GuideCards l={l} title={l === 'en' ? 'Who this is for' : '這裡是給誰的'} lede={l === 'en' ? 'A short guide for each kind of visitor: what you can find here and what you can do with it.' : '每一種來到這裡的人，各有一份說明書：這裡有什麼給你、你可以怎麼用。'} />
        <article className="essay" id="origin">
          <h2>{o.title}</h2>
          <div dangerouslySetInnerHTML={{ __html: o.html }} />
          {o.note && <p className="note">{o.note}</p>}
        </article>
        <EngineerMap l={l} />
        <section className="jobs" id="jobs">
          <SectionHead title={u.jobsTitle} lede={u.jobsLede} />
          <CardGrid ordered className="job-list">{JOBS.filter(j => j.kind === 'conversation').map(j => <JobCard key={j.slug} job={j} l={l} />)}</CardGrid>
        </section>
        <section className="explore" aria-labelledby="explore-title">
          <h2 id="explore-title">{u.explore.title}</h2>
          <ul>
            {([['tree', JOBS.reduce((n, j) => n + j.growsFrom.length, 0) + EMERGING.reduce((n, e) => n + (e.fromOccupations || []).length, 0)], ['atlas', OCCUPATIONS.length], ['emerging', EMERGING.length], ['openings', OPENINGS.filter(o => o.status === 'open').length], ['future', JOBS.length], ['report', REPORT[l] ? FINDINGS.length : 0]] as const)
              .filter(([, n]) => n > 0)
              .map(([k, n]) => (
                <li key={k}>
                  <a href={localePath(l, `/${k}/`)}>
                    <span className="ex-n">{n}<small>{u.explore.unit[k]}</small></span>
                    <strong>{u.nav[k]}</strong>
                    <span>{u.explore[k]}</span>
                  </a>
                </li>
              ))}
          </ul>
        </section>
      </main>
    </>
  )
}
