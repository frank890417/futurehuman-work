// 全站搜尋引擎（純 JS，瀏覽器與 node 測試共用）：MiniSearch＋自寫的中文切詞（tokenizer.mjs）。
// 做法照 cheyuwu.com 的 src/search/engine.mjs：每個詞都要有（查不到再放寬成有一個就算）、
// 標題與摘要的分數為主、正文只當次要訊號，再乘上類型的先驗權重。文件欄位見 scripts/search-index.mjs。
import MiniSearch from 'minisearch'
import { tokenize, tokenizeLoose, normalize, squash, CJK_TEST } from './tokenizer.mjs'
import { KIND_WEIGHT } from './kinds.mjs'

export const FIELD_BOOST = { t: 8, alt: 4, kw: 5, d: 3, x: 1 }
const HEAD_FIELDS = ['t', 'alt', 'kw', 'd'] // 主分數的欄位；x（正文）只當次要訊號
const X_WEIGHT = 6 // 正文分數取 log 再乘這個權重：詞在正文出現再多次也贏不過出現在名字裡
const OFF_WEIGHT = 0.6 // 已截止的職缺排後面，但還找得到
const STOPWORDS = new Set(['the', 'a', 'an', 'of', 'and', 'in', 'to', 'for', 'is', 'on', 'at', 'or', 'with'])
const LATIN_TERM = /^[a-z0-9]+$/
const MAX_QUERY = 200

export const escapeHtml = text => String(text ?? '').replace(/[&<>"'`]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' })[ch])
const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\\-/]/g, '\\$&')

// 要標亮的詞：中文是整段加上每一對相鄰的字（整段找不到時退一步）；英文從字首比，最後一個詞（還在打的）可以只是開頭，
// 其他詞要整個字（容許複數 s／es），免得 care 標到 Career 裡面。長的在前，避免短詞先吃掉長詞
function needlesFor(q) {
  const parts = normalize(q).split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  const found = new Map()
  parts.forEach((part, i) => {
    if (STOPWORDS.has(part)) return
    if (CJK_TEST.test(part)) {
      found.set(part, escapeRegExp(part))
      const chars = Array.from(part)
      for (let j = 0; j + 1 < chars.length; j++) found.set(chars[j] + chars[j + 1], escapeRegExp(chars[j] + chars[j + 1]))
    } else found.set(part, `(?<![\\p{L}\\p{N}])${escapeRegExp(part)}${i === parts.length - 1 ? '' : '(?:e?s)?(?![\\p{L}\\p{N}])'}`)
  })
  return [...found.entries()].sort((a, b) => b[0].length - a[0].length).map(([, pattern]) => pattern)
}
const needleRegExp = patterns => (patterns.length ? new RegExp(patterns.join('|'), 'giu') : null)

/** 每一段先 escape 再包 <mark>：輸出只會有我們自己放的 <mark>，沒有可注入的 HTML */
export function highlightHtml(text, q) {
  text = String(text ?? '')
  const re = needleRegExp(needlesFor(q))
  if (!re) return escapeHtml(text)
  let out = '', last = 0
  for (const m of text.matchAll(re)) {
    if (!m[0]) continue
    out += escapeHtml(text.slice(last, m.index)) + '<mark>' + escapeHtml(m[0]) + '</mark>'
    last = m.index + m[0].length
  }
  return out + escapeHtml(text.slice(last))
}

