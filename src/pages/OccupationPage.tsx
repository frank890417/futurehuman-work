import { EMERGING, JOBS, OCCUPATIONS, localePath, occName, pick, ui, type LocaleCode } from '../content'
import { ExposureBadge, PageHead, levelOf } from '../components/Bits'
import { Cites, References, numberSources } from '../components/References'

export function OccupationPage({ l, id }: { l: LocaleCode; id: string }) {
  const u = ui(l), p = u.pages.atlas
  const o = OCCUPATIONS.find(x => x.id === id)!
  const into = JOBS.filter(j => o.growsInto.includes(j.slug))
  const emerging = EMERGING.filter(e => o.emergingInto.includes(e.id))
  const num = (n: number) => n.toLocaleString(l === 'en' ? 'en-US' : 'zh-TW')
  // 參考資料：曝露程度出處、就業人數出處、其他佐證，依出現順序編號，同一網址只算一次
  const expo = o.exposure?.url ? [{ url: o.exposure.url, title: l === 'en' ? 'Generative AI and Jobs: A Refined Global Index of Occupational Exposure (ILO Working Paper 140)' : 'Generative AI and Jobs: A Refined Global Index of Occupational Exposure（國際勞工組織第 140 號工作論文）', publisher: 'International Labour Organization', year: 2025, locator: 'Annex Table A1' }] : []
  const emp = o.employment?.value != null ? [{ url: o.employment.url, title: 'Occupational Employment and Wage Statistics (OEWS), May 2025', publisher: 'U.S. Bureau of Labor Statistics', year: o.employment.year }] : []
  const { refs, nums } = numberSources([expo, emp, o.evidence.map(e => ({ ...e, publisher: e.publisher }))])
  return (
    <main className="job-page">
      <p className="crumbs"><a href={localePath(l, '/atlas/')}>{p.title}</a>　/　{u.isco[String(o.group) as keyof typeof u.isco]}</p>
      <PageHead title={occName(o, l)}>
        <p className="occ-sub">{l === 'en' ? o.zh : o.en}　·　ISCO-08 {o.isco08}</p>
      </PageHead>
      <dl className="job-meta">
        <dt>{u.exposure.label}</dt>
        <dd><ExposureBadge level={levelOf(o)} l={l} />{o.exposure?.detail ? `　${o.exposure.detail}` : ''}<Cites list={nums[0]} /></dd>
        {o.employment?.value != null && <><dt>{p.employment}</dt><dd>{num(o.employment.value)}（{o.employment.year}）<Cites list={nums[1]} /></dd></>}
      </dl>
      <h2 className="h-small">{p.changing}</h2>
      <p>{pick(o, 'changing', l)}<Cites list={nums[2]} /></p>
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
      <References l={l} refs={refs} />
      <p className="notice">{p.iloNotice}</p>
    </main>
  )
}
