#!/usr/bin/env node
// 部署前閘門（照 monolab-world-v2／cheyuwu.com 的 verify-dist 規則）：任一條不過 ⇒ exit 1，CI 不部署。
//   ① 必要檔 ② 每條路由都有 index.html，且 <html lang> 對、整頁恰好一個 h1、canonical 唯一且指自己、
//      hreflang 只指向存在的路由且清單裡的對應都在、有 JSON-LD 且 url 對得上、沒有 noindex、有 GA4、主內容不是空的
//   ③ sitemap ＝ 路由清單（守恆）④ 每份 404 都 noindex ⑤ 範本佔位都換掉了 ⑥ 單檔 ≤ 25 MiB
//   ⑦ 職業頁的相關職業 3–4 張、不推自己、中英一致
//   ⑧ 搜尋與分享（2026-12-04）：title 太長只准拿掉中間的站名、og:image 帶內容雜湊且對得上、JSON-LD 主圖檔案在、
//      職業頁在 sitemap 有圖片且檔案在。檢查本身在 head-checks.mjs，反例在 head-checks.test.mjs
import fs from 'node:fs'
import path from 'node:path'
import { checkLocalImage, checkOgImage, checkTitle } from './head-checks.mjs'

const DIST = path.resolve('dist'), SITE = 'https://futurehuman.work'
const routes = JSON.parse(fs.readFileSync('src/generated/routes.json', 'utf8'))
const { locales } = JSON.parse(fs.readFileSync('src/generated/content.json', 'utf8'))
const GA = fs.readFileSync('src/config.ts', 'utf8').match(/G-[A-Z0-9]+/)[0]
const all = new Set(routes.map(r => r.path))
let failed = false
const fail = m => { console.error('❌ ' + m); failed = true }
const relatedSeen = {}
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]))

for (const f of ['index.html', 'sitemap.xml', 'robots.txt', 'favicon.svg', 'llms.txt', 'llms-full.txt', ...locales.map(l => path.join(l.prefix.slice(1), '404.html'))])
  if (!fs.existsSync(path.join(DIST, f))) fail(`缺 ${f}`)

for (const r of routes) {
  const file = path.join(DIST, r.path.slice(1), 'index.html')
  if (!fs.existsSync(file)) { fail(`${r.path}: 沒有 index.html`); continue }
  const html = fs.readFileSync(file, 'utf8')
  const loc = locales.find(l => l.code === r.locale)
  const lang = html.match(/<html[^>]*\slang="([^"]+)"/)?.[1]
  if (lang !== loc.htmlLang) fail(`${r.path}: lang=${lang}，應為 ${loc.htmlLang}`)
  const h1 = (html.match(/<h1[\s>]/g) || []).length
  if (h1 !== 1) fail(`${r.path}: h1 有 ${h1} 個`)
  const links = [...html.matchAll(/<link\s[^>]*>/g)].map(m => attrs(m[0]))
  const canon = links.filter(a => a.rel === 'canonical').map(a => a.href)
  if (canon.length !== 1 || canon[0] !== SITE + r.path) fail(`${r.path}: canonical ${JSON.stringify(canon)}`)
  const alts = links.filter(a => a.rel === 'alternate' && a.hreflang)
  for (const a of alts) if (!all.has(a.href.replace(SITE, ''))) fail(`${r.path}: hreflang ${a.hreflang} 指向不存在的 ${a.href}`)
  for (const [hl, p] of Object.entries(r.alternates)) if (!alts.some(a => a.hreflang === hl && a.href === SITE + p)) fail(`${r.path}: 缺 hreflang ${hl} → ${p}`)
  if (!alts.some(a => a.hreflang === 'x-default')) fail(`${r.path}: 缺 hreflang x-default`)
  if (/<meta name="robots" content="[^"]*noindex/.test(html)) fail(`${r.path}: 公開頁帶 noindex`)
  const ld = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(m => JSON.parse(m[1]))
  const nodes = ld.flatMap(s => s['@graph'] ?? [s])
  if (!nodes.some(s => s.url === SITE + r.path)) fail(`${r.path}: 缺 url 對得上的 JSON-LD`)
  if (!nodes.some(s => s['@id'] === `${SITE}${r.path}#webpage`)) fail(`${r.path}: JSON-LD 缺這一頁的 #webpage 節點`)
  // 給 AI 的發現連結每種恰好一個，而且指到真的檔案（技能反模式 22）；分享圖也要真的在
  const mdAlt = links.filter(a => a.rel === 'alternate' && a.type === 'text/markdown')
  if (mdAlt.length !== 1 || !fs.existsSync(path.join(DIST, mdAlt[0].href))) fail(`${r.path}: Markdown 版連結 ${JSON.stringify(mdAlt.map(a => a.href))} 不對或檔案不在`)
  if (links.filter(a => a.rel === 'describedby').length !== 1) fail(`${r.path}: describedby 要恰好一個`)
  const ogErr = checkOgImage(html.match(/<meta property="og:image" content="([^"]+)"/)?.[1], DIST, SITE)
  if (ogErr) fail(`${r.path}: ${ogErr}`)
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1]?.replace(/&amp;/g, '&') ?? ''
  const titleErr = checkTitle(title)
  if (titleErr) fail(`${r.path}: ${titleErr}`)
  const mainImg = nodes.find(s => s['@id'] === `${SITE}${r.path}#webpage`)?.primaryImageOfPage?.url
  const mainErr = checkLocalImage(mainImg, DIST, SITE)
  if (mainErr) fail(`${r.path}: JSON-LD 主圖 ${mainErr}`)
  if (!html.includes(GA)) fail(`${r.path}: 沒有 GA4（${GA}）`)
  const text = (html.match(/<main[\s\S]*?<\/main>/)?.[0] || '').replace(/<[^>]+>/g, '').trim()
  if (text.length < 30) fail(`${r.path}: 主內容太少（${text.length} 字）`)
  // ⑦ 職業頁底下的「相關職業」：3–4 張、不推自己、中英同一組同一個順序（規則 scripts/related-jobs.mjs）
  if (r.page === 'job') {
    const sec = html.match(/<section class="related-jobs"[\s\S]*?<\/section>/)?.[0] || ''
    const got = [...new Set([...sec.matchAll(/href="(?:\/en)?\/jobs\/([a-z0-9-]+)\/"/g)].map(m => m[1]))]
    if (got.length < 3 || got.length > 4) fail(`${r.path}: 相關職業有 ${got.length} 張，要 3 到 4 張`)
    if (got.includes(r.slug)) fail(`${r.path}: 相關職業推到自己`)
    ;(relatedSeen[r.slug] ??= []).push(got.join(','))
  }
}
for (const [slug, v] of Object.entries(relatedSeen)) if (v.length !== locales.length || new Set(v).size !== 1) fail(`/jobs/${slug}/: 中英的相關職業不一樣（${v.join(' ／ ')}）`)

