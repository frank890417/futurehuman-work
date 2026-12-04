#!/usr/bin/env node
// 預渲染：用 React 自己的 renderToString（.ssr/entry-server.js），把每條路由寫成 dist/<路徑>/index.html，
// 另外產 404.html（每個語系各一份，Cloudflare 會回最近的那一份）與 sitemap.xml。任何一條失敗整個建置就停。
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const DIST = path.resolve('dist'), SITE = 'https://futurehuman.work'
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8')
const { render, ROUTES } = await import(pathToFileURL(path.resolve('.ssr/entry-server.js')).href)
import { contentLastmod } from './content-lastmod.mjs'
// 內容真實修改日：sitemap 的 lastmod 與頁面 JSON-LD 的 dateModified 共用（seo.ts 從 globalThis 讀）
const LASTMOD = contentLastmod(ROUTES)
globalThis.__FH_LASTMOD = LASTMOD
// 分享圖的內容雜湊（scripts/og-images.mjs 先跑、寫在 .ssr/og-hashes.json）：og:image 網址帶 ?v=，圖改了網址就換，各平台才會重抓
const OG_HASHES = path.resolve('.ssr/og-hashes.json')
if (!fs.existsSync(OG_HASHES)) throw new Error('缺 .ssr/og-hashes.json：建置順序要先跑 scripts/og-images.mjs 再預渲染')
globalThis.__FH_OG = JSON.parse(fs.readFileSync(OG_HASHES, 'utf8'))
const CONTENT = JSON.parse(fs.readFileSync('src/generated/content.json', 'utf8'))
const LOCALES = CONTENT.locales

function page(pathname) {
  const r = render(pathname)
  const out = template
    .replace('<html lang="__LANG__" data-theme="dark">', `<html lang="${r.htmlLang}" data-theme="dark" data-route="${pathname}">`)
    .replace('<!--app-head-->', r.head)
    .replace('<!--app-html-->', r.html)
  if (out.includes('__LANG__') || out.includes('<!--app-')) throw new Error(`${pathname}: 範本佔位沒有換掉`)
  return out
}

for (const r of ROUTES) {
  const file = path.join(DIST, r.path.slice(1), 'index.html')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, page(r.path))
}
for (const l of LOCALES) fs.writeFileSync(path.join(DIST, l.prefix.slice(1), '404.html'), page(`${l.prefix}/404`))

// 圖片 sitemap：職業頁的主圖（那個職業的插圖，頁面上看得到）。Google 圖片搜尋與搜尋結果縮圖靠它找到圖
const JOB_IL = new Map(CONTENT.jobs.filter(j => j.illustration).map(j => [j.slug, j.illustration]))
const xml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const urls = ROUTES.map(r => {
  const alts = Object.entries(r.alternates).map(([hl, p]) => `    <xhtml:link rel="alternate" hreflang="${hl}" href="${SITE}${p}"/>`)
  alts.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${r.alternates[LOCALES[0].hreflang]}"/>`)
  const lm = LASTMOD[r.path] ? `\n    <lastmod>${LASTMOD[r.path]}</lastmod>` : ''
  const il = r.page === 'job' ? JOB_IL.get(r.slug) : null
  const img = il ? `\n    <image:image>\n      <image:loc>${SITE}${xml(il.light)}</image:loc>\n    </image:image>` : ''
  return `  <url>\n    <loc>${SITE}${r.path}</loc>${lm}\n${alts.join('\n')}${img}\n  </url>`
})
fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`)
// llms.txt（給 AI 讀的目錄）與 llms-full.txt（全文），照 openaudiovisual 的做法
const strip = h => h.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim()
const { ui, origin, jobs, occupations, emerging, findings, report } = CONTENT
const en = ui.en, zh = ui['zh-TW']
const list = (rows) => rows.join('\n')
// llms.txt 由 scripts/ai-layer.mjs 寫（單一寫入點，頁面段從路由清單導出）
const full = [
  `# futurehuman.work — full text (English)`, '', en.siteDescription, '',
  `## ${origin.en.title}`, strip(origin.en.html), '',
  `## Future jobs`, list(jobs.map(j => `- ${j.i18n.en.name}: ${j.i18n.en.summary}${j.kind === 'draft' ? ' (speculative draft)' : ''} ${SITE}/en/jobs/${j.slug}/`)), '',
  occupations.length ? `## 100 jobs and generative AI` : '', list(occupations.map(o => `- ${o.en} (ISCO-08 ${o.isco08}, exposure: ${o.exposure?.level ?? 'n/a'}${o.exposure?.source ? `, ${o.exposure.source}` : ''}): ${o.changing_en} Still human: ${o.staying_en}`)), '',
  emerging.length ? `## Jobs already emerging` : '', list(emerging.map(e => `- ${e.en} (since ~${e.since}, ${e.status}): ${e.what_en} Sources: ${e.evidence.map(x => x.url).join(' ')}`)), '',
  report.en ? `## ${report.en.title}` : '', report.en ? strip(report.en.blocks.filter(b => b.type === 'html').map(b => b.html).join('\n')) : '', '',
  findings.length ? `## Findings` : '', list(findings.map(f => `- ${f.claim_en} (${f.source.publisher} ${f.source.year}, ${f.source.url})`)),
].filter(x => x !== undefined).join('\n')
fs.writeFileSync(path.join(DIST, 'llms-full.txt'), full.replace(/\n{3,}/g, '\n\n') + '\n')

console.log(`✅ 預渲染 ${ROUTES.length} 條路由＋${LOCALES.length} 份 404＋sitemap.xml`)
