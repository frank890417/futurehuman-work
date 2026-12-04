import type { Kind } from './kinds.mjs'

/** 一筆搜尋文件（scripts/search-index.mjs 產生） */
export interface SearchDoc {
  /** 跨語系不變的鍵，例如 future:dream-maker */
  i: string
  k: Kind
  /** 名字（這個語系） */
  t: string
  /** 另一個語系的名字＋換行＋摘要開頭：英文站打中文、中文站打英文也找得到 */
  alt?: string
  /** 摘要 */
  d: string
  /** 正文 */
  x?: string
  kw?: string[]
  /** 正式網址的路徑（含語系前綴，職缺與研究摘錄帶 #錨點） */
  u: string
  /** 結果旁邊的一行小字（主題、曝露程度、公司、出處） */
  tag?: string
  /** 已截止的職缺 */
  off?: boolean
  /** 未來職業的插圖（400 寬） */
  img?: { light: string; dark: string }
}
export interface Ranked { doc: SearchDoc; score: number; partial: boolean }
export interface Decorated extends Ranked { titleHtml: string; snippet: string }
export interface Engine {
  rank(q: string, opts?: { kinds?: Kind[] }): Ranked[]
  decorate(results: Ranked[], q: string): Decorated[]
  search(q: string, opts?: { kinds?: Kind[]; limit?: number }): Decorated[]
  suggest(q: string, max?: number): string[]
  docs: SearchDoc[]
  byId: Map<string, SearchDoc>
  size: number
}
export const FIELD_BOOST: Record<string, number>
export function escapeHtml(text: string): string
export function highlightHtml(text: string, q: string): string
export function makeSnippet(doc: SearchDoc, q: string, span?: number): string
export function createEngine(docs: SearchDoc[]): Engine
export { groupResults, countByKind, type Group } from './group.mjs'
