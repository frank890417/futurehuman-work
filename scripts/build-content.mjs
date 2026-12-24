#!/usr/bin/env node
// 內容建置：content/ → src/generated/content.json（網站讀）＋ src/generated/routes.json（預渲染、sitemap、驗收都讀這一份）
// 也被 vite.config.ts 的外掛呼叫：開發中改 content/ 存檔就會自動重建。
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import matter from 'gray-matter'
import { marked } from 'marked'
import { searchDocs, expectedCounts, KINDS } from './search-index.mjs'
import { relatedJobs } from './related-jobs.mjs'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const C = p => path.join(ROOT, 'content', p)
const OUT = path.join(ROOT, 'src', 'generated')

// 語系設定：新增語言＝這裡加一筆＋content 補翻譯。prefix 空字串＝放在網站根目錄。
export const LOCALES = [
  { code: 'zh-TW', htmlLang: 'zh-Hant-TW', hreflang: 'zh-TW', prefix: '', ogLocale: 'zh_TW' },
  { code: 'en', htmlLang: 'en', hreflang: 'en', prefix: '/en', ogLocale: 'en_US' },
]

const fail = msg => { throw new Error(`content: ${msg}`) }

// 未來職業頁的必備區塊（規範 content/JOB-SECTIONS.md）。還沒寫完的標 sectionsPending: true 才放行。
const RANGE = { situations: [2, 3], dialogue: [4, 8], worries: [2, 4], start: [2, 4] }
const STAGE_KEYS = ['now', 'emerging', 'established', 'after']
export function checkSections(f, data, kind, ui) {
  const has = LOCALES.some(l => ['scene', 'situations', 'dialogue', 'worries', 'timeline', 'roots', 'start'].some(k => data[l.code]?.[k] != null))
  if (data.sectionsPending) {
    if (has && LOCALES.every(l => sectionProblems(data, l.code, kind, ui).length === 0) && (kind !== 'conversation' || data.quote)) fail(`${f} 的必備區塊都寫好了，拿掉 sectionsPending`)
    return
  }
  const probs = LOCALES.flatMap(l => sectionProblems(data, l.code, kind, ui).map(p => `${l.code} ${p}`))
  if (kind === 'conversation') {
    const q = data.quote
    if (!q) probs.push('對談長出來的職業要有 quote（逐字稿原句、who、date、at、zh-TW、en）')
    else for (const k of ['who', 'date', 'at', 'zh-TW', 'en']) if (!q[k]) probs.push(`quote 缺 ${k}`)
    if (q?.who && !ui.people[q.who]) probs.push(`quote.who「${q.who}」不在 ui.json 的 people`)
  }
  if (probs.length) fail(`${f} 的必備區塊不完整（規範 content/JOB-SECTIONS.md；還沒寫完先標 sectionsPending: true）：\n  - ${probs.join('\n  - ')}`)
}
function sectionProblems(data, lc, kind, ui) {
  const t = data[lc] || {}, out = []
  const str = v => typeof v === 'string' && v.trim().length > 0
  for (const k of ['day', 'why', 'scene']) if (!str(t[k])) out.push(`缺 ${k}`)
  for (const [k, [lo, hi]] of Object.entries(RANGE)) {
    const v = t[k]
    if (!Array.isArray(v) || v.length < lo || v.length > hi) out.push(`${k} 要 ${lo} 到 ${hi} 項（現在 ${Array.isArray(v) ? v.length : 0}）`)
  }
  if (Array.isArray(t.dialogue)) {
    const real = new Set(Object.values(ui.people).flatMap(p => Object.values(p)).concat(['哲宇', 'Che-Yu', '吳哲宇', 'Jenny']))
    for (const d of t.dialogue) {
      if (!str(d?.who) || !str(d?.line)) out.push('dialogue 每一行都要有 who 與 line')
      else if ([...real].some(n => d.who.includes(n))) out.push(`dialogue 的說話者「${d.who}」是真人，對話一律用虛構的角色`)
    }
  }
  if (!t.timeline || STAGE_KEYS.some(k => !str(t.timeline[k]))) out.push(`timeline 要有 ${STAGE_KEYS.join('、')} 四段`)
  const roots = t.roots || {}, from = data.growsFrom || []
  for (const g of from) if (!str(roots[g])) out.push(`roots 缺 ${g}（從這個舊職業帶走什麼）`)
  for (const g of Object.keys(roots)) if (!from.includes(g)) out.push(`roots 的 ${g} 不在 growsFrom`)
  const imagined = [t.scene, ...(t.situations || []), ...(t.dialogue || []).map(d => d?.line), ...(t.worries || []), ...Object.values(t.timeline || {}), ...(t.start || [])].filter(str)
  if (imagined.some(x => /(^|[^0-9])(19|20)[0-9]{2}([^0-9]|$)/.test(x))) out.push('想像的段落不寫年份（時間軸用「今天、開始有人做、變成一份工作、再往後」）')
  if (lc === 'zh-TW' && imagined.concat([t.day, t.why].filter(str)).some(x => /[；—]/.test(x))) out.push('中文不用分號與破折號')
  if (lc === 'zh-TW') out.push(...proseProblems(t))
  return out
}

