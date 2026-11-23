// 分析報告的圖表。資料在 content/report/charts.json，每張圖都綁一筆 findings.json 的研究摘錄當出處。
// 全部用 HTML／SVG 畫，預渲染時就有完整內容，不靠 JavaScript 也看得到；顏色用主題變數。
import { useState } from 'react'
import { CHARTS, FINDINGS, REPORT, type Chart, type LocaleCode } from '../content'

const T = (o: Record<string, unknown>, l: LocaleCode) => String(o[l] ?? '')

function Frame({ c, l, children }: { c: Chart; l: LocaleCode; children: React.ReactNode }) {
  const f = FINDINGS.find(x => x.id === c.finding)!
  const sep = l === 'en' ? ', ' : '，'
  return (
    <figure className={`viz viz-${c.type}`} id={`chart-${c.id}`}>
      <figcaption className="viz-title">{c[l].title}</figcaption>
      {children}
      <p className="viz-note">
        {c[l].note && <>{c[l].note}　</>}
        <span className="viz-src">{l === 'en' ? 'Source: ' : '出處：'}<a href={f.source.url} target="_blank" rel="noopener noreferrer">{f.source.publisher}{sep}{f.source.year}</a>
          {[c.finding, ...(c.also ?? [])].map(id => REPORT[l]?.refs.find(r => r.ids.includes(id))?.n).filter((n, i, a) => n && a.indexOf(n) === i).map(n => <sup className="fn" key={n}><a className="fn-ref" href={`#fn-${n}`}>{n}</a></sup>)}</span>
      </p>
    </figure>
  )
}

function Dots({ c, l }: { c: Chart; l: LocaleCode }) {
  const [hi, setHi] = useState<number | null>(null)
  const segs = c.segments ?? []
  const cells = segs.flatMap((s, i) => Array.from({ length: s.value }, () => i))
  return (
    <Frame c={c} l={l}>
      <div className="dots" role="img" aria-label={segs.map(s => `${T(s, l)} ${s.value}`).join('、')}>
        {cells.map((seg, k) => <i key={k} className={`dot lv-${segs[seg].tone}${hi !== null && hi !== seg ? ' faint' : ''}`} />)}
      </div>
      <ul className="viz-legend">
        {segs.map((s, i) => (
          <li key={i} onMouseEnter={() => setHi(i)} onMouseLeave={() => setHi(null)} onFocus={() => setHi(i)} onBlur={() => setHi(null)} tabIndex={0}>
            <i className={`sw lv-${s.tone}`} /><strong>{s.value}</strong>{T(s, l)}
          </li>
        ))}
      </ul>
    </Frame>
  )
}

function Bars({ c, l }: { c: Chart; l: LocaleCode }) {
  const rows = c.rows ?? []
  const neg = rows.some(r => r.value < 0)
  const max = Math.max(...rows.map(r => Math.abs(r.value)))
  const fmt = (v: number) => `${v > 0 && neg ? '+' : ''}${v}${c.unit ?? ''}`
  return (
    <Frame c={c} l={l}>
      <div className={`hbars${neg ? ' diverging' : ''}`}>
        {rows.map((r, i) => (
          <div className="hbar" key={i}>
            <span className="hbar-label">{T(r, l)}</span>
            <span className="hbar-track">
              <i className={`hbar-fill lv-${r.tone}${r.value < 0 ? ' neg' : ''}`} style={{ width: `${(Math.abs(r.value) / max) * (neg ? 50 : 100)}%` }} />
              {!neg && <b>{fmt(r.value)}</b>}
            </span>
            {neg && <b className="hbar-val">{fmt(r.value)}</b>}
          </div>
        ))}
      </div>
    </Frame>
  )
}

function Pairs({ c, l }: { c: Chart; l: LocaleCode }) {
  const series = c.series ?? [], groups = c.groups ?? []
  const max = Math.max(...groups.flatMap(g => series.map(s => Number(g[s.key]))))
  return (
    <Frame c={c} l={l}>
      <ul className="viz-legend">{series.map(s => <li key={s.key}><i className={`sw lv-${s.tone}`} />{T(s, l)}</li>)}</ul>
      <div className="pairs">
        {groups.map((g, i) => (
          <div className="pair" key={i}>
            <span className="hbar-label">{T(g, l)}</span>
            <span className="pair-bars">
              {series.map(s => {
                const v = Number(g[s.key])
                return <span className="hbar-track" key={s.key}><i className={`hbar-fill lv-${s.tone}`} style={{ width: `${(v / max) * 100}%` }} /><b>{v}{c.unit ?? ''}</b></span>
              })}
            </span>
          </div>
        ))}
      </div>
    </Frame>
  )
}

function Timeline({ c, l }: { c: Chart; l: LocaleCode }) {
  const pts = c.points ?? [], series = c.series ?? []
  const W = 560, H = 220, pad = { l: 44, r: 92, t: 20, b: 34 }
  const month = (d: string) => { const [y, m] = d.split('-').map(Number); return y * 12 + m }
  const m0 = month(pts[0].date), m1 = month(pts[pts.length - 1].date)
  const x = (d: string) => pad.l + ((month(d) - m0) / Math.max(1, m1 - m0)) * (W - pad.l - pad.r)
  const y = (v: number) => pad.t + (1 - (v - 30) / 30) * (H - pad.t - pad.b) // 30%–60% 的範圍
  return (
    <Frame c={c} l={l}>
      <svg className="tl" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={c[l].title}>
        {[30, 40, 50, 60].map(v => <g key={v}><line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} className="grid" /><text x={pad.l - 8} y={y(v) + 4} textAnchor="end">{v}%</text></g>)}
        {c.marker && <g><line x1={x(c.marker.date)} x2={x(c.marker.date)} y1={pad.t} y2={H - pad.b} className="mark" /><text x={x(c.marker.date)} y={pad.t - 6} textAnchor="middle" className="mark-t">{T(c.marker, l)}</text></g>}
        {series.map(s => (
          <g key={s.key} className={`tl-s lv-${s.tone}`}>
            <polyline points={pts.map(p => `${x(p.date)},${y(Number(p[s.key]))}`).join(' ')} />
            {pts.map(p => <g key={p.date}><circle cx={x(p.date)} cy={y(Number(p[s.key]))} r="5" /><text x={x(p.date)} y={y(Number(p[s.key])) - 10} textAnchor="middle">{Number(p[s.key])}%</text></g>)}
            <text x={W - pad.r + 10} y={y(Number(pts[pts.length - 1][s.key])) + 4} className="tl-label">{T(s, l)}</text>
          </g>
        ))}
        {pts.map(p => <text key={p.date} x={x(p.date)} y={H - 10} textAnchor="middle" className="axis">{p.date.replace('-', '.')}</text>)}
      </svg>
    </Frame>
  )
}

function Tiles({ c, l }: { c: Chart; l: LocaleCode }) {
  return (
    <Frame c={c} l={l}>
      <div className="tiles">{(c.tiles ?? []).map((t, i) => <div className="tile" key={i}><strong>{t.value}</strong><span>{T(t, l)}</span></div>)}</div>
    </Frame>
  )
}

export function ChartById({ id, l }: { id: string; l: LocaleCode }) {
  const c = CHARTS.find(x => x.id === id)
  if (!c) return null
  switch (c.type) {
    case 'dots': return <Dots c={c} l={l} />
    case 'bars': return <Bars c={c} l={l} />
    case 'pairs': return <Pairs c={c} l={l} />
    case 'timeline': return <Timeline c={c} l={l} />
    case 'tiles': return <Tiles c={c} l={l} />
  }
}
