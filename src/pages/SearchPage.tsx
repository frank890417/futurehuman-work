// /search/ 與 /en/search/：完整的搜尋頁，網址參數 ?q=。
// 預渲染的是沒有查詢的樣子（說明、可以試試的詞、從哪裡開始看）；?q= 只在瀏覽器的 useEffect 讀，hydrate 才不會對不上。
// 引擎與索引在進這一頁時才用 import() 載入（src/search/load.ts），不進其他頁的首屏。
import { Fragment, useEffect, useMemo, useState, type MouseEvent } from 'react'
import { EMERGING, FINDINGS, JOBS, OCCUPATIONS, OPENINGS, localePath, ui, type LocaleCode } from '../content'
import { PageHead } from '../components/Bits'
import { track } from '../analytics'
import type { Engine } from '../search/engine.mjs'
import { countByKind, groupResults } from '../search/group.mjs'
import { KINDS, type Kind } from '../search/kinds.mjs'
import { loadEngine } from '../search/load'
import { ResultRow, countText } from '../search/Results'
import { PAGE_INPUT_ID } from '../search/SearchEntry'

const LIMIT = 300

export function SearchPage({ l }: { l: LocaleCode }) {
  const u = ui(l), s = u.search
  const [query, setQuery] = useState('')
  const [synced, setSynced] = useState(false)
  const [kind, setKind] = useState<Kind | 'all'>('all')
  const [engine, setEngine] = useState<Engine | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const q = query.trim()

  const load = () => {
    setStatus('loading')
    loadEngine(l).then(e => { setEngine(e); setStatus('ready') }, () => setStatus('error'))
  }
  useEffect(() => {
    const fromUrl = () => new URLSearchParams(window.location.search).get('q') ?? ''
    setQuery(fromUrl())
    setSynced(true)
    load()
    const onPop = () => setQuery(fromUrl())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  // 網址跟著輸入走：replaceState，不會每打一個字就多一筆「上一頁」
  useEffect(() => {
    if (!synced) return
    const url = new URL(window.location.href)
    if (q) url.searchParams.set('q', q); else url.searchParams.delete('q')
    if (url.href !== window.location.href) history.replaceState(null, '', url)
  }, [q, synced])
  useEffect(() => setKind('all'), [q])

  const ranked = useMemo(() => (engine && q ? engine.rank(q) : []), [engine, q])
  const counts = useMemo(() => countByKind(ranked), [ranked])
  const groups = useMemo(() => {
    if (!engine) return []
    const list = (kind === 'all' ? ranked : ranked.filter(r => r.doc.k === kind)).slice(0, LIMIT)
    return groupResults(engine.decorate(list, q))
  }, [engine, ranked, kind, q])
  const suggestions = useMemo(() => (engine && q && !ranked.length ? engine.suggest(q) : []), [engine, q, ranked])
  const total = ranked.length

  const termHref = (t: string) => `${localePath(l, '/search/')}?q=${encodeURIComponent(t)}`
  const termClick = (t: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault(); setQuery(t); document.getElementById(PAGE_INPUT_ID)?.focus()
  }
  const browse: [Kind, string, number, string, string][] = [
    ['future', '/future/', JOBS.length, u.explore.unit.future, u.explore.future],
    ['emerging', '/emerging/', EMERGING.length, u.explore.unit.emerging, u.explore.emerging],
    ['atlas', '/atlas/', OCCUPATIONS.length, u.explore.unit.atlas, u.explore.atlas],
    ['opening', '/openings/', OPENINGS.filter(o => o.status === 'open').length, u.explore.unit.openings, u.explore.openings],
    ['finding', '/report/', FINDINGS.length, u.explore.unit.report, u.explore.report],
  ]

  return (
    <main className="wide search-page">
      <PageHead eyebrow="futurehuman.work" title={s.title} lede={s.lede} />
      <form className="sp-form" role="search" action={localePath(l, '/search/')} method="get" onSubmit={e => e.preventDefault()}>
        <svg className="sp-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>
        <input id={PAGE_INPUT_ID} className="sp-input" type="search" name="q" value={query} onChange={e => setQuery(e.target.value)}
          placeholder={s.placeholder} aria-label={s.label} autoComplete="off" autoCapitalize="off" spellCheck={false} enterKeyHint="search" />
        <button type="submit" className="sp-submit">{s.submit}</button>
      </form>

      <div className="sp-status" role="status" aria-live="polite">
        {q && status === 'loading' && <p>{s.loading}…</p>}
        {status === 'error' && <p>{s.error} <button type="button" className="so-chip" onClick={load}>{s.retry}</button></p>}
        {q && status === 'ready' && total > 0 && <p>{countText(l, total)}{ranked[0]?.partial ? `　${s.partial}` : ''}</p>}
        {q && status === 'ready' && !total && (
          <p>{s.none.replace('{q}', q)}{suggestions.length > 0 && <>　{s.shorter}{suggestions.map(t => <a key={t} className="so-chip" href={termHref(t)} onClick={termClick(t)}>{t}</a>)}</>}</p>
        )}
      </div>

      {q && total > 0 && (
        <div className="filters sp-filters" role="group" aria-label={s.label}>
          {(['all', ...KINDS.filter(k => counts[k])] as (Kind | 'all')[]).map(k => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>
              {k === 'all' ? s.all : s.kinds[k]}<span className="sp-n">{k === 'all' ? total : counts[k]}</span>
            </button>
          ))}
        </div>
      )}

      {q ? groups.map(g => (
        <section key={g.kind} className="sp-group">
          <h2>{s.kinds[g.kind]}<span className="count">{g.total}</span></h2>
          <div className="sp-list">
            {g.items.map(r => <ResultRow key={r.doc.i} r={r} l={l} onPick={(_, x) => track('site_search', { widget: 'search_page', job: x.doc.i })} />)}
          </div>
        </section>
      )) : (
        <div className="sp-start">
          <p className="sp-h">{s.try}</p>
          <p className="so-chips">{s.examples.map(t => <Fragment key={t}><a className="so-chip" href={termHref(t)} onClick={termClick(t)}>{t}</a>{' '}</Fragment>)}</p>
          <h2 className="sp-h">{s.browse}</h2>
          <ul className="sp-browse">
            {browse.map(([k, p, n, unit, desc]) => (
              <li key={k}>
                <a href={localePath(l, p)}>
                  <span className="sp-b-name">{s.kinds[k]}</span>{' '}
                  <span className="sp-b-n">{n} {unit}</span>{' '}
                  <span className="sp-b-d">{desc}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  )
}
