import { EMERGING, JOBS, OCCUPATIONS, localePath, occName, pick, ui, type LocaleCode } from '../content'
import { ExposureBadge, PageHead, Sources, levelOf } from '../components/Bits'

export function OccupationPage({ l, id }: { l: LocaleCode; id: string }) {
  const u = ui(l), p = u.pages.atlas
  const o = OCCUPATIONS.find(x => x.id === id)!
  const into = JOBS.filter(j => o.growsInto.includes(j.slug))
  const emerging = EMERGING.filter(e => o.emergingInto.includes(e.id))
  const num = (n: number) => n.toLocaleString(l === 'en' ? 'en-US' : 'zh-TW')
  return (
    <main className="job-page">
      <p className="crumbs"><a href={localePath(l, '/atlas/')}>{p.title}</a>　/　{u.isco[String(o.group) as keyof typeof u.isco]}</p>
      <PageHead title={occName(o, l)}>
        <p className="occ-sub">{l === 'en' ? o.zh : o.en}　·　ISCO-08 {o.isco08}</p>
      </PageHead>
      <dl className="job-meta">
        <dt>{u.exposure.label}</dt>
        <dd><ExposureBadge level={levelOf(o)} l={l} />{o.exposure?.detail ? `　${o.exposure.detail}` : ''}{o.exposure?.url && <>　<a href={o.exposure.url} target="_blank" rel="noopener noreferrer">{o.exposure.source}</a></>}</dd>
        {o.employment?.value != null && <><dt>{p.employment}</dt><dd><a href={o.employment.url} target="_blank" rel="noopener noreferrer">{num(o.employment.value)}</a>（{o.employment.year}）</dd></>}
      </dl>
      <h2 className="h-small">{p.changing}</h2>
      <p>{pick(o, 'changing', l)}</p>
      <h2 className="h-small">{p.staying}</h2>
      <p>{pick(o, 'staying', l)}</p>
      {(into.length > 0 || emerging.length > 0) && (
        <>
          <h2 className="h-small">{p.growsInto}</h2>
          <ul className="chips">
            {emerging.map(e => <li key={e.id}><a href={localePath(l, `/emerging/#${e.id}`)}>{l === 'en' ? e.en : e.zh}</a><span className="chip-kind">{u.pages.emerging.title}</span></li>)}
            {into.map(j => <li key={j.slug}><a href={localePath(l, `/jobs/${j.slug}/`)}>{j.i18n[l].name}</a><span className="chip-kind">{u.nav.future}</span></li>)}
          </ul>
        </>
      )}
      <Sources items={o.evidence} title={p.sources} l={l} />
    </main>
  )
}
