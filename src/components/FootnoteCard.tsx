import { useEffect } from 'react'
import { track } from '../analytics'

// 腳註來源卡（照 Taiwan.md 的 FootnoteCard）：滑過正文的上標（手機是點一下）就在旁邊展開一張卡，
// 顯示來源網域、標題與說明。內容從頁面上的 <ol class="footnotes"> 即時複製，不是第二份資料。
// 沒有 JavaScript 的讀者照樣可以點上標跳到參考資料。
export function FootnoteCard({ l }: { l: string }) {
  useEffect(() => {
    const card = document.createElement('div')
    card.className = 'fn-card'
    card.setAttribute('role', 'dialog')
    card.hidden = true
    document.body.appendChild(card)
    let timer = 0, current: HTMLAnchorElement | null = null
    const touch = window.matchMedia('(hover: none)').matches

    const open = (a: HTMLAnchorElement) => {
      const li = document.getElementById(decodeURIComponent(a.hash.slice(1)))
      if (!li) return
      const link = li.querySelector<HTMLAnchorElement>('.fn-title')
      const desc = li.querySelector('.fn-desc')?.textContent?.replace(/^[，, ]+/, '') ?? ''
      let host = ''
      try { host = link ? new URL(link.href).hostname.replace(/^www\./, '') : '' } catch { /* 不是網址就不顯示網域 */ }
      card.replaceChildren()
      const eyebrow = document.createElement('p'); eyebrow.className = 'fn-card-eyebrow'; eyebrow.textContent = `${l === 'en' ? 'Source' : '來源'} ${a.textContent}${host ? `　·　${host}` : ''}`
      const title = document.createElement('a'); title.className = 'fn-card-title'; title.href = link?.href ?? '#'; title.target = '_blank'; title.rel = 'noopener noreferrer'; title.textContent = link?.textContent ?? ''
      title.addEventListener('click', () => track('outbound_source', { widget: 'footnote_card', job: host }))
      const d = document.createElement('p'); d.className = 'fn-card-desc'; d.textContent = desc
      const jump = document.createElement('a'); jump.className = 'fn-card-jump'; jump.href = a.hash; jump.textContent = l === 'en' ? 'Jump to references ↓' : '跳到參考資料 ↓'
      jump.addEventListener('click', () => { card.hidden = true })
      card.append(eyebrow, title, d, jump)
      card.hidden = false
      const r = a.getBoundingClientRect(), w = Math.min(360, window.innerWidth - 24)
      card.style.width = `${w}px`
      card.style.left = `${Math.max(12, Math.min(r.left + window.scrollX - w / 2, window.scrollX + window.innerWidth - w - 12))}px`
      const below = r.bottom + 10 + card.offsetHeight < window.innerHeight
      card.style.top = `${(below ? r.bottom + 10 : r.top - card.offsetHeight - 10) + window.scrollY}px`
      current = a
    }
    const close = () => { card.hidden = true; current = null }
    const refOf = (e: Event) => (e.target as Element)?.closest?.('a.fn-ref') as HTMLAnchorElement | null

    const over = (e: MouseEvent) => { const a = refOf(e); if (a) { clearTimeout(timer); timer = window.setTimeout(() => open(a), 120) } }
    const out = (e: MouseEvent) => { if (refOf(e) || (e.target as Element).closest?.('.fn-card')) { clearTimeout(timer); timer = window.setTimeout(close, 260) } }
    const click = (e: MouseEvent) => {
      const a = refOf(e)
      if (a && touch) { e.preventDefault(); if (current === a) close(); else open(a); track('footnote_open', { widget: 'footnote_card', job: a.textContent ?? '' }); return }
      if (!(e.target as Element).closest?.('.fn-card')) close()
    }
    const enterCard = () => clearTimeout(timer)
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    document.addEventListener('mouseover', over)
    document.addEventListener('mouseout', out)
    document.addEventListener('click', click)
    document.addEventListener('keydown', key)
    card.addEventListener('mouseenter', enterCard)
    return () => {
      document.removeEventListener('mouseover', over); document.removeEventListener('mouseout', out)
      document.removeEventListener('click', click); document.removeEventListener('keydown', key); card.remove()
    }
  }, [l])
  return null
}
