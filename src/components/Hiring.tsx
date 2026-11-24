import { EMERGING, OPENINGS, localePath, ui, type LocaleCode, type Opening } from '../content'
import { track } from '../analytics'

// 「現在正在徵人」：把職缺版上標了 related_emerging 的真實職缺，接到竄起職業頁與舊職業頁。
// 只列還開著的；每筆直接連公司原始職缺頁，最後連到職缺版看全部。
export function Hiring({ l, emergingIds, title, max = 6 }: { l: LocaleCode; emergingIds: string[]; title?: string; max?: number }) {
  const p = ui(l).pages.openings
  const list = OPENINGS.filter(o => o.status === 'open' && o.related_emerging && emergingIds.includes(o.related_emerging))
  if (!list.length) return null
  const shown = list.slice(0, max)
  const showRole = emergingIds.length > 1
  return (
    <section className="hiring" aria-labelledby="hiring-h">
      <h2 className="h-small" id="hiring-h">{title ?? (l === 'en' ? 'Hiring now' : '現在正在徵人')}</h2>
      <ul className="hiring-list">
        {shown.map(o => <Row key={o.id} o={o} l={l} showRole={showRole} />)}
      </ul>
      <p className="hiring-more">
        {list.length > shown.length && <span>{l === 'en' ? `${list.length - shown.length} more · ` : `還有 ${list.length - shown.length} 個・`}</span>}
        <a href={localePath(l, '/openings/')}>{l === 'en' ? 'All openings →' : `${p.title}，看全部 →`}</a>
      </p>
    </section>
  )
}

function Row({ o, l, showRole }: { o: Opening; l: LocaleCode; showRole: boolean }) {
  const company = l === 'en' ? o.company : (o.company_zh || o.company)
  const em = showRole && o.related_emerging ? EMERGING.find(e => e.id === o.related_emerging) : null
  return (
    <li>
      {o.logo
        ? <img className="op-logo" src={o.logo} alt="" width={28} height={28} loading="lazy" decoding="async" />
        : <span className="op-logo op-initial" aria-hidden="true">{o.company.replace(/[^A-Za-z0-9一-鿿]/g, '').slice(0, 2).toUpperCase()}</span>}
      <span className="hiring-body">
        <a href={o.url} target="_blank" rel="noopener noreferrer" onClick={() => track('opening_click', { widget: 'hiring', job: o.id })}>{o.title}</a>
        <span className="hiring-meta">{company}{o.location ? `・${o.location}` : ''}{em ? `・${l === 'en' ? em.en : em.zh}` : ''}</span>
      </span>
    </li>
  )
}
