#!/usr/bin/env node
// 內容建置：content/ → src/generated/content.json（網站讀）＋ src/generated/routes.json（預渲染、sitemap、驗收都讀這一份）
// 也被 vite.config.ts 的外掛呼叫：開發中改 content/ 存檔就會自動重建。
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { marked } from 'marked'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const C = p => path.join(ROOT, 'content', p)
const OUT = path.join(ROOT, 'src', 'generated')

// 語系設定：新增語言＝這裡加一筆＋content 補翻譯。prefix 空字串＝放在網站根目錄。
export const LOCALES = [
  { code: 'zh-TW', htmlLang: 'zh-Hant-TW', hreflang: 'zh-TW', prefix: '', ogLocale: 'zh_TW' },
  { code: 'en', htmlLang: 'en', hreflang: 'en', prefix: '/en', ogLocale: 'en_US' },
]

const fail = msg => { throw new Error(`content: ${msg}`) }

export function buildContent() {
  const ui = JSON.parse(fs.readFileSync(C('ui.json'), 'utf8'))
  const map = JSON.parse(fs.readFileSync(C('engineer-map.json'), 'utf8'))

  const origin = {}
  for (const l of LOCALES) {
    const f = C(`origin.${l.code}.md`)
    if (!fs.existsSync(f)) fail(`缺 origin.${l.code}.md`)
    const { data, content } = matter(fs.readFileSync(f, 'utf8'))
    origin[l.code] = { title: data.title, note: data.note || '', html: marked.parse(content.trim()) }
  }

  const jobs = fs.readdirSync(C('jobs')).filter(f => f.endsWith('.md')).map(f => {
    const slug = f.replace(/\.md$/, '')
    if (!/^[a-z0-9-]+$/.test(slug)) fail(`職業檔名只能用小寫英文、數字、連字號：${f}`)
    const { data } = matter(fs.readFileSync(C(`jobs/${f}`), 'utf8'))
    for (const l of LOCALES) if (!data[l.code]?.name || !data[l.code]?.summary) fail(`${f} 缺 ${l.code} 的 name 或 summary`)
    if (data.proposer && !ui.people[data.proposer]) fail(`${f} 的 proposer「${data.proposer}」不在 ui.json 的 people`)
    const added = data.added instanceof Date ? data.added.toISOString().slice(0, 10) : String(data.added || '')
    return { slug, order: data.order ?? 999, proposer: data.proposer || null, added, source: data.source || null, namePending: !!data.namePending, i18n: Object.fromEntries(LOCALES.map(l => [l.code, data[l.code]])) }
  }).sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug))

  // 圖譜的連線要指到存在的節點
  const todayIds = new Set(map.today.map(r => r.id)), futureIds = new Set(map.future.map(r => r.id))
  for (const [a, b] of map.links) if (!todayIds.has(a) || !futureIds.has(b)) fail(`engineer-map 連線 ${a}→${b} 指到不存在的節點`)
  for (const f of map.future) if (f.jobSlug && !jobs.some(j => j.slug === f.jobSlug)) fail(`engineer-map ${f.id} 的 jobSlug ${f.jobSlug} 不存在`)
  delete map._說明

  // 路由清單：唯一一份
  const routes = []
  for (const l of LOCALES) {
    const alt = p => Object.fromEntries(LOCALES.map(x => [x.hreflang, `${x.prefix}${p}`]))
    routes.push({ path: `${l.prefix}/`, locale: l.code, page: 'home', alternates: alt('/') })
    for (const j of jobs) routes.push({ path: `${l.prefix}/jobs/${j.slug}/`, locale: l.code, page: 'job', slug: j.slug, alternates: alt(`/jobs/${j.slug}/`) })
  }

  fs.mkdirSync(OUT, { recursive: true })
  const write = (name, obj) => {
    const file = path.join(OUT, name), next = JSON.stringify(obj, null, 2) + '\n'
    if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== next) fs.writeFileSync(file, next)
  }
  write('content.json', { locales: LOCALES, ui, origin, jobs, map })
  write('routes.json', routes)
  return { jobs: jobs.length, routes: routes.length }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const r = buildContent()
  console.log(`✅ content：${r.jobs} 個職業、${r.routes} 條路由 → src/generated/`)
}