// 文字標準（content/WRITING.md「建置會擋的」）：台灣文學與繪本的質地裡，機器量得到的那幾條。
const AI_PHRASES = ['賦能', '不僅', '不只是', '日新月異', '隨著科技', '至關重要', '扮演著', '無縫', '值得一提', '總而言之', '讓我們', '與此同時', '此外']
export function proseProblems(t) {
  const str = v => typeof v === 'string' && v.trim().length > 0
  const out = []
  const lines = (t.dialogue || []).map(d => d?.line).filter(str)
  const body = [t.scene, t.day, t.why, ...(t.situations || []), ...(t.worries || []), ...Object.entries(t.timeline || {}).filter(([k]) => k !== 'now').map(([, v]) => v), ...Object.values(t.roots || {}), ...(t.start || [])].filter(str)
  const all = body.concat(lines, [t.timeline?.now].filter(str))
  if (all.some(x => /[！!]/.test(x))) out.push('中文不用驚嘆號')
  if (all.some(x => x.includes('您'))) out.push('不用「您」')
  const hits = AI_PHRASES.filter(p => all.some(x => x.includes(p)))
  if (hits.length) out.push(`AI 腔的詞：${hits.join('、')}（WRITING.md）`)
  if (str(t.scene) && (t.scene.length < 120 || t.scene.length > 220)) out.push(`場景 120 到 220 字（現在 ${t.scene.length}）`)
  for (const l of lines) if (l.length > 40) out.push(`對話一行 40 字以內：「${l.slice(0, 16)}…」${l.length} 字`)
  for (const s of body.flatMap(x => x.split(/[。？]/)).map(x => x.trim())) if (s.length > 60) out.push(`一句 60 字以內：「${s.slice(0, 16)}…」${s.length} 字`)
  return out
}

// 舊職業的「可以往哪裡走」（content/atlas/occupations.json 的 paths，2026-12-24）。
// 每條路要標證據類型：transition＝有出處的實際轉職、similar＝能力相近、inference＝我們的推想。前兩種一定要有出處。
export const PATH_EVIDENCE = ['transition', 'similar', 'inference']
export function pathProblems(o, ids) {
  if (o.paths == null) return []
  if (!Array.isArray(o.paths) || !o.paths.length) return ['paths 要是有內容的清單，沒有路就整個拿掉']
  const str = v => typeof v === 'string' && v.trim().length > 0
  const out = [], seen = new Set()
  o.paths.forEach((p, i) => {
    const key = `${p.to?.kind}:${p.to?.id}`, at = `第 ${i + 1} 條（${key}）`
    if (!Object.hasOwn(ids, p.to?.kind) || !ids[p.to.kind].has(p.to.id)) out.push(`${at} 的目的地不存在`)
    if (key === `occupation:${o.id}`) out.push(`${at} 指到自己`)
    if (seen.has(key)) out.push(`${at} 重複`)
    seen.add(key)
    if (!PATH_EVIDENCE.includes(p.evidence)) out.push(`${at} 的 evidence 要是 ${PATH_EVIDENCE.join('、')} 其中一種`)
    for (const k of ['basis', 'carry', 'gap']) for (const l of ['zh', 'en']) if (!str(p[`${k}_${l}`])) out.push(`${at} 缺 ${k}_${l}`)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.checked || '') || Number.isNaN(Date.parse(p.checked))) out.push(`${at} 的 checked 要是查閱日 YYYY-MM-DD`)
    if (!Array.isArray(p.sources)) out.push(`${at} 的 sources 要是清單`)
    else {
      if (p.evidence !== 'inference' && !p.sources.length) out.push(`${at} 標成 ${p.evidence}，一定要有出處`)
      for (const s of p.sources) if (!str(s?.title) || !str(s?.publisher) || !/^https?:\/\/[^/]+\/.+/.test(s?.url || '')) out.push(`${at} 的出處要有 title、publisher 和指到具體頁面的網址`)
    }
    const zh = [p.basis_zh, p.carry_zh, p.gap_zh].filter(str)
    if (zh.some(x => /[；—！!]|您/.test(x))) out.push(`${at} 的中文不用分號、破折號、驚嘆號、「您」`)
  })
  return out
}

