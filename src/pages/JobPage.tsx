import { creditOf, JOBS, MAP, localePath, ui, type LocaleCode } from '../content'
import { JobEvolution } from '../components/EvolutionGraph'

export function JobPage({ l, slug }: { l: LocaleCode; slug: string }) {
  const u = ui(l), p = u.pages.future
  const job = JOBS.find(j => j.slug === slug)!
  const t = job.i18n[l]
  const onMap = MAP.future.find(f => f.jobSlug === slug)
  const fromRoles = onMap ? MAP.links.filter(([, b]) => b === onMap.id).map(([a]) => MAP.today.find(r => r.id === a)![l]) : []
  return (
    <main className="job-page">
      <p className="crumbs"><a href={localePath(l, '/')}>{u.backHome}</a>　/　<a href={localePath(l, '/future/')}>{u.nav.future}</a></p>
      <h1>{t.name}{job.namePending && <span className="tbd">{u.namePending}</span>}</h1>
      <p className="job-summary">{t.summary}</p>
      {t.day && <><h2 className="h-small">{p.day}</h2><p>{t.day}</p></>}
      {t.why && <><h2 className="h-small">{p.why}</h2><p>{t.why}</p></>}
      <dl className="job-meta">
        {creditOf(job, l) && <><dt>{u.proposedBy}</dt><dd>{creditOf(job, l)}</dd></>}
        <dt>{u.added}</dt><dd>{job.added}</dd>
        {job.source === 'conversation-2026-11-23' && <><dt>{u.source}</dt><dd><a href={localePath(l, '/#origin')}>{u.fromConversation}</a></dd></>}
        {onMap && <><dt>{u.mightComeFrom}</dt><dd>{fromRoles.join(l === 'en' ? ', ' : '、')}</dd></>}
      </dl>
      <JobEvolution l={l} slug={slug} />
      {onMap && <p className="job-practice"><strong>{u.map.practice}：</strong>{onMap[l].practice}</p>}
    </main>
  )
}
