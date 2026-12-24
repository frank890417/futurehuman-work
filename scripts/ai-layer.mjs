#!/usr/bin/env node
// 給 AI 代理讀的資料層（seo-geo-aeo 技能 §L3 最小版）：在預渲染之後跑，來源只有已渲染的公開頁面與 content/。
//   /ai/pages/…md   每一頁 <main> 的 Markdown 版（頁面 <head> 有 rel="alternate" type="text/markdown" 指過來）
//   /ai/manifest.json 版本、涵蓋範圍、每頁的正式網址、語言、Markdown 網址、修改時間
//   /llms.txt        精選目錄。頁面段從路由清單導出，新頁不會只進 sitemap 而漏掉這裡（技能反模式 27）
// 長度上限 5,000 字元寫在這裡，超過就讓建置失敗。不放隱藏指示、不寫會過期的數字（數字都從資料算）。
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { pathToFileURL } from 'node:url'
import TurndownService from 'turndown'

const DIST = path.resolve('dist'), SITE = 'https://futurehuman.work'
const { ROUTES, og } = await import(pathToFileURL(path.resolve('.ssr/entry-server.js')).href)
const CONTENT = JSON.parse(fs.readFileSync('src/generated/content.json', 'utf8'))
const LASTMOD = (() => { // 從 sitemap 讀回 prerender 算好的修改時間（不重算）
  const xml = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8'), out = {}
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)) out[m[1].replace(SITE, '')] = m[2]
  return out
})()

const md = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced' })
md.remove(['script', 'style', 'svg', 'canvas', 'button', 'form', 'input', 'select', 'noscript'])
md.addRule('absLinks', { filter: 'a', replacement: (text, node) => { const h = node.getAttribute('href') || ''; const t = text.trim(); if (!t) return ''; return h && !h.startsWith('#') ? `[${t}](${h.startsWith('/') ? SITE + h : h})` : t } })
md.addRule('dropImg', { filter: 'img', replacement: () => '' })
const mdFile = p => `/ai/pages${p === '/' ? '/index' : p.replace(/\/$/, '')}.md`

const pages = []
for (const r of ROUTES) {
  const html = fs.readFileSync(path.join(DIST, r.path.slice(1), 'index.html'), 'utf8')
  // 首頁的頁首（標題、引言、入口）在 <main> 外面，一起收；其他頁只收 <main>。
  // 頁首的 class 不只一個（hero hero-walk）；最後面那支走路的隊伍（.procession，27 個職業名＋暫停鈕）是裝飾，不收
  const hero = r.page === 'home' ? (html.match(/<header class="hero(?: [^"]*)?">([\s\S]*?)<\/header>\s*<main/)?.[1] ?? '').replace(/<div class="procession"[\s\S]*$/, '') : ''
  if (r.page === 'home' && !/<h1[\s>]/.test(hero)) throw new Error(`${r.path}: 首頁頁首沒收到標題（header 的 class 或結構改了？）`)
  const main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1]
  if (!main) throw new Error(`${r.path}: 找不到 <main>`)
  const d = og(r.path)
  const url = SITE + r.path
  const body = md.turndown(hero + main).replace(/\n{3,}/g, '\n\n').trim()
  const head = [`---`, `title: ${JSON.stringify(d.title)}`, `url: ${url}`, `lang: ${r.locale}`, ...(LASTMOD[r.path] ? [`modified: ${LASTMOD[r.path]}`] : []), `license: CC BY 4.0 (text and data), third-party data under their own terms`, `---`, '']
  const text = head.join('\n') + body + '\n'
  const file = path.join(DIST, mdFile(r.path))
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, text)
  pages.push({ url, lang: r.locale, page: r.page, title: d.title, markdown: SITE + mdFile(r.path), modified: LASTMOD[r.path] ?? null, sha256: crypto.createHash('sha256').update(text).digest('hex').slice(0, 16) })
}

