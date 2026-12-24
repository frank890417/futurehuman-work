import { EMERGING, JOBS, OCCUPATIONS, PATH_EVIDENCE, localePath, occName, pick, ui, type CareerPath, type LocaleCode, type PathEvidence } from '../content'
import { ExposureBadge, levelOf } from './Bits'
import { Cites } from './References'

// 「可以往哪裡走」：舊職業頁的轉職路線，資料在 content/atlas/occupations.json 的 paths。
// 三種證據同時用文字、線型和顏色區分；類型的字寫在 HTML 裡，螢幕閱讀器和 Markdown 版都讀得到。

/** 目的地的名字、網址，和它在演化圖譜上的節點樣式 */
export function pathTarget(p: CareerPath, l: LocaleCode) {
  const { kind, id } = p.to
  if (kind === 'emerging') { const e = EMERGING.find(x => x.id === id)!; return { name: l === 'en' ? e.en : e.zh, href: localePath(l, `/emerging/${id}/`), node: 'emerging' as const } }
  if (kind === 'job') return { name: JOBS.find(j => j.slug === id)!.i18n[l].name, href: localePath(l, `/jobs/${id}/`), node: 'future' as const }
  return { name: occName(OCCUPATIONS.find(o => o.id === id)!, l), href: localePath(l, `/atlas/${id}/`), node: 'old' as const }
}

function Mark({ evidence, l }: { evidence: PathEvidence; l: LocaleCode }) {
  return (
    <span className={`path-ev ev-${evidence}`}>
      <svg width="34" height="8" aria-hidden="true"><path d="M2,4 H32" className={`ev-${evidence}`} /></svg>
      {ui(l).paths.evidence[evidence].name}
    </span>
  )
}

export function CareerPaths({ l, paths, cites }: { l: LocaleCode; paths: CareerPath[]; cites: { n: number; k: number }[][] }) {
  if (!paths.length) return null
  const t = ui(l).paths
  return (
    <section className="paths" aria-labelledby="paths-h">
      <h2 className="h-small" id="paths-h">{t.title}</h2>
      <p>{t.lede}</p>
      <dl className="path-legend">
        {PATH_EVIDENCE.map(e => <div key={e}><dt><Mark evidence={e} l={l} /></dt><dd>{t.evidence[e].note}</dd></div>)}
      </dl>
      <ol className="path-list">
        {paths.map((p, i) => {
          const to = pathTarget(p, l)
          const occ = p.to.kind === 'occupation' ? OCCUPATIONS.find(o => o.id === p.to.id) : undefined
          return (
            <li key={i} id={`path-${i + 1}`} className={`path-card ev-${p.evidence}`}>
              <Mark evidence={p.evidence} l={l} />
              <h3><span className="path-n">{i + 1}</span> <a href={to.href}>{to.name}</a></h3>
              <p className="path-kind">{t.kind[p.to.kind]}{occ && <>　·　{ui(l).exposure.label} <ExposureBadge level={levelOf(occ)} l={l} /></>}</p>
              <dl>
                <dt>{t.carry}</dt><dd>{pick(p, 'carry', l)}</dd>
                <dt>{t.gap}</dt><dd>{pick(p, 'gap', l)}</dd>
                <dt>{t.basis}</dt><dd>{pick(p, 'basis', l)}<Cites list={cites[i]} /></dd>
              </dl>
              <p className="path-checked">{t.checked} <time dateTime={p.checked}>{p.checked}</time></p>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
