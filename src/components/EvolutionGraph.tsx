import { useCallback, useEffect, useRef, useState } from 'react'
import { EMERGING, JOBS, OCCUPATIONS, localePath, occName, type LocaleCode, type PathEvidence } from '../content'
import { pathTarget } from './CareerPaths'

// 演化圖譜：每個舊職業頁與未來職業頁都有一張。欄位由左到右是時間方向，線是「可能長成」。
// 虛線＝間接關係（同主題的未來職業、同源的其他新職業），頁面上會寫明，不暗示沒有資料支持的直接連結。
// 舊職業沒有收錄去向時只畫它自己，寫「還沒有資料」，不借同大類親戚的未來（藥師不會接到 AI 工程師）。
// 曲線要量 DOM 位置，只在瀏覽器畫；預渲染的 HTML 先有完整的欄位與連結，內容一樣讀得到。
export type GNode = { id: string; label: string; href?: string; kind: 'focus' | 'old' | 'emerging' | 'future' | 'kin' }
export type GCol = { title: string; nodes: GNode[] }
export type GEdge = { from: string; to: string; dashed?: boolean; evidence?: PathEvidence }

export function Graph({ cols, edges, note }: { cols: GCol[]; edges: GEdge[]; note?: string }) {
  const wrap = useRef<HTMLDivElement>(null)
  const [paths, setPaths] = useState<{ d: string; dashed?: boolean; evidence?: PathEvidence; key: string }[]>([])
  const [box, setBox] = useState({ w: 0, h: 0 })
  const measure = useCallback(() => {
    const el = wrap.current
    if (!el) return
    const r0 = el.getBoundingClientRect()
    const at = (id: string) => el.querySelector<HTMLElement>(`[data-g="${CSS.escape(id)}"]`)?.getBoundingClientRect()
    setBox({ w: r0.width, h: r0.height })
    setPaths(edges.flatMap(e => {
      const a = at(e.from), b = at(e.to)
      if (!a || !b) return []
      const x1 = a.right - r0.left + 4, y1 = a.top + a.height / 2 - r0.top, x2 = b.left - r0.left - 4, y2 = b.top + b.height / 2 - r0.top, m = (x1 + x2) / 2
      return [{ key: `${e.from}>${e.to}`, dashed: e.dashed, evidence: e.evidence, d: `M${x1},${y1} C${m},${y1} ${m},${y2} ${x2},${y2}` }]
    }))
  }, [edges])
  useEffect(() => {
    measure()
    const ro = new ResizeObserver(measure)
    if (wrap.current) ro.observe(wrap.current)
    document.fonts?.ready.then(measure)
    return () => ro.disconnect()
  }, [measure])
  return (
    <>
      <div className={`evo${edges.some(e => e.evidence) ? ' has-ev' : ''}`} ref={wrap} style={{ gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))` }}>
        <svg className="evo-lines" width={box.w} height={box.h} aria-hidden="true">
          {paths.map(p => <path key={p.key} d={p.d} className={p.evidence ? `ev-${p.evidence}` : p.dashed ? 'dashed' : ''} />)}
        </svg>
        {cols.map((c, i) => (
          <div className="evo-col" key={i}>
            <p className="evo-h">{c.title}</p>
            <ul>
              {c.nodes.map(n => (
                <li key={n.id}>
                  {n.href && n.kind !== 'focus'
                    ? <a data-g={n.id} className={`evo-node ${n.kind}`} href={n.href}>{n.label}</a>
                    : <span data-g={n.id} className={`evo-node ${n.kind}`}>{n.label}</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {note && <p className="evo-note">{note}</p>}
    </>
  )
}

const T = (l: LocaleCode) => ({
  title: l === 'en' ? 'Evolution map' : '演化圖譜',
  today: l === 'en' ? 'This job' : '這份工作',
  from: l === 'en' ? 'Grows out of' : '從這些職業長出來',
  emerging: l === 'en' ? 'Already emerging' : '竄起職業',
  future: l === 'en' ? 'Might grow into' : '可能長成',
  paths: l === 'en' ? 'Where you could go' : '可以往哪裡走',
  siblings: l === 'en' ? 'Siblings from the same roots' : '同源的其他未來職業',
  themeSiblings: l === 'en' ? 'Same theme' : '同主題的未來職業',
  noData: l === 'en' ? 'No data yet' : '還沒有資料',
  noDataNote: l === 'en' ? 'No path has been recorded for this job yet. If you know a new kind of work it is turning into, with a public source, ' : '這份工作還沒有收錄去向。如果你知道它正在變成什麼新工作，而且有公開的出處，',
  noDataLink: l === 'en' ? 'tell us how to add it' : '看怎麼一起寫',
  themeNote: l === 'en' ? 'No source occupations recorded. Dashed lines show other future jobs on the same theme.' : '這個職業還沒有標記來源職業，虛線連到同主題的其他未來職業。',
})

/** 舊職業頁的演化圖譜 */
export function OccupationEvolution({ l, id }: { l: LocaleCode; id: string }) {
  const t = T(l)
  const o = OCCUPATIONS.find(x => x.id === id)!
  const em = o.emergingInto.slice(0, 6).map(eid => EMERGING.find(e => e.id === eid)!).filter(Boolean)
  const fut = o.growsInto.slice(0, 8).map(s => JOBS.find(j => j.slug === s)!).filter(Boolean)
  const cols: GCol[] = [{ title: t.today, nodes: [{ id: `o:${o.id}`, label: occName(o, l), kind: 'focus' }] }]
  if (em.length) cols.push({ title: t.emerging, nodes: em.map(e => ({ id: `e:${e.id}`, label: l === 'en' ? e.en : e.zh, href: localePath(l, `/emerging/${e.id}/`), kind: 'emerging' })) })
  if (fut.length) cols.push({ title: t.future, nodes: fut.map(j => ({ id: `j:${j.slug}`, label: j.i18n[l].name, href: localePath(l, `/jobs/${j.slug}/`), kind: 'future' })) })
  const edges: GEdge[] = [...em.map(e => ({ from: `o:${o.id}`, to: `e:${e.id}` })), ...fut.map(j => ({ from: `o:${o.id}`, to: `j:${j.slug}` }))]
  // 有寫「可以往哪裡走」的職業：線型照證據類型畫，圖例與說明在下面的 CareerPaths
  const paths = o.paths ?? []
  if (paths.length) {
    cols.push({ title: t.paths, nodes: paths.map((p, i) => { const to = pathTarget(p, l); return { id: `p:${i}`, label: `${i + 1}　${to.name}`, href: `#path-${i + 1}`, kind: to.node } }) })
    paths.forEach((p, i) => edges.push({ from: `o:${o.id}`, to: `p:${i}`, evidence: p.evidence }))
  }
  return (
    <section className="evo-wrap" aria-label={t.title}>
      <h2 className="h-small">{t.title}</h2>
      {cols.length > 1
        ? <Graph cols={cols} edges={edges} />
        : <>
            <Graph cols={[...cols, { title: t.future, nodes: [{ id: 'none', label: t.noData, kind: 'kin' }] }]} edges={[{ from: `o:${o.id}`, to: 'none', dashed: true }]} />
            <p className="evo-note">{t.noDataNote}<a href={localePath(l, '/for/people/')}>{t.noDataLink}</a>{l === 'en' ? '.' : '。'}</p>
          </>}
    </section>
  )
}

