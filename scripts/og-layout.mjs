// 分享圖的排字（scripts/og-images.mjs 用）：估字寬、斷行、替標題挑字級。純函式，測試在 og-layout.test.mjs。
// 字寬是粗估（em）：中日韓全形 1、拉丁大寫 0.62、小寫與數字 0.54、空白 0.28、標點 0.32。
// 2026-12-04 用 resvg 實量過：英文長標題估多約 5%、中文剛好，所以估出來放得下就真的放得下。

export const cw = ch => /[⺀-鿿豈-﫿＀-￯　-〿]/.test(ch) ? 1 : ch === ' ' ? 0.28 : /[A-Z]/.test(ch) ? 0.62 : /[.,;:'’!|()\-]/.test(ch) ? 0.32 : 0.54
export const width = (s, size) => [...s].reduce((a, c) => a + cw(c), 0) * size
// 英文字連同前後的括號、句讀算一個單位：「(CoWoS)」不會斷成「( / CoWoS)」
const tokens = s => s.match(/[([]?[A-Za-z0-9’'.\-]+[)\],.;:!?]*|\s+|./gu) || []
const PUNCT = /^[,.;:!?)\]，。、；：！？」』）]$/ // 不放行首的標點，超出一點也跟著上一行

/** 斷行：英文以字為單位、中文以字元為單位。回傳所有行（不截斷） */
export function wrapAll(text, size, maxW) {
  const lines = []; let cur = '', w = 0
  for (const t of tokens(String(text).replace(/\s+/g, ' ').trim())) {
    const tw = width(t, size)
    if (w + tw > maxW && cur.trim() && !PUNCT.test(t)) { lines.push(cur.trim()); cur = t.trim() ? t : ''; w = cur ? tw : 0 }
    else { cur += t; w += tw }
  }
  if (cur.trim()) lines.push(cur.trim())
  return lines
}

/** 斷行，超過 maxLines 就在最後一行收「…」：英文退到整個字，中文退到字元，再拿掉句尾標點 */
export function wrap(text, size, maxW, maxLines) {
  const lines = wrapAll(text, size, maxW)
  if (lines.length <= maxLines) return lines
  const keep = lines.slice(0, maxLines)
  let last = keep[maxLines - 1]
  const tooWide = s => width(s + '…', size) > maxW
  while (tooWide(last) && last.length) last = / \S+$/.test(last) && /[A-Za-z]$/.test(last) ? last.replace(/ \S+$/, '') : [...last].slice(0, -1).join('')
  keep[maxLines - 1] = last.replace(/[，、。,.;:：；\s]+$/, '') + '…'
  return keep
}

/** 中文標題先在標點後面斷（「被碰到，」｜「和被取代之間」），一段本身太寬才退回逐字斷 */
export function wrapPhrases(title, size, maxW) {
  if (!/[，、：；]/.test(title)) return wrapAll(title, size, maxW)
  const phrases = title.match(/[^，、：；]+[，、：；]?/g)
  const lines = []; let cur = ''
  for (const ph of phrases) {
    if (!cur || width(cur + ph, size) <= maxW) cur += ph
    else { lines.push(cur); cur = ph }
  }
  if (cur) lines.push(cur)
  return lines.flatMap(ln => width(ln, size) <= maxW ? [ln] : wrapAll(ln, size, maxW))
}

/**
 * 標題字級：由大到小試，兩行放得下就用；再小一點允許三行，最後四行。標題永遠不截斷，全部試完都放不下就丟錯（建置失敗，要人看）。
 * 每一行的寬度都不超過 maxW（標點跟著上一行的那一點也算進去）。
 * 換行的那幾級不收「最後一行只剩一兩個字」（給正在找方向的｜人）：先往下試，都不行才收。
 */
export const TITLE_STEPS = [[84, 2], [76, 2], [68, 2], [60, 3], [54, 3], [48, 3], [44, 4]]
export function fitTitle(title, maxW) {
  let fallback = null
  for (const [size, max] of TITLE_STEPS) {
    const lines = wrapPhrases(title, size, maxW)
    if (lines.length > max || !lines.every(ln => width(ln, size) <= maxW)) continue
    const orphan = lines.length > 1 && width(lines.at(-1), size) < size * 2.5
    if (!orphan) return { size, lines }
    fallback ??= { size, lines }
  }
  if (fallback) return fallback
  throw new Error(`分享圖標題放不下（${maxW}px，最小 ${TITLE_STEPS.at(-1)[0]}px ${TITLE_STEPS.at(-1)[1]} 行）：${title}`)
}
