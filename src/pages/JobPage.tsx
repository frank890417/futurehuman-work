import { EMERGING, JOBS, MAP, OCCUPATIONS, STAGES, localePath, occName, personName, ui, type LocaleCode } from '../content'
import { JobEvolution } from '../components/EvolutionGraph'
import { JobIllustration } from '../components/Illustration'

// 區塊與順序的規範：content/JOB-SECTIONS.md。還沒寫完的職業（sectionsPending）只顯示原本的短版。
export function JobPage({ l, slug }: { l: LocaleCode; slug: string }) {
  const u = ui(l), p = u.pages.future
  const job = JOBS.find(j => j.slug === slug)!
  const t = job.i18n[l]
  const onMap = MAP.future.find(f => f.jobSlug === slug)
  const fromRoles = onMap ? MAP.links.filter(([, b]) => b === onMap.id).map(([a]) => MAP.today.find(r => r.id === a)![l]) : []
  const full = !job.sectionsPending
  const signals = job.signals.map(id => EMERGING.find(e => e.id === id)!).filter(Boolean)
  const sep = l === 'en' ? ', ' : '、'
  return (
    <main className="job-page">
      <p className="crumbs"><a href={localePath(l, '/')}>{u.backHome}</a>　/　<a href={localePath(l, '/future/')}>{u.nav.future}</a></p>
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

      {full && <p className="job-imagined">{job.kind === 'conversation' ? p.imaginedConversation : p.imagined}</p>}

      {full && t.situations && <><h2 className="h-small">{p.situations}</h2><ul className="jp-list">{t.situations.map((x, i) => <li key={i}>{x}</li>)}</ul></>}
      {full && t.scene && <><h2 className="h-small">{p.scene}</h2><p className="job-scene">{t.scene}</p></>}
      {t.day && <><h2 className="h-small">{p.day}</h2><p>{t.day}</p></>}
      {full && t.dialogue && <>
        <h2 className="h-small">{p.dialogue}</h2>
        <dl className="job-dialogue">{t.dialogue.map((d, i) => <div key={i}><dt>{d.who}</dt><dd>{d.line}</dd></div>)}</dl>
      </>}
      {full && t.worries && <><h2 className="h-small">{p.worries}</h2><ul className="jp-list">{t.worries.map((x, i) => <li key={i}>{x}</li>)}</ul></>}
      {t.why && <><h2 className="h-small">{p.why}</h2><p>{t.why}</p></>}

      {full && t.timeline && <>
        <h2 className="h-small">{p.timeline}</h2>
        <ol className="job-timeline">
          {STAGES.map(s => <li key={s}>
            <p className="jt-stage">{p.stages[s]}</p>
            <p>{t.timeline![s]}</p>
            {s === 'now' && signals.length > 0 && <p className="jt-signals">{p.signals}{l === 'en' ? ': ' : '：'}{signals.map((e, i) => <span key={e.id}>{i > 0 && sep}<a href={localePath(l, `/emerging/${e.id}/`)}>{l === 'en' ? e.en : e.zh}</a></span>)}</p>}
          </li>)}
        </ol>
      </>}

      {full && t.roots && <>
        <h2 className="h-small">{p.roots}</h2>
        <ul className="job-roots">{job.growsFrom.map(id => {
          const o = OCCUPATIONS.find(x => x.id === id)!
          return <li key={id}><a href={localePath(l, `/atlas/${id}/`)}>{occName(o, l)}</a><span>{t.roots![id]}</span></li>
        })}</ul>
      </>}
      {full && <JobEvolution l={l} slug={slug} />}
      {full && t.start && <><h2 className="h-small">{p.start}</h2><ul className="jp-list">{t.start.map((x, i) => <li key={i}>{x}</li>)}</ul></>}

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
