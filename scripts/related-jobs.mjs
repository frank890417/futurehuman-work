// 職業頁底下的「相關職業」：建置時從現有資料算，同一份資料每次算出一樣的結果，不手寫進 md。
// 規則（PR 內文同一份）：
//   1. 打分：內文互相提到對方的名字 +4；每個共同的「正在出現的職業」（signals）+2；
//      每個共同的來源職業（growsFrom）+2；同主題 +1。
//   2. 每頁推 COUNT 個，不推自己。跟這頁有共同來源職業的最多 SAME_ROOT_MAX 個：
//      演化圖譜已經列了「同源的其他未來職業」，這裡把位置留給不同源但相關的職業。
//      不同源的候選不夠，才再補同源的。
//   3. 同分時，order 比較接近的先（網站上排得近的職業），再依代號排。
export const COUNT = 4
export const SAME_ROOT_MAX = 2

const LOCS = ['zh-TW', 'en']

// 一個職業頁上所有寫出來的字（含對談原句），用來找「有沒有提到別的職業」
function textOf(job) {
  const parts = []
  const walk = v => {
    if (typeof v === 'string') parts.push(v)
    else if (Array.isArray(v)) v.forEach(walk)
    else if (v && typeof v === 'object') Object.values(v).forEach(walk)
  }
  for (const l of LOCS) walk(job.i18n?.[l])
  if (job.quote) for (const l of LOCS) walk(job.quote[l])
  return parts.join('\n')
}

const shared = (a = [], b = []) => a.filter(x => b.includes(x)).length

export function scorePair(a, b, texts) {
  const names = j => LOCS.map(l => j.i18n?.[l]?.name).filter(Boolean)
  const mentions = (x, y) => names(y).some(n => texts.get(x.slug).toLowerCase().includes(n.toLowerCase()))
  let s = 0
  if (mentions(a, b) || mentions(b, a)) s += 4
  s += 2 * shared(a.signals, b.signals)
  s += 2 * shared(a.growsFrom, b.growsFrom)
  if (a.theme && a.theme === b.theme) s += 1
  return s
}

/** jobs：[{ slug, order, theme, growsFrom, signals, quote, i18n }]。回傳 { slug: [相關職業代號…] } */
export function relatedJobs(jobs) {
  const list = [...jobs].sort((a, b) => a.slug.localeCompare(b.slug)) // 輸入順序不影響結果
  const texts = new Map(list.map(j => [j.slug, textOf(j)]))
  const out = {}
  for (const job of list) {
    const ranked = list.filter(j => j.slug !== job.slug)
      .map(j => ({ j, score: scorePair(job, j, texts), sameRoot: shared(job.growsFrom, j.growsFrom) > 0 }))
      .sort((x, y) => y.score - x.score
        || Math.abs((x.j.order ?? 999) - (job.order ?? 999)) - Math.abs((y.j.order ?? 999) - (job.order ?? 999))
        || x.j.slug.localeCompare(y.j.slug))
    const pick = []
    for (const c of ranked) {
      if (pick.length === COUNT) break
      if (c.score <= 0) continue
      if (c.sameRoot && pick.filter(p => p.sameRoot).length >= SAME_ROOT_MAX) continue
      pick.push(c)
    }
    // 不同源的候選不夠：照分數補同源的，再不夠才補分數 0 的（照 order 遠近）
    for (const c of ranked) {
      if (pick.length === COUNT) break
      if (!pick.includes(c)) pick.push(c)
    }
    // 顯示順序照分數高低（同分照上面的排序），不照挑的先後
    out[job.slug] = ranked.filter(c => pick.includes(c)).map(c => c.j.slug)
  }
  return out
}
