// 全站搜尋索引：內容（build-content.mjs 組好的 content 物件）＋路由清單 → 某個語系的搜尋文件。
// build-content.mjs 寫成 src/generated/search.<語系>.json，瀏覽器在打開搜尋時才用 import() 載入（不進首屏）；
// 測試（search.test.mjs）也直接呼叫這一支。欄位：
//   i 跨語系不變的鍵、k 類型（src/search/kinds.mjs）、t 名字、alt 另一語的名字＋摘要開頭、d 摘要、x 正文、kw 關鍵詞、
//   u 正式網址的路徑（職缺 /openings/#<id>、研究摘錄 /report/#f-<id>）、tag 結果旁的一行小字、off 已截止、img 未來職業插圖
import { KINDS } from '../src/search/kinds.mjs'

export { KINDS }
export const LIMITS = { summary: 160, alt: 80, body: 1500 }
const BROWSE_PAGES = ['home', 'future', 'emerging', 'atlas', 'openings', 'report', 'tree']

const flat = v => (v == null ? [] : Array.isArray(v) ? v.flatMap(flat) : typeof v === 'object' ? Object.values(v).flatMap(flat) : [String(v)])
const join = (...parts) => flat(parts).map(s => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean).join(' ')
const clip = (s, n) => { const a = Array.from(String(s ?? '').trim()); return a.length > n ? a.slice(0, n).join('') + '…' : a.join('') }
/** 摘要放得下就不在正文重複一次（索引小一點）；放不下才把全文放進正文 */
const rest = s => (Array.from(String(s ?? '').trim()).length > LIMITS.summary ? s : '')

