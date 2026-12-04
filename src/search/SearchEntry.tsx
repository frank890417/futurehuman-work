// 頁首的搜尋入口：一個連到 /search/ 的連結（沒有 JS 也能用），有 JS 時改成打開浮層。
// 快捷鍵 / 與 ⌘K／Ctrl+K（在輸入框裡打字時 / 不搶）。滑過或聚焦時預取引擎與索引；浮層本身是 lazy() 延後載入的。
// 在 /search/ 頁上按搜尋就直接跳到頁面上的輸入框，不另開浮層。
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { localePath, ui, type LocaleCode } from '../content'
import { prefetchSearch } from './load'
import './search.css'

const SearchOverlay = lazy(() => import('./SearchOverlay'))
export const PAGE_INPUT_ID = 'search-page-input'

const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))

export function SearchEntry({ l, onSearchPage }: { l: LocaleCode; onSearchPage: boolean }) {
  const s = ui(l).search
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLAnchorElement>(null)

  const openSearch = useCallback(() => {
    const field = onSearchPage ? document.getElementById(PAGE_INPUT_ID) as HTMLInputElement | null : null
    if (field) { field.focus(); field.select(); field.scrollIntoView({ block: 'center' }); return }
    setOpen(true)
  }, [onSearchPage])
  const close = useCallback(() => { setOpen(false); btn.current?.focus({ preventScroll: true }) }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing) return
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return }
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !typing(e.target)) { e.preventDefault(); openSearch() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openSearch])

  const prefetch = () => prefetchSearch(l)
  return (
    <>
      <a ref={btn} className="search-open" href={localePath(l, '/search/')} aria-label={s.label} title={l === 'en' ? `${s.label} (/)` : `${s.label}（/）`}
        aria-haspopup="dialog" aria-keyshortcuts="/ Meta+K Control+K"
        onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; e.preventDefault(); openSearch() }}
        onPointerEnter={prefetch} onFocus={prefetch} onTouchStart={prefetch}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>
        <span className="search-open-text">{s.open}</span>
        <kbd className="search-open-key" aria-hidden="true">/</kbd>
      </a>
      {/* 掛到 <body>：頁首有 backdrop-filter，會變成 fixed 元素的定位框，浮層放在頁首裡只會蓋住頁首那一條 */}
      {open && createPortal(<Suspense fallback={null}><SearchOverlay l={l} onClose={close} /></Suspense>, document.body)}
    </>
  )
}
