// 一筆搜尋結果（浮層與 /search/ 頁共用）。標題與摘要的 HTML 由 engine.mjs 產生：每段先 escape 再包 <mark>，不會有別的標籤。
import type { MouseEvent } from 'react'
import { ui, type LocaleCode } from '../content'
import type { Decorated } from './engine.mjs'

export function ResultRow({ r, l, id, active, option, onPick }: {
  r: Decorated; l: LocaleCode; id?: string; active?: boolean; option?: boolean
  onPick?: (e: MouseEvent<HTMLAnchorElement>, r: Decorated) => void
}) {
  const s = ui(l).search
  const d = r.doc
  return (
    <a className={`sr-item k-${d.k}${active ? ' is-active' : ''}${d.off ? ' is-off' : ''}`} href={d.u} id={id}
      {...(option ? { role: 'option', 'aria-selected': !!active, tabIndex: -1 } : {})}
      onClick={onPick ? e => onPick(e, r) : undefined}>
      <span className="sr-thumb" aria-hidden="true">
        {d.img
          ? <><img className="sr-img-light" src={d.img.light} alt="" width={44} height={44} loading="lazy" decoding="async" />
            <img className="sr-img-dark" src={d.img.dark} alt="" width={44} height={44} loading="lazy" decoding="async" /></>
          : <i className="sr-dot" />}
      </span>
      <span className="sr-main">
        <span className="sr-title" dangerouslySetInnerHTML={{ __html: r.titleHtml }} />
        {(d.tag || d.off) && <span className="sr-tag">{d.tag}{d.off && <span className="sr-off">{s.closed}</span>}</span>}
        {r.snippet && r.snippet !== r.titleHtml && <span className="sr-snip" dangerouslySetInnerHTML={{ __html: r.snippet }} />}
      </span>
    </a>
  )
}

/** 結果筆數（英文的 1 筆用單數） */
export const countText = (l: LocaleCode, n: number) => (n === 1 ? ui(l).search.countOne : ui(l).search.count.replace('{n}', String(n)))