// 給代理的資料檔（/for/agents/ 有說明）：只放已公開的欄位，附各自的出處與授權說明
const { occupations: OCC, emerging: EM, openings: OP, jobs: JB } = CONTENT
const pageUrl = (p, l) => `${SITE}${l === 'en' ? '/en' : ''}${p}`
const data = {
  'occupations.json': { about: 'A hundred common jobs. Exposure = generative-AI exposure level from the ILO 2025 index (Gmyrek et al., WP140, CC BY 4.0, adapted); it describes exposure, not replacement. paths (some jobs only) = where a person could go next; evidence is transition (a source describes the move), similar (O*NET related occupations, US data, not observed moves) or inference (our own idea). Includes information from O*NET OnLine by USDOL/ETA (CC BY 4.0, modified by futurehuman.work; not endorsed by USDOL/ETA).', license: 'CC BY 4.0',
    items: OCC.map(o => ({ id: o.id, isco08: o.isco08, group: o.group, en: o.en, zh: o.zh, exposure: o.exposure, employment: o.employment ?? null, changing_en: o.changing_en, changing_zh: o.changing_zh, staying_en: o.staying_en, staying_zh: o.staying_zh, emergingInto: o.emergingInto, growsInto: o.growsInto, paths: o.paths ?? [], sources: o.evidence, page: { en: pageUrl(`/atlas/${o.id}/`, 'en'), zh: pageUrl(`/atlas/${o.id}/`, 'zh') } })) },
  'emerging.json': { about: 'Jobs people already do in the AI era, each with public sources.', license: 'CC BY 4.0',
    items: EM.map(e => ({ ...e, page: { en: pageUrl(`/emerging/${e.id}/`, 'en'), zh: pageUrl(`/emerging/${e.id}/`, 'zh') } })) },
  'openings.json': { about: 'Real job postings linked to the employers\' own pages. A script re-checks every link weekly; check lastChecked and apply on the employer\'s page. Logos are trademarks used only to identify the company.', license: 'CC BY 4.0 for our text (why_*); postings belong to the employers',
    items: OP.map(o => ({ id: o.id, status: o.status, company: o.company, company_zh: o.company_zh, title: o.title, title_zh: o.title_zh, location: o.location, region: o.region ?? null, category: o.category, url: o.url, salary: o.salary ?? null, posted: o.posted ?? null, firstSeen: o.firstSeen, lastChecked: o.lastChecked, closedOn: o.closedOn ?? null, related_emerging: o.related_emerging ?? null, why_en: o.why_en, why_zh: o.why_zh })) },
  'future-jobs.json': { about: 'Speculative future jobs. They do not exist yet. kind=conversation: the name, summary and quote came from Che-Yu Wu and Jenny\'s recorded conversation (2026-11-23); kind=draft was drafted with AI help. The longer sections (situations, scene, dialogue, worries, timeline, roots, start) were drafted with AI help for every job and are labelled as imagined on each page; sectionsPending=true means they are not written yet. Each job has an illustration (transparent WebP, light and dark versions) generated with Google Gemini from a written prompt; the illustrations are not covered by the CC BY 4.0 licence.', license: 'CC BY 4.0',
    items: JB.map(j => ({ slug: j.slug, kind: j.kind, theme: j.theme ?? null, growsFrom: j.growsFrom, credit: j.credit ?? null, quote: j.quote ?? null, signals: j.signals ?? [], sectionsPending: !!j.sectionsPending, en: j.i18n.en, zh: j.i18n['zh-TW'], page: { en: pageUrl(`/jobs/${j.slug}/`, 'en'), zh: pageUrl(`/jobs/${j.slug}/`, 'zh') },
      illustration: j.illustration ? { light: SITE + j.illustration.light, dark: SITE + j.illustration.dark } : null })) },
}
fs.mkdirSync(path.join(DIST, 'ai', 'data'), { recursive: true })
for (const [f, v] of Object.entries(data)) fs.writeFileSync(path.join(DIST, 'ai', 'data', f), JSON.stringify({ site: SITE, ...v, count: v.items.length }, null, 1) + '\n')

