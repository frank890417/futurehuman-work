// 切詞：建置、測試、瀏覽器查詢共用這一支（做法照 cheyuwu.com 的 src/search/tokenizer.mjs）。
// 中文（漢字、假名、諺文）每一段連續字切單字＋雙字，「造夢」「長照」這種部分詞才查得到；
// 其他文字用 \p{L}\p{N}+ 取詞。一律先 NFKC 再轉小寫（全形英數字也對得上）。
const CJK_CLASS = '\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Hangul}'
const SEGMENT = new RegExp(`([${CJK_CLASS}]+)|((?:(?![${CJK_CLASS}])[\\p{L}\\p{N}])+)`, 'gu')

export const CJK_TEST = new RegExp(`[${CJK_CLASS}]`, 'u')
export const normalize = text => String(text ?? '').normalize('NFKC').toLowerCase()

function* segments(text) {
  for (const m of normalize(text).matchAll(SEGMENT)) yield m[1] ? { cjk: true, text: m[1] } : { cjk: false, text: m[2] }
}

/** 索引與一般查詢：中文段 → 單字＋雙字；其他 → 整詞 */
export function tokenize(text) {
  const out = []
  for (const seg of segments(text)) {
    if (!seg.cjk) { out.push(seg.text); continue }
    const chars = Array.from(seg.text)
    for (const c of chars) out.push(c)
    for (let i = 0; i + 1 < chars.length; i++) out.push(chars[i] + chars[i + 1])
  }
  return out
}

/** 寬鬆查詢（每個詞都要有的查法查不到時，改成有一個就算）：中文段只留雙字，避免「的」「人」這種單字把全站撈出來 */
export function tokenizeLoose(text) {
  const out = []
  for (const seg of segments(text)) {
    if (!seg.cjk) { out.push(seg.text); continue }
    const chars = Array.from(seg.text)
    if (chars.length === 1) { out.push(chars[0]); continue }
    for (let i = 0; i + 1 < chars.length; i++) out.push(chars[i] + chars[i + 1])
  }
  return out
}

/** 比較標題用：去掉所有非字母數字（書名號、空白、標點） */
export const squash = text => normalize(text).replace(/[^\p{L}\p{N}]+/gu, '')
