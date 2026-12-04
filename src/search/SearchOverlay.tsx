// 快速搜尋浮層：頁首的搜尋鈕、/、⌘K／Ctrl+K 打開。這個元件連同引擎與索引都是延後載入的（SearchEntry 用 lazy()）。
// 鍵盤：↑↓ 選擇（最後一格是「看全部」）、Enter 開啟、⌘／Ctrl+Enter 新分頁、Esc 關閉；Tab 只在浮層裡繞。
import { useDeferredValue, useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { localePath, ui, type LocaleCode } from '../content'
import { track } from '../analytics'
import type { Decorated, Engine } from './engine.mjs'
import { groupResults } from './group.mjs'
import { loadEngine, samePage } from './load'
import { ResultRow, countText } from './Results'
import './overlay.css'

const PER_GROUP = 4
const BROWSE = [['future', '/future/'], ['emerging', '/emerging/'], ['atlas', '/atlas/'], ['opening', '/openings/'], ['finding', '/report/']] as const

export default function SearchOverlay({ l, onClose }: { l: LocaleCode; onClose: () => void }) {
  const s = ui(l).search
  const [query, setQuery] = useState('')
  const q = useDeferredValue(query).trim()
  const [engine, setEngine] = useState<Engine | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [active, setActive] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)

  const load = () => {
    setStatus('loading')
    loadEngine(l).then(e => { setEngine(e); setStatus('ready') }, () => setStatus('error'))
  }
  useEffect(load, [l]) // eslint-disable-line react-hooks/exhaustive-deps

  // 開著的時候背景不捲動；關掉時還原
  useEffect(() => {
    const el = document.documentElement, prev = el.style.overflow
    el.style.overflow = 'hidden'
    input.current?.focus()
    return () => { el.style.overflow = prev }
  }, [])

  const ranked = useMemo(() => (engine && q ? engine.rank(q) : []), [engine, q])
  const groups = useMemo(() => {
    if (!engine) return []
    let n = 0
    return groupResults(ranked, { perGroup: PER_GROUP }).map(g => ({ ...g, rows: engine.decorate(g.items, q).map(r => ({ r, index: n++ })) }))
  }, [engine, ranked, q])
  const flat: Decorated[] = useMemo(() => groups.flatMap(g => g.rows.map(x => x.r)), [groups])
  const suggestions = useMemo(() => (engine && q && !ranked.length ? engine.suggest(q) : []), [engine, q, ranked])
  const total = ranked.length
  const last = flat.length // 最後一格＝看全部
  const fullHref = `${localePath(l, '/search/')}${q ? `?q=${encodeURIComponent(q)}` : ''}`

  useEffect(() => setActive(0), [q])
  useEffect(() => { list.current?.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' }) }, [active])

  const go = (href: string, newTab = false) => {
    if (newTab) { window.open(href, '_blank', 'noopener'); return }
    if (samePage(href)) { onClose(); window.location.hash = new URL(href, window.location.href).hash; return }
    window.location.href = href
  }
  const pick = (r: Decorated, newTab = false) => { track('site_search', { widget: 'site_search', job: r.doc.i }); go(r.doc.u, newTab) }
  const onPick = (e: MouseEvent<HTMLAnchorElement>, r: Decorated) => {
    track('site_search', { widget: 'site_search', job: r.doc.i })
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return // 新分頁照瀏覽器的做法
    if (samePage(r.doc.u)) onClose() // 同一頁只換錨點：讓瀏覽器捲過去，浮層自己關
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); return }
    if (e.key === 'ArrowDown' && q && total) { e.preventDefault(); setActive(a => (a >= last ? 0 : a + 1)); return }
    if (e.key === 'ArrowUp' && q && total) { e.preventDefault(); setActive(a => (a <= 0 ? last : a - 1)); return }
    if (e.key === 'Enter' && e.target === input.current) {
      e.preventDefault()
      const newTab = e.metaKey || e.ctrlKey
      if (q && flat[active] && !e.shiftKey) pick(flat[active], newTab)
      else if (q) go(fullHref, newTab)
      return
    }
    if (e.key === 'Tab') { // 焦點只在浮層裡繞
      const f = [...(root.current?.querySelectorAll<HTMLElement>('input, button, a[href]:not([tabindex="-1"])') ?? [])]
      if (!f.length) return
      const first = f[0], end = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); end.focus() }
      else if (!e.shiftKey && document.activeElement === end) { e.preventDefault(); first.focus() }
    }
  }

  const applyTerm = (t: string) => { setQuery(t); input.current?.focus() }

  return (
    <div className="so-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div ref={root} className="so-panel" role="dialog" aria-modal="true" aria-label={s.label} onKeyDown={onKeyDown}>
        <form className="so-bar" role="search" action={localePath(l, '/search/')} onSubmit={e => e.preventDefault()}>
          <svg className="so-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>
          <input ref={input} className="so-input" type="search" name="q" value={query} onChange={e => setQuery(e.target.value)}
            placeholder={s.placeholder} aria-label={s.label} role="combobox" aria-autocomplete="list" aria-controls="so-list"
            aria-expanded={!!(q && total)} aria-activedescendant={q && total ? `so-${active}` : undefined}
            autoComplete="off" autoCapitalize="off" spellCheck={false} enterKeyHint="search" />
          <button type="button" className="so-close" onClick={onClose}><kbd aria-hidden="true">Esc</kbd><span>{s.close}</span></button>
        </form>

        <div ref={list} id="so-list" className="so-body" role="listbox" aria-label={s.label}>
          {status === 'loading' && <p className="so-note" role="status">{s.loading}…</p>}
          {status === 'error' && <div className="so-note" role="alert"><p>{s.error}</p><button type="button" className="so-chip" onClick={load}>{s.retry}</button></div>}

          {status === 'ready' && !q && (
            <div className="so-start">
              <p className="so-h">{s.try}</p>
              <p className="so-chips">{s.examples.map(t => <button key={t} type="button" className="so-chip" onClick={() => applyTerm(t)}>{t}</button>)}</p>
              <p className="so-h">{s.browse}</p>
              <ul className="so-browse">
                {BROWSE.map(([k, p]) => <li key={k}><a href={localePath(l, p)}>{s.kinds[k]}</a></li>)}
              </ul>
            </div>
          )}

          {status === 'ready' && q && !total && (
            <div className="so-note" role="status">
              <p>{s.none.replace('{q}', q)}</p>
              {suggestions.length > 0 && <p className="so-chips">{s.shorter}{suggestions.map(t => <button key={t} type="button" className="so-chip" onClick={() => applyTerm(t)}>{t}</button>)}</p>}
            </div>
          )}

          {status === 'ready' && q && total > 0 && (
            <>
              <p className="so-count" role="status">{countText(l, total)}{ranked[0]?.partial ? `　${s.partial}` : ''}</p>
              {groups.map(g => (
                <section key={g.kind} className="so-group" role="group" aria-labelledby={`so-g-${g.kind}`}>
                  <h2 className="so-h" id={`so-g-${g.kind}`}>{s.kinds[g.kind]}<span className="count">{g.total}</span></h2>
                  {g.rows.map(({ r, index }) => (
                    <ResultRow key={r.doc.i} r={r} l={l} id={`so-${index}`} option active={index === active} onPick={onPick} />
                  ))}
                </section>
              ))}
            </>
          )}
        </div>

        <div className="so-foot">
          <span className="so-keys" aria-hidden="true"><kbd>↑</kbd><kbd>↓</kbd> {s.keyMove}　<kbd>Enter</kbd> {s.keyOpen}　<kbd>Esc</kbd> {s.keyClose}</span>
          {q && total > 0 && (
            <a className={`so-all${active === last ? ' is-active' : ''}`} href={fullHref} id={`so-${last}`} onClick={() => track('site_search', { widget: 'site_search', job: 'all' })}>
              {s.viewAll.replace('{n}', String(total))} →
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