const revision = crypto.createHash('sha256').update(pages.map(p => p.sha256).join('')).digest('hex').slice(0, 12)
fs.mkdirSync(path.join(DIST, 'ai'), { recursive: true })
fs.writeFileSync(path.join(DIST, 'ai', 'manifest.json'), JSON.stringify({
  name: 'futurehuman.work', description: CONTENT.ui.en.siteDescription, revision, generated: new Date().toISOString(),
  languages: CONTENT.locales.map(l => l.code), license: { text: 'CC BY 4.0', code: 'MIT', thirdParty: 'ILO WP140 data CC BY 4.0 (adapted), BLS public domain, company logos are trademarks' },
  scope: 'Only what is published on futurehuman.work. Future jobs are speculative and labelled as such; research entries link their sources.',
  llms: `${SITE}/llms.txt`, sitemap: `${SITE}/sitemap.xml`, fullText: `${SITE}/llms-full.txt`,
  data: Object.keys(data).map(f => `${SITE}/ai/data/${f}`), agentGuide: `${SITE}/en/for/agents/`, contact: 'hello@futurehuman.work',
  pages,
}, null, 1) + '\n')

// llms.txt：主要頁面兩種語言，各一句說明（說明取該頁自己的 description，不另寫一份）
const { jobs, occupations, emerging, findings, openings } = CONTENT
const mainPages = ['home', 'guide', 'tree', 'atlas', 'emerging', 'openings', 'future', 'report']
// 投稿說明（/for/contributors/）是給人的：llms.txt 有 5,000 字元上限，不放在 Read 段的長描述裡，改在 Query 段用一行短連結列出
const listed = mainPages.flatMap(pg => ROUTES.filter(r => r.page === pg && !(r.page === 'guide' && r.slug === 'contributors')))
const desc = r => { const m = fs.readFileSync(path.join(DIST, r.path.slice(1), 'index.html'), 'utf8').match(/<meta name="description" content="([^"]*)"/)?.[1] ?? ''; return m.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;/g, "'") }
const line = r => `- [${og(r.path).title}](${SITE}${r.path}): ${desc(r)} Markdown: ${SITE}${mdFile(r.path)}`
const llms = `# futurehuman.work / 未來世界的人類職業

> ${CONTENT.ui.en.siteDescription}
> ${CONTENT.ui['zh-TW'].siteDescription}
> Traditional Chinese at /, English at /en/. Every page has a Markdown version (linked in its <head> and listed in the manifest). Cite the canonical page URL.

## Read
${listed.filter(r => r.locale === 'en').map(line).join('\n')}

## 中文
${listed.filter(r => r.locale !== 'en').map(r => `- [${og(r.path).title}](${SITE}${r.path})`).join('\n')}

## Query
- [Agent guide](${SITE}/en/for/agents/): how to read this site on behalf of a person, and how to cite it.
- [Contribute](${SITE}/en/for/contributors/) / [一起寫](${SITE}/for/contributors/): how people send future jobs, sources and corrections.
- [Site search](${SITE}/en/search/) / [搜尋](${SITE}/search/): add ?q=<words>. It runs in the browser for people; agents should read the data below.
- Data: ${Object.keys(data).map(f => `[${f}](${SITE}/ai/data/${f})`).join(', ')}.
- [Manifest](${SITE}/ai/manifest.json): every page with language, Markdown URL and modified time (${pages.length} pages).
- Detail pages follow the URL patterns /atlas/<id>/ (${occupations.length} past jobs, ISCO-08), /emerging/<id>/ (${emerging.length} emerging roles), /jobs/<slug>/ (${jobs.length} future jobs). Add /en in front for English.

## Scope
Only what is published here. Future jobs are speculative (drafted with AI where marked) and say so on the page. Exposure levels come from the ILO's 2025 index (Gmyrek et al., WP140, CC BY 4.0, adapted) and describe exposure, not replacement. Openings link the employers' own postings (${openings.filter(o => o.status === 'open').length} open). ${findings.length} sourced findings back the report. Text and data CC BY 4.0, code MIT. Contact: hello@futurehuman.work.

## Optional
- [Full text](${SITE}/llms-full.txt): all main text in English, one file.
- [Sitemap](${SITE}/sitemap.xml)
`
if (llms.length > 5000) throw new Error(`llms.txt ${llms.length} 字元，超過 5,000 上限`)
const missing = ROUTES.filter(r => [...mainPages, 'search'].includes(r.page) && !llms.includes(`${SITE}${r.path})`))
if (missing.length) throw new Error(`llms.txt 漏了主要頁面：${missing.map(r => r.path).join(' ')}`)
fs.writeFileSync(path.join(DIST, 'llms.txt'), llms)
console.log(`✅ AI 資料層：${pages.length} 頁 Markdown、manifest（revision ${revision}）、llms.txt ${llms.length} 字元`)
