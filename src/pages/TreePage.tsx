import { useMemo, useState } from 'react'
import { EMERGING, JOBS, OCCUPATIONS, localePath, occName, ui, type LocaleCode } from '../content'
import { PageHead, levelOf } from '../components/Bits'
import { track } from '../analytics'

// 職業全圖譜：左半圈是過去的一百種職業（依九個大類排），右半圈是已經在出現的新職業與未來職業，
// 血緣是穿過中心的曲線（hierarchical edge bundling）。位置全用數學算，預渲染就畫好；滑過任何名字，
// 它的祖先與後代亮起來，其他變暗。

const R = 400 // 節點所在的圓半徑
type Node = { id: string; label: string; href: string; side: 'old' | 'new'; kind: string; group?: number; angle: number; x: number; y: number }
type Edge = { from: string; to: string; kind: 'emerging' | 'future' }

const rad = (deg: number) => (deg * Math.PI) / 180
// 角度：從 12 點鐘順時針
const pos = (deg: number, r = R) => ({ x: r * Math.sin(rad(deg)), y: -r * Math.cos(rad(deg)) })

function layout(l: LocaleCode) {
  // 左半圈（190°→350°，由下往上）：舊職業依大類，大類之間留空隙
  const groups = [...new Set(OCCUPATIONS.map(o => o.group))].sort((a, b) => a - b)
  const GAP = 2.5
  const oldUnits = OCCUPATIONS.length + (groups.length - 1) * GAP
  const oldStep = 160 / oldUnits
  const nodes: Node[] = []
  let u = 0
  for (const g of groups) {
    for (const o of OCCUPATIONS.filter(x => x.group === g)) {
      const a = 190 + (u + 0.5) * oldStep
      nodes.push({ id: `o:${o.id}`, label: occName(o, l), href: localePath(l, `/atlas/${o.id}/`), side: 'old', kind: levelOf(o), group: g, angle: a, ...pos(a) })
      u++
    }
    u += GAP
  }
  const oldY = (id: string) => nodes.find(n => n.id === `o:${id}`)?.y ?? 0
  const avgY = (ids: string[]) => (ids.length ? ids.reduce((s, i) => s + oldY(i), 0) / ids.length : 0)
  // 右半圈（10°→170°，由上往下）：先「正在出現」再「未來」，各自依父母的高度排，線才不會亂交叉
  const em = EMERGING.map(e => ({ id: `e:${e.id}`, label: l === 'en' ? e.en : e.zh, href: localePath(l, `/emerging/${e.id}/`), kind: 'emerging', parents: e.fromOccupations || [] }))
  const fu = JOBS.map(j => ({ id: `j:${j.slug}`, label: j.i18n[l].name, href: localePath(l, `/jobs/${j.slug}/`), kind: j.kind === 'conversation' ? 'conversation' : 'future', parents: j.growsFrom }))
  const blocks = [em, fu].map(b => b.sort((a, c) => avgY(a.parents) - avgY(c.parents)))
  const newUnits = em.length + fu.length + GAP * 2
  const newStep = 160 / newUnits
  u = 0
  const edges: Edge[] = []
  blocks.forEach((b, bi) => {
    for (const n of b) {
      const a = 10 + (u + 0.5) * newStep
      nodes.push({ id: n.id, label: n.label, href: n.href, side: 'new', kind: n.kind, angle: a, ...pos(a) })
      for (const p of n.parents) edges.push({ from: `o:${p}`, to: n.id, kind: bi === 0 ? 'emerging' : 'future' })
      u++
    }
    u += GAP * 2
  })
  return { nodes, edges, groups }
}

