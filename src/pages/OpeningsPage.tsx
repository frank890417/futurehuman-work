import { useState } from 'react'
import { EMERGING, OPENINGS, fill, localePath, pick, ui, type LocaleCode, type Opening } from '../content'
import { PageHead } from '../components/Bits'
import { track } from '../analytics'

const CATS = ['build', 'data', 'governance', 'business', 'creative', 'human-loop', 'physical'] as const

function Card({ o, l }: { o: Opening; l: LocaleCode }) {
  const u = ui(l), p = u.pages.openings
  const em = o.related_emerging ? EMERGING.find(e => e.id === o.related_emerging) : null
  const company = l === 'en' ? o.company : (o.company_zh || o.company)
  return (
    <li className={`op ${o.status}`} id={o.id}>
      <div className="op-top">
        <span className="op-brand">
          {o.logo
            ? <img className="op-logo" src={o.logo} alt="" width={28} height={28} loading="lazy" decoding="async" />
            : <span className="op-logo op-initial" aria-hidden="true">{o.company.replace(/[^A-Za-z0-9\u4e00-\u9fff]/g, '').slice(0, 2).toUpperCase()}</span>}
          <span className="op-company">{company}</span>
        </span>
        <span className={`op-status ${o.status}`}>{o.status === 'open' ? p.open : p.closed}</span>
      </div>
      <h3><a href={o.url} target="_blank" rel="noopener noreferrer" onClick={() => track('opening_click', { widget: 'openings', job: o.id })}>{o.title}</a></h3>
      {l !== 'en' && o.title_zh && o.title_zh !== o.title && <p className="op-alt">{o.title_zh}</p>}
      <p className="op-why">{pick(o, 'why', l)}</p>
      {o.quote && <blockquote className="op-quote" lang="en">“{o.quote}”</blockquote>}
      <dl className="op-meta">
        {o.location && <><dt>{l === 'en' ? 'Location' : '地點'}</dt><dd>{o.location}</dd></>}
        {o.salary && <><dt>{p.salary}</dt><dd>{o.salary}</dd></>}
        {o.posted && <><dt>{p.posted}</dt><dd>{o.posted}</dd></>}
        <dt>{o.status === 'closed' && o.closedOn ? p.closedOn : p.checked}</dt><dd>{o.status === 'closed' && o.closedOn ? o.closedOn : o.lastChecked}</dd>
      </dl>
      <p className="op-foot">
        <a href={o.url} target="_blank" rel="noopener noreferrer">{p.view}</a>
        {em && <a className="mini" href={localePath(l, `/emerging/${em.id}/`)}>{p.related}：{l === 'en' ? em.en : em.zh}</a>}
      </p>
    </li>
  )
}

export function OpeningsPage({ l }: { l: LocaleCode }) {
  const u = ui(l), p = u.pages.openings
  const [cat, setCat] = useState<string>('all')
  const open = OPENINGS.filter(o => o.status === 'open' && (cat === 'all' || o.category === cat))
  const closed = OPENINGS.filter(o => o.status === 'closed')
  const cats = CATS.filter(c => OPENINGS.some(o => o.category === c && o.status === 'open'))
  const choose = (c: string) => { setCat(c); track('openings_filter', { widget: 'openings', job: c }) }
  return (
    <main className="wide">
      <PageHead eyebrow="futurehuman.work" title={p.title} lede={p.lede}>
        <p className="byline">{p.note}</p>
      </PageHead>
      <div className="filters" role="group">
        <button type="button" aria-pressed={cat === 'all'} onClick={() => choose('all')}>{p.all}</button>
        {cats.map(c => <button key={c} type="button" aria-pressed={cat === c} onClick={() => choose(c)}>{u.emergingCat[c]}</button>)}
        <span className="count">{fill(p.count, { n: String(open.length) })}</span>
      </div>
      <ul className="op-list">{open.map(o => <Card key={o.id} o={o} l={l} />)}</ul>
      {closed.length > 0 && (
        <section className="op-closed">
          <h2>{p.closed}<span className="count">{closed.length}</span></h2>
          <ul className="op-list">{closed.map(o => <Card key={o.id} o={o} l={l} />)}</ul>
        </section>
      )}
    </main>
  )
}