const isLow = code => code >= 0xdc00 && code <= 0xdfff
// 英文摘要不要從字中間切（「…nd updates」）：切點落在拉丁字母或數字中間時，起點往後、終點往前對齊到空白。
// 中文字與字之間本來就可以切，不受影響
const LATIN_CH = /[A-Za-z0-9À-ɏ'’-]/
const inLatinWord = (text, at) => at > 0 && at < text.length && LATIN_CH.test(text[at - 1]) && LATIN_CH.test(text[at])
function alignStart(text, start, limit) {
  if (!inLatinWord(text, start)) return start
  let s = start
  while (s < limit && LATIN_CH.test(text[s])) s++
  while (s < limit && /\s/.test(text[s])) s++
  return s
}
function alignEnd(text, end, floor) {
  if (!inLatinWord(text, end)) return end
  let e = end
  while (e > floor && LATIN_CH.test(text[e - 1])) e--
  while (e > floor && /\s/.test(text[e - 1])) e--
  return e > floor ? e : end
}

function windowAround(text, index, span, lead = 24) {
  let start = Math.max(0, index - lead)
  let end = Math.min(text.length, start + span)
  if (start > 0 && isLow(text.charCodeAt(start))) start++
  if (end < text.length && isLow(text.charCodeAt(end))) end--
  start = alignStart(text, start, index)
  end = alignEnd(text, end, Math.min(index + 20, end))
  return (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '')
}

/** 摘要：先找摘要、再找正文裡第一個命中的地方，前後各取一段；都沒命中就用摘要開頭 */
export function makeSnippet(doc, q, span = 150) {
  const re = needleRegExp(needlesFor(q))
  const probe = text => { if (!re || !text) return -1; re.lastIndex = 0; const m = re.exec(text); return m ? m.index : -1 }
  for (const text of [doc.d, doc.x]) {
    const at = probe(text)
    if (at >= 0) return highlightHtml(windowAround(text, at, span), q)
  }
  const fallback = doc.d || doc.x || ''
  return escapeHtml(fallback.length > span ? fallback.slice(0, alignEnd(fallback, span, span >> 1)) + '…' : fallback)
}

export function createEngine(docs) {
  const byId = new Map()
  const list = []
  for (const doc of docs) if (doc && doc.i && !byId.has(doc.i)) { byId.set(doc.i, doc); list.push(doc) }
  const ms = new MiniSearch({
    idField: 'i',
    fields: ['t', 'alt', 'kw', 'd', 'x'],
    storeFields: ['k'],
    tokenize,
    processTerm: term => (STOPWORDS.has(term) ? null : term),
    extractField: (doc, field) => (field === 'kw' ? (doc.kw || []).join(' ') : doc[field]),
    searchOptions: { boost: FIELD_BOOST },
  })
  ms.addAll(list)

  // 英文：只有最後一個詞（還在打的那個）做前綴比對，打完的詞照字比，免得 home 撈到 homework；4 個字母以上容許一點拼錯。
  // 中文已經切成單字＋雙字，不需要
  const baseOptions = {
    boost: FIELD_BOOST,
    prefix: (term, index, terms) => LATIN_TERM.test(term) && index === terms.length - 1 && term.length >= 2,
    fuzzy: term => (LATIN_TERM.test(term) && term.length >= 4 ? 0.15 : false),
  }
  function run(q, { kinds, loose, fields, combine } = {}) {
    const options = { ...baseOptions, combineWith: combine || (loose ? 'OR' : 'AND') }
    if (fields) options.fields = fields
    if (loose) options.tokenize = tokenizeLoose
    if (kinds?.length) { const set = new Set(kinds); options.filter = r => set.has(r.k) }
    return ms.search(q, options)
  }
  const queryWords = q => normalize(q).split(/[^\p{L}\p{N}]+/u).filter(w => w && !STOPWORDS.has(w))
  // 整句片語：多個詞的查詢（care home）原樣出現在這一筆裡，比詞散在各處的排前面
  const fullText = new Map()
  const textOf = doc => { let t = fullText.get(doc.i); if (t == null) fullText.set(doc.i, t = normalize([doc.t, doc.alt, doc.d, doc.x, ...(doc.kw || [])].join(' ')).replace(/[^\p{L}\p{N}]+/gu, ' ')); return t }
  const altTitle = doc => (doc.alt ? doc.alt.split('\n')[0] : '')

  /** 只排序，不產生摘要（浮層要先知道總筆數與各類筆數） */
  function rank(q, { kinds } = {}) {
    q = String(q ?? '').trim().slice(0, MAX_QUERY)
    if (!squash(q)) return []
    let raw = run(q, { kinds }), partial = false
    if (!raw.length) { raw = run(q, { kinds, loose: true }); partial = raw.length > 0 }
    if (!raw.length) return []
    const head = new Map(run(q, { kinds, loose: partial, fields: HEAD_FIELDS, combine: 'OR' }).map(r => [r.id, r.score]))
    const body = new Map(run(q, { kinds, loose: partial, fields: ['x'], combine: 'OR' }).map(r => [r.id, r.score]))
    const target = squash(q), words = queryWords(q)
    return raw.map(r => {
      const doc = byId.get(r.id)
      const title = normalize(doc.t), alt = normalize(altTitle(doc))
      // 取對數壓縮：欄位命中再多次，也不會讓類型權重失效
      let score = Math.log1p((head.get(r.id) || 0) + X_WEIGHT * Math.log1p(body.get(r.id) || 0))
      if (squash(doc.t) === target || squash(altTitle(doc)) === target) score *= 4 // 名字完全相等
      else if (words.length && words.every(w => title.includes(w))) score *= 2 // 查詢的每個詞都在名字裡
      else if (words.length && words.every(w => title.includes(w) || alt.includes(w))) score *= 1.5
      if (squash(doc.t).startsWith(target)) score *= 1.15
      if (words.length > 1 && textOf(doc).includes(words.join(' '))) score *= 1.8
      score *= (KIND_WEIGHT[doc.k] ?? 1) * (doc.off ? OFF_WEIGHT : 1)
      return { doc, score, partial }
    }).sort((a, b) => b.score - a.score || a.doc.t.length - b.doc.t.length)
  }

  const decorate = (results, q) => results.map(r => ({ ...r, titleHtml: highlightHtml(r.doc.t, q), snippet: makeSnippet(r.doc, q) }))
  const search = (q, { kinds, limit = 50 } = {}) => decorate(rank(q, { kinds }).slice(0, limit), q)

  /** 查不到時建議較短的詞：拆開、中文取前後兩字與每一對相鄰的字，只留真的有結果的 */
  function suggest(q, max = 4) {
    q = String(q ?? '').trim().slice(0, MAX_QUERY)
    const candidates = new Set()
    for (const part of queryWords(q)) {
      candidates.add(part)
      const chars = Array.from(part)
      if (CJK_TEST.test(part) && chars.length >= 3) for (let i = 0; i + 1 < chars.length; i++) candidates.add(chars[i] + chars[i + 1])
      else if (!CJK_TEST.test(part) && part.length >= 6) candidates.add(part.slice(0, Math.ceil(part.length * 0.7)))
    }
    candidates.delete(normalize(q))
    const out = []
    for (const word of candidates) { const n = run(word).length; if (n) out.push({ word, n }) }
    return out.sort((a, b) => b.n - a.n).slice(0, max).map(x => x.word)
  }

  return { rank, decorate, search, suggest, docs: list, byId, size: list.length }
}

export { groupResults, countByKind } from './group.mjs'