export function TreePage({ l }: { l: LocaleCode }) {
  const u = ui(l)
  const { nodes, edges, groups } = useMemo(() => layout(l), [l])
  const byId = useMemo(() => new Map(nodes.map(n => [n.id, n])), [nodes])
  const [hot, setHot] = useState<string | null>(null)
  const [pinned, setPinned] = useState<string | null>(null)
  const [showCircle, setShowCircle] = useState(false) // 只影響手機寬度：預設看清單，按了才展開圓形圖
  const focus = pinned ?? hot

  // 亮起來的範圍：選舊職業＝它和它的後代；選新職業＝它和它的父母；選大類＝整個大類與後代
  const lit = useMemo(() => {
    if (!focus) return null
    const set = new Set<string>()
    if (focus.startsWith('g:')) {
      const g = Number(focus.slice(2))
      for (const n of nodes) if (n.group === g) set.add(n.id)
    } else set.add(focus)
    const seeds = [...set]
    for (const e of edges) {
      if (seeds.includes(e.from)) set.add(e.to)
      if (seeds.includes(e.to)) set.add(e.from)
    }
    return set
  }, [focus, nodes, edges])
  const on = (id: string) => !lit || lit.has(id)
  const edgeOn = (e: Edge) => !!lit && lit.has(e.from) && lit.has(e.to) && (focus!.startsWith('g:') ? lit.has(e.from) : e.from === focus || e.to === focus || (focus!.startsWith('o:') ? e.from === focus : e.to === focus))
  const pick = (id: string | null) => { setPinned(p => (p === id ? null : id)); if (id) track('tree_select', { widget: 'tree', job: id }) }

  const t = {
    title: l === 'en' ? 'The family tree of work' : '職業全圖譜',
    lede: l === 'en'
      ? 'On the left, the hundred most common jobs of the past, in their nine occupational groups. On the right, the roles already emerging and the future jobs they might grow into. Each curve is a line of descent. Hover over any name to light up its ancestors and descendants. Click to hold it, click again to let go. The same tree is written out as a list below.'
      : '左半圈是過去最常見的一百種職業，依九個職業大類排列。右半圈是已經在出現的新職業，和它們可能長成的未來工作。每一條曲線都是一條血緣。滑過任何一個名字，它的祖先和後代會亮起來，點一下固定，再點一下放開。同一棵樹在下面也寫成了清單。',
    past: l === 'en' ? 'The past · 100 jobs' : '過去・一百種職業',
    future: l === 'en' ? 'Emerging and future' : '竄起・未來',
    emerging: l === 'en' ? 'Already emerging' : '竄起職業',
    fut: l === 'en' ? 'Future jobs' : '未來職業',
    conv: l === 'en' ? 'From the conversation' : '來自對談',
    list: l === 'en' ? 'The tree as a list' : '清單版',
    listNote: l === 'en' ? 'Each past job, then what it grows into: emerging roles in green, future jobs in orange. Jobs with nothing listed have no recorded path yet.' : '每一個過去的職業，後面接著它長出來的工作：青綠是已經在出現的新職業，橘色是未來職業。後面是空的，表示還沒有收錄去向。',
    show: l === 'en' ? 'Show the circle' : '看圓形圖',
    hide: l === 'en' ? 'Hide the circle' : '收起圓形圖',
    none: l === 'en' ? 'no path recorded yet' : '還沒有收錄去向',
    count: l === 'en' ? `${OCCUPATIONS.length} jobs · ${EMERGING.length} emerging · ${JOBS.length} future · ${edges.length} lines of descent` : `${OCCUPATIONS.length} 種職業・${EMERGING.length} 個新職業・${JOBS.length} 個未來職業・${edges.length} 條血緣`,
  }
  const fs = l === 'en' ? 9.5 : 10.5

  return (
    <main className={`wide tree-page${showCircle ? ' show-circle' : ''}`}>
      <PageHead eyebrow="futurehuman.work" title={t.title} lede={t.lede}><p className="byline">{t.count}</p></PageHead>
      <div className="tree-legend">
        <span><i className="tl-dot old" />{t.past}</span>
        <span><i className="tl-dot emerging" />{t.emerging}</span>
        <span><i className="tl-dot future" />{t.fut}</span>
        <span><i className="tl-dot conversation" />{t.conv}</span>
        <span className="tl-groups">
          {groups.map(g => (
            <button key={g} type="button" aria-pressed={pinned === `g:${g}`} onMouseEnter={() => setHot(`g:${g}`)} onMouseLeave={() => setHot(null)} onClick={() => pick(`g:${g}`)}>
              <b>{g}</b>{u.isco[String(g) as keyof typeof u.isco]}
            </button>
          ))}
        </span>
      </div>
      <button type="button" className="tree-toggle" aria-expanded={showCircle} onClick={() => setShowCircle(v => !v)}>{showCircle ? t.hide : t.show}</button>
      {/* 圓形圖只給看得到的人用滑鼠探索；螢幕閱讀器與鍵盤走下面的清單版（同一份資料） */}
      <div className="tree-scroll" aria-hidden="true">
        <svg className={`tree${lit ? ' has-focus' : ''}`} viewBox="-720 -560 1440 1120">
          <defs>
            <radialGradient id="tree-glow"><stop offset="0" stopColor="var(--accent)" stopOpacity="0.12" /><stop offset="1" stopColor="var(--accent)" stopOpacity="0" /></radialGradient>
          </defs>
          <circle r={R - 40} fill="url(#tree-glow)" />
          <circle r={R} className="tree-ring" />
          <text className="tree-side" x={-R - 10} y={-R + 10} textAnchor="end">{t.past}</text>
          <text className="tree-side" x={R + 10} y={-R + 10}>{t.future}</text>
          {/* 大類的弧與編號 */}
          {groups.map(g => {
            const ns = nodes.filter(n => n.group === g)
            const a0 = ns[0].angle - 0.6, a1 = ns[ns.length - 1].angle + 0.6
            const p0 = pos(a0, R - 14), p1 = pos(a1, R - 14), mid = pos((a0 + a1) / 2, R - 34)
            return (
              <g key={g} className={`tree-group${focus === `g:${g}` ? ' hot' : ''}`}>
                <path d={`M${p0.x},${p0.y} A${R - 14},${R - 14} 0 0 1 ${p1.x},${p1.y}`} />
                <text x={mid.x} y={mid.y + 4} textAnchor="middle">{g}</text>
              </g>
            )
          })}
          {/* 血緣曲線 */}
          <g className="tree-edges">
            {edges.map((e, i) => {
              const a = byId.get(e.from), b = byId.get(e.to)
              if (!a || !b) return null
              const k = 0.25
              return <path key={i} className={`${e.kind}${lit ? (edgeOn(e) ? ' on' : ' off') : ''}`} d={`M${a.x},${a.y} C${a.x * k},${a.y * k} ${b.x * k},${b.y * k} ${b.x},${b.y}`} />
            })}
          </g>
          {/* 節點與名字 */}
          {nodes.map(n => {
            const left = n.side === 'old'
            const rot = left ? n.angle + 90 : n.angle - 90
            const tp = pos(n.angle, R + 10)
            return (
              <a key={n.id} href={n.href} tabIndex={-1} className={`tree-node ${n.side} k-${n.kind}${on(n.id) ? '' : ' off'}${focus === n.id ? ' focus' : ''}`}
                onMouseEnter={() => setHot(n.id)} onMouseLeave={() => setHot(null)}
                onClick={ev => { if (pinned !== n.id) { ev.preventDefault(); pick(n.id) } }}>
                <circle cx={n.x} cy={n.y} r={n.side === 'old' ? 3.2 : 3.8} />
                <text transform={`translate(${tp.x},${tp.y}) rotate(${rot})`} textAnchor={left ? 'end' : 'start'} dy="0.35em" fontSize={fs}>{n.label}</text>
              </a>
            )
          })}
        </svg>
      </div>
      <section className="tree-list" aria-labelledby="tree-list-h">
        <h2 className="h-small" id="tree-list-h">{t.list}</h2>
        <p className="evo-note">{t.listNote}</p>
        <div className="tree-list-grid">
          {groups.map(g => (
            <div className="tlist-group" key={g}>
              <h3><b>{g}</b>{u.isco[String(g) as keyof typeof u.isco]}</h3>
              <ul>
                {nodes.filter(n => n.group === g).map(o => {
                  const kids = edges.filter(e => e.from === o.id).map(e => byId.get(e.to)).filter((k): k is Node => !!k)
                  return (
                    <li key={o.id}>
                      <a href={o.href} className={`tlist-old k-${o.kind}`}>{o.label}</a>
                      {kids.length
                        ? <span className="tlist-kids">{kids.map(k => <a key={k.id} href={k.href} className={`tlist-kid k-${k.kind}`}>{k.label}</a>)}</span>
                        : <span className="tlist-none">{t.none}</span>}
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>
      <p className="evo-note">{l === 'en' ? 'Lines come from this site\'s data: which old jobs people move from into each emerging role (with sources on its page), and which old jobs each future job might grow out of (speculative, drafted with AI). Old jobs are coloured by generative-AI exposure (ILO 2025). Click a name once to hold it, twice to open its page.' : '線來自這個網站的資料：每個新職業多半從哪些舊職業轉過來（出處在各自的頁面），以及每個未來職業可能從哪些舊職業長出來（推想，由 AI 協助起草）。舊職業的顏色是生成式 AI 曝露程度（國際勞工組織 2025）。名字點一下固定，再點一下進到那一頁。'}</p>
    </main>
  )
}
