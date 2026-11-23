// 參考資料（照 Taiwan.md 的 Footnote-First）：正文的上標 [n] 連到這裡，這裡的 ↩ 連回正文。
// 這份 <ol class="footnotes"> 是唯一來源，FootnoteCard 的浮動卡片直接從這裡複製內容。
import type { LocaleCode } from '../content'

export interface Ref { n: number; title: string; url: string; publisher?: string; year?: number | string; locator?: string; desc?: string; uses?: number }

export function References({ refs, l, title }: { refs: Ref[]; l: LocaleCode; title?: string }) {
  if (!refs.length) return null
  const sep = l === 'en' ? ', ' : '，', end = l === 'en' ? '.' : '。'
  return (
    <section className="refs" aria-labelledby="refs-title">
      <h2 id="refs-title">{title ?? (l === 'en' ? 'References' : '參考資料')}</h2>
      <ol className="footnotes">
        {refs.map(r => (
          <li key={r.n} id={`fn-${r.n}`} value={r.n}>
            <a className="fn-title" href={r.url} target="_blank" rel="noopener noreferrer">{r.title}</a>
            <span className="fn-desc">{sep}{[r.publisher, r.year, r.locator].filter(Boolean).join(sep)}{end}{r.desc ? ` ${r.desc}` : ''}</span>
            {Array.from({ length: r.uses ?? 0 }, (_, k) => (
              <a key={k} className="fn-back" href={`#fnref-${r.n}-${k + 1}`} aria-label={l === 'en' ? `Back to citation ${r.n}` : `回到第 ${r.n} 個引用處`}>↩{(r.uses ?? 0) > 1 ? <sup>{k + 1}</sup> : null}</a>
            ))}
          </li>
        ))}
      </ol>
    </section>
  )
}

/** 正文裡的上標引用 */
export function Cite({ n, k = 1 }: { n: number; k?: number }) {
  return <sup className="fn"><a className="fn-ref" href={`#fn-${n}`} id={`fnref-${n}-${k}`}>{n}</a></sup>
}

/** 把多組出處合併成一份編號清單（同一網址只算一次），回傳清單與每組對應的編號 */
export function numberSources<T extends { url: string; title: string; publisher?: string; year?: number | string; locator?: string }>(groups: T[][]) {
  const refs: Ref[] = []
  const nums = groups.map(g => g.map(e => {
    let r = refs.find(x => x.url === e.url)
    if (!r) refs.push(r = { n: refs.length + 1, title: e.title, url: e.url, publisher: e.publisher, year: e.year, locator: e.locator, uses: 0 })
    r.uses = (r.uses ?? 0) + 1
    return { n: r.n, k: r.uses }
  }))
  return { refs, nums }
}

/** 一串上標引用 */
export function Cites({ list }: { list: { n: number; k: number }[] }) {
  return <>{list.map(c => <Cite key={`${c.n}-${c.k}`} n={c.n} k={c.k} />)}</>
}
