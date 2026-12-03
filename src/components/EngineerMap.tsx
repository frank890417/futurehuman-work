import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { JOBS, MAP, localePath, ui, type LocaleCode } from '../content'
import { JobIllustration } from './Illustration'
import { track } from '../analytics'

type Sel = { side: 'today' | 'future'; id: string } | null
type Curve = { a: string; b: string; d: string }

// 工程師的未來圖譜（實驗）：左今天、右未來、中間曲線。點任一邊亮出它的來路或去路。
// 曲線要量 DOM 位置，所以只在瀏覽器畫；預渲染的 HTML 先有兩欄清單，內容一樣看得到。
export function EngineerMap({ l }: { l: LocaleCode }) {
  const u = ui(l).map
  const [sel, setSel] = useState<Sel>(null)
  const [curves, setCurves] = useState<Curve[]>([])
  const [box, setBox] = useState({ w: 0, h: 0 })
  const wrap = useRef<HTMLDivElement>(null)

  const lit = useMemo(() => {
    if (!sel) return null
    const pairs = MAP.links.filter(([a, b]) => (sel.side === 'today' ? a : b) === sel.id)
    return { today: new Set(pairs.map(p => p[0])), future: new Set(pairs.map(p => p[1])), pairs: new Set(pairs.map(p => p.join('>'))) }
  }, [sel])

  const measure = useCallback(() => {
    const el = wrap.current
    if (!el) return
    const r0 = el.getBoundingClientRect()
    const pos = (side: string, id: string) => el.querySelector<HTMLElement>(`[data-node="${side}:${id}"]`)?.getBoundingClientRect()
    setBox({ w: r0.width, h: r0.height })
    setCurves(MAP.links.flatMap(([a, b]) => {
      const p = pos('today', a), q = pos('future', b)
      if (!p || !q) return []
      const x1 = p.right - r0.left + 6, y1 = p.top + p.height / 2 - r0.top
      const x2 = q.left - r0.left - 6, y2 = q.top + q.height / 2 - r0.top
      const mx = (x1 + x2) / 2
      return [{ a, b, d: `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}` }]
    }))
  }, [])

  useEffect(() => {
    measure()
    const ro = new ResizeObserver(measure)
    if (wrap.current) ro.observe(wrap.current)
    document.fonts?.ready.then(measure)
    return () => ro.disconnect()
  }, [measure])

  const pick = (side: 'today' | 'future', id: string) => {
    const same = sel?.side === side && sel.id === id
    setSel(same ? null : { side, id })
    if (!same) track('map_select', { widget: 'engineer_map', job: `${side}:${id}` })
  }

  const today = MAP.today, future = MAP.future
  const selToday = sel?.side === 'today' ? today.find(t => t.id === sel.id) : null
  const selFuture = sel?.side === 'future' ? future.find(f => f.id === sel.id) : null
  const leadsTo = selToday ? MAP.links.filter(([a]) => a === selToday.id).map(([, b]) => future.find(f => f.id === b)!) : []
  const cls = (side: 'today' | 'future', id: string) =>
    ['node', lit && (lit[side].has(id) ? 'on' : 'dim'), sel?.side === side && sel.id === id && 'picked'].filter(Boolean).join(' ')

  return (
    <section className="map" id="engineer-map" aria-labelledby="map-title">
      <p className="eyebrow">{u.eyebrow}</p>
      <h2 id="map-title">{u.title}</h2>
      <p className="section-lede">{u.lede}</p>

      <div className="map-path">
        <label htmlFor="map-path-select">{u.pathPrompt}</label>
        <select id="map-path-select" value={selToday?.id ?? ''} onChange={e => e.target.value ? pick('today', e.target.value) : setSel(null)}>
          <option value="">{u.pathPlaceholder}</option>
          {today.map(t => <option key={t.id} value={t.id}>{t[l]}</option>)}
        </select>
        {sel && <button type="button" className="map-reset" onClick={() => setSel(null)}>{u.reset}</button>}
      </div>

      <div className="map-board" ref={wrap}>
        <svg className="map-lines" width={box.w} height={box.h} aria-hidden="true">
          {curves.map(c => {
            const on = lit?.pairs.has(`${c.a}>${c.b}`)
            return <path key={`${c.a}>${c.b}`} d={c.d} className={lit ? (on ? 'on' : 'dim') : ''} />
          })}
        </svg>
        <div className="map-col">
          <h3>{u.today}</h3>
          <ul>
            {today.map(t => (
              <li key={t.id}>
                <button type="button" data-node={`today:${t.id}`} className={cls('today', t.id)}
                  aria-pressed={sel?.side === 'today' && sel.id === t.id} onClick={() => pick('today', t.id)}>{t[l]}</button>
              </li>
            ))}
          </ul>
        </div>
        <div className="map-col future">
          <h3>{u.future}</h3>
          <ul>
            {future.map(f => (
              <li key={f.id}>
                <button type="button" data-node={`future:${f.id}`} className={cls('future', f.id)}
                  aria-pressed={sel?.side === 'future' && sel.id === f.id} onClick={() => pick('future', f.id)}>
                  {f[l].name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="map-detail" aria-live="polite">
        {selToday && (
          <>
            <h3>{u.pathTitle}：{selToday[l]}</h3>
            <p className="who">{u.pathLeadsTo}</p>
            <ul>
              {leadsTo.map(f => (
                <li key={f.id}>
                  <strong>{f.jobSlug ? <a href={localePath(l, `/jobs/${f.jobSlug}/`)}>{f[l].name}</a> : f[l].name}</strong>
                  <span>{f[l].note}</span>
                  <span className="practice">{u.practice}：{f[l].practice}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        {selFuture && (
          <>
            {(() => { const job = selFuture.jobSlug ? JOBS.find(j => j.slug === selFuture.jobSlug) : undefined; return job ? <JobIllustration job={job} l={l} className="il-detail" /> : null })()}
            <h3>{selFuture.jobSlug ? <a href={localePath(l, `/jobs/${selFuture.jobSlug}/`)}>{selFuture[l].name}</a> : selFuture[l].name}</h3>
            <p>{selFuture[l].note}</p>
            <p className="practice">{u.practice}：{selFuture[l].practice}</p>
          </>
        )}
      </div>
    </section>
  )
}
