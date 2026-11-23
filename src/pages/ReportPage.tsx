import { FINDINGS, REPORT, pick, ui, type LocaleCode } from '../content'
import { ExposureByGroup, PageHead } from '../components/Bits'

function Findings({ l, topic }: { l: LocaleCode; topic?: string }) {
  const p = ui(l).pages.report
  const rows = FINDINGS.filter(f => !topic || f.topic === topic)
  const sep = l === 'en' ? ', ' : '，'
  return (
    <ol className="findings">
      {rows.map(f => (
        <li key={f.id} id={`f-${f.id}`}>
          <p className="f-claim">{pick(f, 'claim', l)}</p>
          <p className="f-meta"><span>{p.source}：</span><a href={f.source.url} target="_blank" rel="noopener noreferrer">{f.source.title}</a>{sep}{f.source.publisher}{sep}{f.source.year}{f.source.locator ? `${sep}${f.source.locator}` : ''}</p>
          {pick(f, 'caveat', l) && <p className="f-meta"><span>{p.caveat}：</span>{pick(f, 'caveat', l)}</p>}
        </li>
      ))}
    </ol>
  )
}

export function ReportPage({ l }: { l: LocaleCode }) {
  const u = ui(l), p = u.pages.report, r = REPORT[l]!
  return (
    <main className="essay report">
      <PageHead eyebrow={p.title} title={r.title} lede={r.subtitle || p.lede}><p className="byline">{p.byline}</p></PageHead>
      {r.blocks.map((b, i) => {
        if (b.type === 'html') return <div key={i} className="report-body" dangerouslySetInnerHTML={{ __html: b.html }} />
        if (b.name === 'chart:exposure-by-group') return <ExposureByGroup key={i} l={l} />
        if (b.name.startsWith('findings')) return <Findings key={i} l={l} topic={b.name.split(':')[1]} />
        return null
      })}
    </main>
  )
}
