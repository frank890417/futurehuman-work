import { JOBS, MAP, localePath, personName, ui, type LocaleCode } from '../content'
import { JobEvolution } from '../components/EvolutionGraph'
import { JobIllustration } from '../components/Illustration'
import { JobBook } from '../components/JobBook'
import { RelatedJobs } from '../components/RelatedJobs'

// 區塊與順序的規範：content/JOB-SECTIONS.md。
// 寫完必備區塊的職業用繪本版面（components/JobBook，樣張）；還沒寫完的（sectionsPending）維持原本的短版。
export function JobPage({ l, slug }: { l: LocaleCode; slug: string }) {
  const u = ui(l), p = u.pages.future
  const job = JOBS.find(j => j.slug === slug)!
  const t = job.i18n[l]
  const onMap = MAP.future.find(f => f.jobSlug === slug)
  const fromRoles = onMap ? MAP.links.filter(([, b]) => b === onMap.id).map(([a]) => MAP.today.find(r => r.id === a)![l]) : []
  const full = !job.sectionsPending
  const sep = l === 'en' ? ', ' : '、'
  return (
    <main className={`job-page${full ? ' is-book' : ''}`}>
      <p className="crumbs"><a href={localePath(l, '/')}>{u.backHome}</a>　/　<a href={localePath(l, '/future/')}>{u.nav.future}</a></p>
      {full ? <JobBook l={l} job={job} /> : <>
        <JobIllustration job={job} l={l} className="il-page" />
        <h1>{t.name}{job.namePending && <span className="tbd">{u.namePending}</span>}</h1>
        <p className="job-summary">{t.summary}</p>
        {job.quote && <>
          <h2 className="h-small">{p.quote}</h2>
          <figure className="job-quote">
            <blockquote lang={l === 'en' ? 'en' : 'zh-Hant'}><p>{job.quote[l]}</p></blockquote>
            <figcaption>{personName(job.quote.who, l)}{l === 'en' ? `, conversation recorded ${job.quote.date} (at ${job.quote.at}), translated from Mandarin` : `，${job.quote.date} 對談錄音 ${job.quote.at}`}</figcaption>
          </figure>
        </>}
        {t.day &&<><h2 className="h-small">{p.day}</h2><p>{t.day}</p></>}
        {t.why && <><h2 className="h-small">{p.why}</h2><p>{t.why}</p></>}
      </>}
      <RelatedJobs l={l} slug={slug} />

      <dl className="job-meta">
        {job.credit && <><dt>{u.proposedBy}</dt><dd>{job.credit}</dd></>}
        <dt>{u.added}</dt><dd>{job.added}</dd>
        {onMap && <><dt>{u.mightComeFrom}</dt><dd>{fromRoles.join(sep)}</dd></>}
      </dl>
      {!full && <JobEvolution l={l} slug={slug} />}
      {onMap && <p className="job-practice"><strong>{u.map.practice}：</strong>{onMap[l].practice}</p>}
      <p className="who">{p.note}</p>
    </main>
  )
}