/** 一個語系的搜尋文件。routes 用來決定哪些列表頁存在、組正式網址 */
export function searchDocs(content, code, routes) {
  const L = content.locales.find(x => x.code === code)
  const O = content.locales.find(x => x.code !== code)
  if (!L || !O) throw new Error(`search-index: 沒有語系 ${code}`)
  const en = code === 'en', oen = O.code === 'en'
  const u = content.ui[code], uo = content.ui[O.code]
  const at = p => `${L.prefix}${p}`
  const pick = (o, f, isEn) => o[`${f}_${isEn ? 'en' : 'zh'}`] ?? ''
  const alt = (name, summary) => [name, clip(summary, LIMITS.alt)].filter(Boolean).join('\n')
  const docs = []

  // 未來職業：名字、一句話、主題；正文是一天、為什麼、場景、情境、對話、擔心、時間軸、從舊職業帶走什麼、怎麼開始
  for (const j of content.jobs) {
    const t = j.i18n[code], o = j.i18n[O.code]
    docs.push({
      i: `future:${j.slug}`, k: 'future', t: t.name, alt: alt(o.name, o.summary), d: clip(t.summary, LIMITS.summary),
      x: clip(join(t.day, t.why, t.scene, t.situations, (t.dialogue || []).map(d => d.line), t.worries, t.timeline, t.roots, t.start), LIMITS.body),
      kw: [u.futureThemes[j.theme], uo.futureThemes[j.theme]].filter(Boolean), u: at(`/jobs/${j.slug}/`), tag: u.futureThemes[j.theme] || '',
      ...(j.illustration ? { img: { light: j.illustration.lightSm, dark: j.illustration.darkSm } } : {}),
    })
  }
  // 正在出現的職業（竄起職業）
  for (const e of content.emerging) {
    docs.push({
      i: `emerging:${e.id}`, k: 'emerging', t: en ? e.en : e.zh, alt: alt(oen ? e.en : e.zh, pick(e, 'what', oen)), d: clip(pick(e, 'what', en), LIMITS.summary),
      x: clip(join(rest(pick(e, 'what', en)), pick(e, 'from', en)), LIMITS.body), kw: [u.emergingCat[e.category]].filter(Boolean),
      u: at(`/emerging/${e.id}/`), tag: `${u.pages.emerging.since} ${e.since}　·　${u.status[e.status]}`,
    })
  }
  // 百種職業
  for (const o of content.occupations) {
    const lv = o.exposure?.level ?? 'none'
    docs.push({
      i: `atlas:${o.id}`, k: 'atlas', t: en ? o.en : o.zh, alt: alt(oen ? o.en : o.zh, pick(o, 'changing', oen)), d: clip(pick(o, 'changing', en), LIMITS.summary),
      x: clip(join(rest(pick(o, 'changing', en)), pick(o, 'staying', en)), LIMITS.body), kw: [`ISCO ${o.isco08}`, o.isco08],
      u: at(`/atlas/${o.id}/`), tag: `${u.exposure.label}${en ? ': ' : '：'}${u.exposure[lv]}`,
    })
  }
  // 職缺：連到職缺版上那一張卡（卡片有 id），不直接連到公司，結果列表裡看得到原始職缺在職缺版
  for (const p of content.openings) {
    const title = en ? p.title : (p.title_zh || p.title)
    const oTitle = oen ? p.title : (p.title_zh || p.title)
    const company = en ? p.company : (p.company_zh || p.company)
    docs.push({
      i: `opening:${p.id}`, k: 'opening', t: title, alt: alt(oTitle === title ? '' : oTitle, pick(p, 'why', oen)), d: clip(pick(p, 'why', en), LIMITS.summary),
      x: clip(join(rest(pick(p, 'why', en)), p.quote), LIMITS.body), kw: [...new Set([p.company, p.company_zh, p.location, u.emergingCat[p.category]].filter(Boolean))],
      u: at(`/openings/#${p.id}`), tag: [company, p.location].filter(Boolean).join('　·　'), ...(p.status === 'closed' ? { off: true } : {}),
    })
  }
  // 分析報告的研究摘錄：名字就是那一句主張；連到報告裡那一筆（收在可展開的區塊裡，頁面會自動打開）
  for (const f of content.findings) {
    docs.push({
      i: `finding:${f.id}`, k: 'finding', t: pick(f, 'claim', en), alt: clip(pick(f, 'claim', oen), LIMITS.alt), d: clip(pick(f, 'caveat', en), LIMITS.summary),
      x: clip(join(f.figure, f.source.title, f.source.publisher, f.source.locator), LIMITS.body), kw: [f.source.publisher, String(f.source.year)],
      u: at(`/report/#f-${f.id}`), tag: `${f.source.publisher}${en ? ', ' : '，'}${f.source.year}`,
    })
  }
  // 頁面：主要列表頁與三份說明書（只收這個語系真的有的路由）
  const has = page => routes.some(r => r.locale === code && r.page === page)
  for (const page of BROWSE_PAGES.filter(has)) {
    const name = page === 'home' ? u.siteTitle : u.nav[page]
    const oname = page === 'home' ? uo.siteTitle : uo.nav[page]
    const desc = page === 'home' ? u.siteDescription : page === 'report' ? (content.report?.[code]?.subtitle || u.pages.report.lede) : (u.explore[page] || u.pages[page]?.lede || '')
    docs.push({ i: `page:${page}`, k: 'page', t: name, alt: oname, d: clip(desc, LIMITS.summary), x: clip(join(u.pages[page]?.lede, page === 'report' ? content.report?.[code]?.title : ''), LIMITS.body), kw: [], u: at(page === 'home' ? '/' : `/${page}/`), tag: '' })
  }
  for (const r of routes.filter(x => x.locale === code && x.page === 'guide')) {
    const g = content.guides[r.slug][code], og = content.guides[r.slug][O.code]
    docs.push({ i: `guide:${r.slug}`, k: 'page', t: g.title, alt: og.title, d: clip(g.lede, LIMITS.summary), x: clip(join(g.card, g.eyebrow), LIMITS.body), kw: [], u: r.path, tag: g.eyebrow })
  }
  return docs
}

/** 每一類應該有幾筆（測試與建置的守恆檢查用；數字從內容算，不寫死） */
export function expectedCounts(content, code, routes) {
  const pages = routes.filter(r => r.locale === code && (BROWSE_PAGES.includes(r.page) || r.page === 'guide')).length
  return { future: content.jobs.length, emerging: content.emerging.length, atlas: content.occupations.length, opening: content.openings.length, finding: content.findings.length, page: pages }
}
