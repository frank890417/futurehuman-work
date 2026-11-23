#!/usr/bin/env node
// 預渲染：用 React 自己的 renderToString（.ssr/entry-server.js），把每條路由寫成 dist/<路徑>/index.html，
// 另外產 404.html（每個語系各一份，Cloudflare 會回最近的那一份）與 sitemap.xml。任何一條失敗整個建置就停。
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const DIST = path.resolve('dist'), SITE = 'https://futurehuman.work'
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8')
const { render, ROUTES } = await import(pathToFileURL(path.resolve('.ssr/entry-server.js')).href)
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

const today = new Date().toLocaleDateString('sv-SE')
const urls = ROUTES.map(r => {
  const alts = Object.entries(r.alternates).map(([hl, p]) => `    <xhtml:link rel="alternate" hreflang="${hl}" href="${SITE}${p}"/>`)
  alts.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${r.alternates[LOCALES[0].hreflang]}"/>`)
  return `  <url>\n    <loc>${SITE}${r.path}</loc>\n    <lastmod>${today}</lastmod>\n${alts.join('\n')}\n  </url>`
})
fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`)
// llms.txt（給 AI 讀的目錄）與 llms-full.txt（全文），照 openaudiovisual 的做法
const strip = h => h.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim()
const { ui, origin, jobs, occupations, emerging, findings, report } = CONTENT
const en = ui.en, zh = ui['zh-TW']
const list = (rows) => rows.join('\n')
fs.writeFileSync(path.join(DIST, 'llms.txt'), `# futurehuman.work

> ${en.siteDescription}
> ${zh.siteDescription}

Bilingual (Traditional Chinese at /, English at /en/). Research entries cite their sources. Speculative future jobs are labelled as drafts.

## Pages
- [Home / 首頁](${SITE}/): origin essay, engineer future map experiment, first jobs
- [100 jobs / 百種職業](${SITE}/atlas/): ${occupations.length} common occupations with generative-AI exposure and what is changing
- [Emerging / 竄起職業](${SITE}/emerging/): ${emerging.length} jobs the AI era has already created, with sources
- [Future jobs / 未來職業](${SITE}/future/): ${jobs.length} future jobs
- [Report / 分析報告](${SITE}/report/): analysis of how work is changing, ${findings.length} sourced findings
- English versions: prefix any path with /en

## Full text
- [llms-full.txt](${SITE}/llms-full.txt)
- [sitemap.xml](${SITE}/sitemap.xml)
`)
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