export function buildContent() {
  const ui = JSON.parse(fs.readFileSync(C('ui.json'), 'utf8'))
  const map = JSON.parse(fs.readFileSync(C('engineer-map.json'), 'utf8'))

  // 說明書（給人、給企業、給 AI 代理、一起寫的人）：content/for/<id>.<語言>.md，每一份都要有兩種語言
  // 首頁「這裡是給誰的」只放前三份（src/content.ts 的 GUIDE_IDS）。contributors 從頁尾與「給人」那頁連過去
  const GUIDES = ['people', 'companies', 'agents', 'contributors']
  const guides = {}
  for (const id of GUIDES) {
    guides[id] = {}
    for (const l of LOCALES) {
      const f = C(`for/${id}.${l.code}.md`)
      if (!fs.existsSync(f)) fail(`缺 for/${id}.${l.code}.md`)
      const { data, content } = matter(fs.readFileSync(f, 'utf8'))
      for (const k of ['title', 'eyebrow', 'lede', 'card', 'cta']) if (!data[k]) fail(`for/${id}.${l.code}.md 缺 ${k}`)
      guides[id][l.code] = { title: data.title, eyebrow: data.eyebrow, lede: data.lede, card: data.card, cta: data.cta, html: marked.parse(content.trim()) }
    }
  }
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
    if (!ui[LOCALES[0].code].futureThemes[data.theme]) fail(`${f} 的 theme「${data.theme}」不在 ui.json 的 futureThemes，未來職業頁靠它分類`)
    const added = data.added instanceof Date ? data.added.toISOString().slice(0, 10) : String(data.added || '')
    // 職業插圖：每個未來職業都要有（規範 visual/illustration/SPEC.md）。
    // public/illustrations/jobs/<代號>.{light,dark}.webp（800 寬）與 .{light,dark}.400.webp；網址帶內容雜湊，改圖就換網址。
    // 還沒畫好的新職業標 illustrationPending: true 才放行（外部投稿常見，收錄後由我們補圖）。
    const IL = path.join(ROOT, 'public', 'illustrations', 'jobs')
    const files = ['light', 'dark', 'light.400', 'dark.400'].map(v => [v, path.join(IL, `${slug}.${v}.webp`)])
    const have = files.filter(([, p]) => fs.existsSync(p))
    let illustration = null
    if (have.length && have.length < files.length) fail(`${f} 的插圖缺檔：${files.filter(([, p]) => !fs.existsSync(p)).map(([, p]) => path.basename(p)).join('、')}（跑 python3 visual/illustration/process.py）`)
    if (have.length) {
      if (data.illustrationPending) fail(`${f} 已經有插圖了，拿掉 illustrationPending`)
      for (const l of LOCALES) if (!data[l.code]?.illustration) fail(`${f} 有插圖，但 ${l.code} 缺 illustration（插圖畫的是什麼，一句話，給讀螢幕的人）`)
      const v = Object.fromEntries(files.map(([k, p]) => [k, `/illustrations/jobs/${slug}.${k}.webp?v=${createHash('sha1').update(fs.readFileSync(p)).digest('hex').slice(0, 8)}`]))
      illustration = { light: v.light, dark: v.dark, lightSm: v['light.400'], darkSm: v['dark.400'] }
    } else if (!data.illustrationPending) {
      fail(`${f} 沒有插圖。每個未來職業都要有一張（做法 visual/illustration/SPEC.md）；還沒畫好就先標 illustrationPending: true`)
    }
    // 繪本版面的圖（樣張，2026-12-04）：public/illustrations/scenes/<代號>.{light,dark}[.600].webp 是場景圖，
    // <代號>.day<n>.{light,dark}[.300].webp 是「一天」的小插圖。做法 process.py --scene；有圖就要有兩種語言的替代文字。
    const SC = path.join(ROOT, 'public', 'illustrations', 'scenes')
    const ilSet = (name, small) => {
      const ps = ['light', 'dark', `light.${small}`, `dark.${small}`].map(k => [k, path.join(SC, `${name}.${k}.webp`)])
      const have = ps.filter(([, p]) => fs.existsSync(p))
      if (!have.length) return null
      if (have.length < ps.length) fail(`${f} 的繪本圖 ${name} 缺檔：${ps.filter(([, p]) => !fs.existsSync(p)).map(([, p]) => path.basename(p)).join('、')}`)
      const v = Object.fromEntries(ps.map(([k, p]) => [k, `/illustrations/scenes/${name}.${k}.webp?v=${createHash('sha1').update(fs.readFileSync(p)).digest('hex').slice(0, 8)}`]))
      return { light: v.light, dark: v.dark, lightSm: v[`light.${small}`], darkSm: v[`dark.${small}`] }
    }
    const sceneIl = ilSet(slug, 600)
    if (sceneIl) for (const l of LOCALES) if (!data[l.code]?.sceneIllustration) fail(`${f} 有場景圖，但 ${l.code} 缺 sceneIllustration（畫面上看得到什麼，一句話）`)
    const dayIls = [1, 2, 3, 4].map(i => ilSet(`${slug}.day${i}`, 300)).filter(Boolean)
    for (const l of LOCALES) if ((data[l.code]?.dayIllustrations || []).length !== dayIls.length) fail(`${f} 有 ${dayIls.length} 張「一天」小插圖，${l.code} 的 dayIllustrations 要有同樣多句替代文字`)
    const kind = data.kind || 'conversation'
    checkSections(f, data, kind, ui)
    const quote = data.quote ? { ...data.quote, date: data.quote.date instanceof Date ? data.quote.date.toISOString().slice(0, 10) : String(data.quote.date) } : null
    return { slug, order: data.order ?? 999, kind, theme: data.theme || null, proposer: data.proposer || null, credit: data.credit || null, added, source: data.source || null, namePending: !!data.namePending, illustration, sceneIl, dayIls, growsFrom: data.growsFrom || [], quote, signals: data.signals || [], sectionsPending: !!data.sectionsPending, i18n: Object.fromEntries(LOCALES.map(l => [l.code, data[l.code]])) }
  }).sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug))

  // 百種職業、正在出現的職業、報告（檔案還沒有就是空的，網站照樣建得起來）
  const readJson = (f, fallback) => fs.existsSync(C(f)) ? JSON.parse(fs.readFileSync(C(f), 'utf8')) : fallback
  const occupations = readJson('atlas/occupations.json', [])
  const emerging = readJson('emerging.json', [])
  const findings = readJson('report/findings.json', [])
  // 職缺版：職缺雷達維護的資料（狀態、首次收錄、最後確認、截止日）
  const openings = readJson('openings.json', [])
  const openIds = new Set(openings.map(o => o.id))
  if (openIds.size !== openings.length) fail('openings.json 有重複的 id')
  for (const o of openings) {
    for (const k of ['id', 'company', 'title', 'url', 'category', 'why_zh', 'why_en', 'lastChecked']) if (!o[k]) fail(`openings.json ${o.id || '?'} 缺 ${k}`)
    if (!['open', 'closed'].includes(o.status)) fail(`openings.json ${o.id} 的 status 要是 open 或 closed`)
    if (!/^https?:\/\//.test(o.url)) fail(`openings.json ${o.id} 的網址不對`)
    if (o.logo && !fs.existsSync(path.join(ROOT, 'public', o.logo))) fail(`openings.json ${o.id} 的 logo ${o.logo} 不在 public/`)
  }
  const charts = readJson('report/charts.json', { charts: [] }).charts
  const findingIds = new Set(findings.map(f => f.id))
  for (const c of charts) for (const id of [c.finding, ...(c.also || [])]) if (!findingIds.has(id)) fail(`report/charts.json 的 ${c.id} 指到不存在的研究摘錄 ${id}`)
  const occIds = new Set(occupations.map(o => o.id))
  for (const o of openings) if (o.related_emerging && !emerging.some(e => e.id === o.related_emerging)) fail(`openings.json ${o.id} 的 related_emerging「${o.related_emerging}」不在 emerging.json`)
  if (occIds.size !== occupations.length) fail('atlas/occupations.json 有重複的 id')
  for (const o of occupations) if (!/^[a-z0-9-]+$/.test(o.id)) fail(`職業 id 只能用小寫英文、數字、連字號：${o.id}`)
  for (const j of jobs) for (const g of j.growsFrom) if (!occIds.has(g)) fail(`jobs/${j.slug}.md 的 growsFrom「${g}」不在 atlas/occupations.json`)
  const emIds = new Set(emerging.map(e => e.id))
  for (const j of jobs) for (const g of j.signals) if (!emIds.has(g)) fail(`jobs/${j.slug}.md 的 signals「${g}」不在 emerging.json`)
  // 職業頁底下的「相關職業」（規則在 scripts/related-jobs.mjs）
  const related = relatedJobs(jobs)
  for (const j of jobs) j.related = related[j.slug]
  for (const em of emerging) for (const g of em.fromOccupations || []) if (!occIds.has(g)) fail(`emerging.json ${em.id} 的 fromOccupations「${g}」不在 atlas/occupations.json`)
  const pathIds = { occupation: occIds, emerging: emIds, job: new Set(jobs.map(j => j.slug)) }
  for (const o of occupations) { const probs = pathProblems(o, pathIds); if (probs.length) fail(`atlas/occupations.json ${o.id} 的 paths：\n  - ${probs.join('\n  - ')}`) }
  // 反向連結：每種舊職業可能長成哪些未來職業／正在出現的職業
  for (const o of occupations) {
    o.growsInto = jobs.filter(j => j.growsFrom.includes(o.id)).map(j => j.slug)
    o.emergingInto = emerging.filter(em => (em.fromOccupations || []).includes(o.id)).map(em => em.id)
  }
  // 報告：md 裡的 {{chart:名稱}}、{{findings}} 會被換成 React 元件，其餘照 markdown 轉 HTML
  const report = {}
  for (const l of LOCALES) {
    const f = C(`report/report.${l.code}.md`)
    if (!fs.existsSync(f)) continue
    const parsed = matter(fs.readFileSync(f, 'utf8'))
    const { data } = parsed
    // 引用（照 Taiwan.md 的 Footnote-First）：正文寫 [^研究摘錄id]，依第一次出現的順序編號成上標，
    // 圖表的出處也算一次引用。參考資料清單從 findings.json 產生，不手寫第二份。
    // 同一份文件只算一筆參考資料（論文的做法），不同頁次合併寫在說明裡
    const order = [], docOf = id => findings.find(x => x.id === id).source.url
    const cite = id => {
      if (!findingIds.has(id)) fail(`report.${l.code}.md 引用了不存在的研究摘錄 [^${id}]`)
      const doc = docOf(id)
      let e = order.find(x => x.url === doc)
      if (!e) order.push(e = { url: doc, ids: [] })
      if (!e.ids.includes(id)) e.ids.push(id)
      return order.indexOf(e) + 1
    }
    const seen = {}
    // 一次掃過全文（圖表與 [^id] 一起），編號才會照閱讀順序
    const content = parsed.content.replace(/^\{\{chart:(.+?)\}\}|\[\^([a-z0-9-]+)\]/gm, (m, chart, id) => {
      if (chart) { const c = charts.find(x => x.id === chart); if (c) for (const fid of [c.finding, ...(c.also || [])]) cite(fid); return m }
      const n = cite(id); seen[n] = (seen[n] || 0) + 1
      return `<sup class="fn"><a class="fn-ref" href="#fn-${n}" id="fnref-${n}-${seen[n]}">${n}</a></sup>`
    })
    const refs = order.map((e, i) => {
      const fs0 = e.ids.map(id => findings.find(x => x.id === id))
      const src = fs0[0].source
      const locs = [...new Set(fs0.map(f => f.source.locator).filter(Boolean))]
      return { n: i + 1, ids: e.ids, uses: seen[i + 1] || 0, title: src.title, url: src.url, publisher: src.publisher, year: src.year, locator: locs.join(l.code === 'en' ? '; ' : '；') }
    })
    for (const m of content.matchAll(/^\{\{chart:(.+?)\}\}/gm)) if (m[1] !== 'exposure-by-group' && !charts.some(c => c.id === m[1])) fail(`report.${l.code}.md 用了不存在的圖表 ${m[1]}`)
    for (const m of content.matchAll(/^\{\{findings:(.+?)\}\}/gm)) for (const t of m[1].split(',')) if (!findings.some(f => f.topic === t)) fail(`report.${l.code}.md 的 findings:${t} 沒有任何摘錄`)
    const parts = content.split(/^\{\{(.+?)\}\}\s*$/m)
    const blocks = parts.map((t, i) => i % 2 ? { type: 'widget', name: t.trim() } : { type: 'html', html: marked.parse(t.trim()) }).filter(b => b.type === 'widget' || b.html)
    report[l.code] = { title: data.title, subtitle: data.subtitle || '', blocks, refs }
  }
  const hasReport = LOCALES.every(l => report[l.code])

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
    routes.push({ path: `${l.prefix}/future/`, locale: l.code, page: 'future', alternates: alt('/future/') })
    if (occupations.length) {
      routes.push({ path: `${l.prefix}/atlas/`, locale: l.code, page: 'atlas', alternates: alt('/atlas/') })
      for (const o of occupations) routes.push({ path: `${l.prefix}/atlas/${o.id}/`, locale: l.code, page: 'occupation', slug: o.id, alternates: alt(`/atlas/${o.id}/`) })
    }
    if (emerging.length) routes.push({ path: `${l.prefix}/emerging/`, locale: l.code, page: 'emerging', alternates: alt('/emerging/') })
    for (const e of emerging) routes.push({ path: `${l.prefix}/emerging/${e.id}/`, locale: l.code, page: 'emergingJob', slug: e.id, alternates: alt(`/emerging/${e.id}/`) })
    if (occupations.length) routes.push({ path: `${l.prefix}/tree/`, locale: l.code, page: 'tree', alternates: alt('/tree/') })
    if (openings.length) routes.push({ path: `${l.prefix}/openings/`, locale: l.code, page: 'openings', alternates: alt('/openings/') })
    if (hasReport) routes.push({ path: `${l.prefix}/report/`, locale: l.code, page: 'report', alternates: alt('/report/') })
    for (const id of GUIDES) routes.push({ path: `${l.prefix}/for/${id}/`, locale: l.code, page: 'guide', slug: id, alternates: alt(`/for/${id}/`) })
    routes.push({ path: `${l.prefix}/search/`, locale: l.code, page: 'search', alternates: alt('/search/') })
  }

  fs.mkdirSync(OUT, { recursive: true })
  const write = (name, obj) => {
    const file = path.join(OUT, name), next = JSON.stringify(obj, null, 2) + '\n'
    if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== next) fs.writeFileSync(file, next)
  }
  const all = { locales: LOCALES, ui, origin, guides, jobs, map, occupations, emerging, openings, findings, charts, report, built: new Date().toLocaleDateString('sv-SE') }
  write('content.json', all)
  write('routes.json', routes)
  // 全站搜尋索引（scripts/search-index.mjs）：每個語系一份，每一類的筆數要等於內容的筆數
  for (const l of LOCALES) {
    const docs = searchDocs(all, l.code, routes), want = expectedCounts(all, l.code, routes)
    for (const k of KINDS) { const n = docs.filter(d => d.k === k).length; if (n !== want[k]) fail(`搜尋索引 ${l.code} 的 ${k} 有 ${n} 筆，內容有 ${want[k]} 筆`) }
    write(`search.${l.code}.json`, docs)
  }
  return { jobs: jobs.length, occupations: occupations.length, emerging: emerging.length, findings: findings.length, routes: routes.length }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const r = buildContent()
  console.log(`✅ content：未來職業 ${r.jobs}、百種職業 ${r.occupations}、正在出現 ${r.emerging}、研究摘錄 ${r.findings}、${r.routes} 條路由 → src/generated/`)
}