const sm = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8')
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(SITE, ''))
if (locs.length !== routes.length || locs.some(l => !all.has(l))) fail(`sitemap 守恆失敗：${locs.length} vs ${routes.length}`)
// 圖片 sitemap：每個有插圖的職業頁恰好一張，檔案在
const smImgs = [...sm.matchAll(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<\/url>/g)].map(m => [m[1].replace(SITE, ''), [...m[0].matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(x => x[1].replace(/&amp;/g, '&'))])
const { jobs } = JSON.parse(fs.readFileSync('src/generated/content.json', 'utf8'))
const withIl = new Set(jobs.filter(j => j.illustration).map(j => j.slug))
for (const [p, imgs] of smImgs) {
  const r = routes.find(x => x.path === p)
  const want = r?.page === 'job' && withIl.has(r.slug) ? 1 : 0
  if (imgs.length !== want) fail(`sitemap ${p}: 圖片 ${imgs.length} 張，應為 ${want}`)
  for (const u of imgs) { const e = checkLocalImage(u, DIST, SITE); if (e) fail(`sitemap ${p}: ${e}`) }
}
for (const l of locales) {
  const f = path.join(DIST, l.prefix.slice(1), '404.html')
  if (fs.existsSync(f) && !/<meta name="robots" content="[^"]*noindex/.test(fs.readFileSync(f, 'utf8'))) fail(`${l.code} 的 404 沒有 noindex`)
}

let count = 0, bytes = 0
const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
  const p = path.join(d, e.name)
  if (e.isDirectory()) { walk(p); continue }
  count++; const s = fs.statSync(p).size; bytes += s
  if (s > 25 * 1048576) fail(`${path.relative(DIST, p)} 超過 25 MiB`)
  if (/\.html$/.test(p) && /__LANG__|<!--app-/.test(fs.readFileSync(p, 'utf8'))) fail(`${path.relative(DIST, p)} 範本佔位沒換掉`)
} }
walk(DIST)

// 全站搜尋（2026-12-04）：每一頁的頁首都有連到同語系 /search/ 的入口；中英索引是獨立的檔，任何一頁都不在首屏預載索引或引擎
const assets = fs.readdirSync(path.join(DIST, 'assets'))
for (const l of locales) if (!assets.some(f => f.startsWith(`search.${l.code}-`) && f.endsWith('.js'))) fail(`缺 ${l.code} 的搜尋索引檔（assets/search.${l.code}-*.js）`)
for (const r of routes) {
  const file = path.join(DIST, r.path.slice(1), 'index.html')
  if (!fs.existsSync(file)) continue
  const html = fs.readFileSync(file, 'utf8'), prefix = locales.find(l => l.code === r.locale).prefix
  if (!html.includes(`class="search-open" href="${prefix}/search/"`)) fail(`${r.path}: 頁首沒有連到 ${prefix}/search/ 的搜尋入口`)
  if (/<link[^>]+rel="modulepreload"[^>]+(search\.|engine-|SearchOverlay)/.test(html)) fail(`${r.path}: 首屏預載了搜尋索引或引擎`)
}

if (failed) process.exit(1)
console.log(`✅ dist 驗收通過：${routes.length} 條路由逐頁檢查、sitemap 守恆、${locales.length} 份 404 皆 noindex、${count} 檔、${(bytes / 1024).toFixed(0)} KB`)