/** 未來職業頁的演化圖譜 */
export function JobEvolution({ l, slug }: { l: LocaleCode; slug: string }) {
  const t = T(l)
  const job = JOBS.find(j => j.slug === slug)!
  const origins = OCCUPATIONS.filter(o => job.growsFrom.includes(o.id))
  const em = EMERGING.filter(e => (e.fromOccupations || []).some(id => job.growsFrom.includes(id))).slice(0, 5)
  const sibs = origins.length
    ? JOBS.filter(j => j.slug !== slug && j.growsFrom.some(g => job.growsFrom.includes(g))).slice(0, 6)
    : JOBS.filter(j => j.slug !== slug && j.theme && j.theme === job.theme).slice(0, 5)
  const cols: GCol[] = []
  if (origins.length) cols.push({ title: t.from, nodes: origins.map(o => ({ id: `o:${o.id}`, label: occName(o, l), href: localePath(l, `/atlas/${o.id}/`), kind: 'old' })) })
  if (em.length) cols.push({ title: t.emerging, nodes: em.map(e => ({ id: `e:${e.id}`, label: l === 'en' ? e.en : e.zh, href: localePath(l, `/emerging/${e.id}/`), kind: 'emerging' })) })
  cols.push({ title: t.today, nodes: [{ id: `j:${slug}`, label: job.i18n[l].name, kind: 'focus' }] })
  if (sibs.length) cols.push({ title: origins.length ? t.siblings : t.themeSiblings, nodes: sibs.map(j => ({ id: `s:${j.slug}`, label: j.i18n[l].name, href: localePath(l, `/jobs/${j.slug}/`), kind: 'kin' })) })
  const edges: GEdge[] = []
  for (const o of origins) {
    edges.push({ from: `o:${o.id}`, to: em.some(e => (e.fromOccupations || []).includes(o.id)) ? `e:${em.find(e => (e.fromOccupations || []).includes(o.id))!.id}` : `j:${slug}` })
    for (const s of sibs) if (s.growsFrom.includes(o.id) && !em.length) edges.push({ from: `o:${o.id}`, to: `s:${s.slug}`, dashed: true })
  }
  for (const e of em) edges.push({ from: `e:${e.id}`, to: `j:${slug}` })
  for (const s of sibs) edges.push({ from: `j:${slug}`, to: `s:${s.slug}`, dashed: true })
  return (
    <section className="evo-wrap" aria-label={t.title}>
      <h2 className="h-small">{t.title}</h2>
      <Graph cols={cols} edges={edges} note={origins.length ? undefined : t.themeNote} />
    </section>
  )
}


