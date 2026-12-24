import { OCCUPATIONS, localePath, occName, pick, ui, type LocaleCode } from '../content'
import { ExposureBadge, PageHead, levelOf } from '../components/Bits'
import { Cites, References, numberSources } from '../components/References'
import { OccupationEvolution } from '../components/EvolutionGraph'
import { CareerPaths } from '../components/CareerPaths'
import { Hiring } from '../components/Hiring'

export function OccupationPage({ l, id }: { l: LocaleCode; id: string }) {
  const u = ui(l), p = u.pages.atlas
  const o = OCCUPATIONS.find(x => x.id === id)!
  const num = (n: number) => n.toLocaleString(l === 'en' ? 'en-US' : 'zh-TW')
  // 參考資料：曝露程度出處、就業人數出處、其他佐證，依出現順序編號，同一網址只算一次
  const expo = o.exposure?.url ? [{ url: o.exposure.url, title: l === 'en' ? 'Generative AI and Jobs: A Refined Global Index of Occupational Exposure (ILO Working Paper 140)' : 'Generative AI and Jobs: A Refined Global Index of Occupational Exposure（國際勞工組織第 140 號工作論文）', publisher: 'International Labour Organization', year: 2025, locator: 'Annex Table A1' }] : []
  const emp = o.employment?.value != null ? [{ url: o.employment.url, title: 'Occupational Employment and Wage Statistics (OEWS), May 2025', publisher: 'U.S. Bureau of Labor Statistics', year: o.employment.year }] : []
  const paths = o.paths ?? []
  const { refs, nums } = numberSources([expo, emp, o.evidence, ...paths.map(x => x.sources)])
  const pathEmerging = paths.filter(x => x.to.kind === 'emerging').map(x => x.to.id)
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
      <OccupationEvolution l={l} id={id} />
      <CareerPaths l={l} paths={paths} cites={nums.slice(3)} />
      {pathEmerging.length > 0 && <Hiring l={l} emergingIds={pathEmerging} max={4} title={l === 'en' ? 'Openings along these paths' : '這幾條路上，現在開著的職缺'} />}
      <Hiring l={l} emergingIds={o.emergingInto} max={4} title={l === 'en' ? 'New roles from this job, hiring now' : '從這份工作長出來的新職位，現在正在徵人'} />
      <References l={l} refs={refs} />
      <p className="notice">{p.iloNotice}</p>
      {paths.length > 0 && <p className="notice">{p.onetNotice}</p>}
    </main>
  )
}
