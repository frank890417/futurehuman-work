import { useEffect } from 'react'
import { FINDINGS, REPORT, pick, ui, type LocaleCode } from '../content'
import { ExposureByGroup, PageHead } from '../components/Bits'
import { ChartById } from '../components/Charts'
import { JobLookup } from '../components/JobLookup'
import { References } from '../components/References'

function Findings({ l, topic }: { l: LocaleCode; topic?: string }) {
  const p = ui(l).pages.report
  const topics = topic ? topic.split(',') : null
  const rows = FINDINGS.filter(f => !topics || topics.includes(f.topic))
  const sep = l === 'en' ? ', ' : '，'
  return (
    <details className="findings-box">
      <summary>{l === 'en' ? `${rows.length} findings and sources for this section` : `這一節的 ${rows.length} 筆研究摘錄與出處`}</summary>
    <ol className="findings">
      {rows.map(f => (
        <li key={f.id} id={`f-${f.id}`}>
          <p className="f-claim">{pick(f, 'claim', l)}{(() => { const n = REPORT[l]?.refs.find(r => r.ids.includes(f.id))?.n; return n ? <sup className="fn"><a className="fn-ref" href={`#fn-${n}`}>{n}</a></sup> : null })()}</p>
          <p className="f-meta"><span>{p.source}：</span><a href={f.source.url} target="_blank" rel="noopener noreferrer">{f.source.title}</a>{sep}{f.source.publisher}{sep}{f.source.year}{f.source.locator ? `${sep}${f.source.locator}` : ''}</p>
          {pick(f, 'caveat', l) && <p className="f-meta"><span>{p.caveat}：</span>{pick(f, 'caveat', l)}</p>}
        </li>
      ))}
    </ol>
    </details>
  )
}

export function ReportPage({ l }: { l: LocaleCode }) {
  const u = ui(l), p = u.pages.report, r = REPORT[l]!
  // 從搜尋或別的頁連到某一筆研究摘錄（#f-<id>）：它收在可展開的區塊裡，先打開再捲過去
  useEffect(() => {
    const reveal = () => {
      const el = window.location.hash.length > 1 ? document.getElementById(decodeURIComponent(window.location.hash.slice(1))) : null
      const box = el?.closest('details')
      if (el && box && !box.open) { box.open = true; el.scrollIntoView() }
    }
    reveal()
    window.addEventListener('hashchange', reveal)
    return () => window.removeEventListener('hashchange', reveal)
  }, [])
  return (
    <main className="essay report">
      <PageHead eyebrow={p.title} title={r.title} lede={r.subtitle || p.lede}><p className="byline">{p.byline}</p></PageHead>
      {r.blocks.map((b, i) => {
        if (b.type === 'html') return <div key={i} className="report-body" dangerouslySetInnerHTML={{ __html: b.html }} />
        if (b.name === 'chart:exposure-by-group') return <ExposureByGroup key={i} l={l} />
        if (b.name.startsWith('chart:')) return <ChartById key={i} id={b.name.slice(6)} l={l} />
        if (b.name === 'lookup') return <JobLookup key={i} l={l} />
        if (b.name.startsWith('findings')) return <Findings key={i} l={l} topic={b.name.split(':')[1]} />
        return null
      })}
      <References l={l} refs={r.refs} />
    </main>
  )
}