/** 正在出現的職業頁的演化圖譜：來源舊職業 → 這份工作 → 同源的未來職業 */
export function EmergingEvolution({ l, id }: { l: LocaleCode; id: string }) {
  const t = T(l)
  const e = EMERGING.find(x => x.id === id)!
  const origins = OCCUPATIONS.filter(o => (e.fromOccupations || []).includes(o.id))
  const fut = JOBS.filter(j => j.growsFrom.some(g => (e.fromOccupations || []).includes(g))).slice(0, 8)
  const peers = EMERGING.filter(x => x.id !== id && (x.fromOccupations || []).some(g => (e.fromOccupations || []).includes(g))).slice(0, 5)
  const cols: GCol[] = []
  if (origins.length) cols.push({ title: t.from, nodes: origins.map(o => ({ id: `o:${o.id}`, label: occName(o, l), href: localePath(l, `/atlas/${o.id}/`), kind: 'old' })) })
  cols.push({ title: t.today, nodes: [{ id: `e:${id}`, label: l === 'en' ? e.en : e.zh, kind: 'focus' }, ...peers.map(p => ({ id: `p:${p.id}`, label: l === 'en' ? p.en : p.zh, href: localePath(l, `/emerging/${p.id}/`), kind: 'kin' as const }))] })
  if (fut.length) cols.push({ title: t.future, nodes: fut.map(j => ({ id: `j:${j.slug}`, label: j.i18n[l].name, href: localePath(l, `/jobs/${j.slug}/`), kind: 'future' })) })
  const edges: GEdge[] = []
  for (const o of origins) {
    edges.push({ from: `o:${o.id}`, to: `e:${id}` })
    for (const p of peers) if ((p.fromOccupations || []).includes(o.id)) edges.push({ from: `o:${o.id}`, to: `p:${p.id}`, dashed: true })
  }
  for (const j of fut) edges.push({ from: `e:${id}`, to: `j:${j.slug}`, dashed: !j.growsFrom.some(g => (e.fromOccupations || []).includes(g)) })
  return (
    <section className="evo-wrap" aria-label={t.title}>
      <h2 className="h-small">{t.title}</h2>
      <Graph cols={cols} edges={edges} note={peers.length ? (l === 'en' ? 'Dashed boxes are other emerging roles that grow out of the same jobs.' : '虛線框是從同一批舊職業長出來的其他新職業。') : undefined} />
    </section>
  )
}
