// 每條路由的「內容真實修改日」：給 sitemap 的 <lastmod> 與 JSON-LD 的 dateModified。
// Google 與 Bing 只信準確的 lastmod，全站都寫建置日等於沒寫（seo-geo-aeo 技能 §L4）。
// 做法：從 git 歷史找這一頁的內容來源最後一次真的改動的 commit 時間。
//   單檔內容（職業 md、緣起、報告）＝那個檔最後一次 commit。
//   一個檔裡放很多筆的（百種職業、竄起職業）＝逐筆比對歷史版本，找這一筆最後一次變動。
// CI 的 actions/checkout 預設只抓 1 個 commit，這裡會自己補完整歷史（只抓 commit 與樹，blob 用到才抓）。
// 補不到歷史就回空表：寧可不寫 lastmod，也不寫錯的日期。工作區有沒提交的改動 ⇒ 那一筆用現在時間。
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'

const git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 }).trim()

function ensureHistory() {
  try {
    if (git('rev-parse', '--is-shallow-repository') === 'true') git('fetch', '--unshallow', '--filter=blob:none', '--quiet', 'origin')
    return git('rev-parse', '--is-shallow-repository') === 'false'
  } catch { return false }
}

const dirty = new Set((() => { try { return git('status', '--porcelain').split('\n').filter(Boolean).map(l => l.slice(3)) } catch { return [] } })())
const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z')
const isDirty = p => [...dirty].some(d => d === p || d.startsWith(p.replace(/\/?$/, '/')) || p.startsWith(d.replace(/\/?$/, '/')))
const fileDate = p => (isDirty(p) ? now : git('log', '-1', '--format=%cI', '--', p) || null)

/** 一個 JSON 檔裡逐筆的最後修改時間：{ id → ISO 時間 } */
function itemDates(file, listOf, keyOf) {
  const commits = git('log', '--format=%H %cI', '--', file).split('\n').filter(Boolean).map(l => { const [h, d] = l.split(' '); return { h, d } })
  const cur = new Map(listOf(JSON.parse(fs.readFileSync(file, 'utf8'))).map(x => [keyOf(x), JSON.stringify(x)]))
  const head = new Map()
  try { for (const x of listOf(JSON.parse(git('show', `HEAD:${file}`)))) head.set(keyOf(x), JSON.stringify(x)) } catch { /* 新檔 */ }
  const out = {}
  const open = new Set()
  for (const [k, v] of cur) { if (head.get(k) !== v) out[k] = now; else open.add(k) }
  for (const { h, d } of commits) {
    if (!open.size) break
    let snap
    try { snap = new Map(listOf(JSON.parse(git('show', `${h}:${file}`))).map(x => [keyOf(x), JSON.stringify(x)])) } catch { snap = new Map() }
    for (const k of [...open]) {
      if (snap.get(k) === cur.get(k)) out[k] = d // 這個版本還一樣，往更早找
      else open.delete(k) // 從這裡往前就不一樣了：上一個記下的日期就是最後修改
    }
  }
  return out
}

const max = (...ds) => ds.filter(Boolean).sort().at(-1) ?? null

/** routes：[{ path, page, slug, locale }] → { path → ISO 時間 }（拿不到的路由不在表裡） */
export function contentLastmod(routes) {
  if (!ensureHistory()) { console.warn('⚠️ 拿不到完整 git 歷史，sitemap 不寫 lastmod'); return {} }
  const occ = itemDates('content/atlas/occupations.json', d => (Array.isArray(d) ? d : d.occupations), x => x.id)
  const em = itemDates('content/emerging.json', d => (Array.isArray(d) ? d : d.roles ?? d.emerging), x => x.id)
  const f = {
    jobs: fileDate('content/jobs'), occ: fileDate('content/atlas'), em: fileDate('content/emerging.json'), op: fileDate('content/openings.json'),
    report: fileDate('content/report'), map: fileDate('content/engineer-map.json'),
  }
  const out = {}
  for (const r of routes) {
    const lang = r.locale === 'en' ? 'en' : 'zh-TW'
    const d =
      r.page === 'home' ? max(fileDate(`content/origin.${lang}.md`), f.map, f.jobs)
      : r.page === 'job' ? fileDate(`content/jobs/${r.slug}.md`)
      : r.page === 'future' ? f.jobs
      : r.page === 'atlas' ? f.occ
      : r.page === 'occupation' ? occ[r.slug]
      : r.page === 'emerging' ? f.em
      : r.page === 'emergingJob' ? em[r.slug]
      : r.page === 'openings' ? f.op
      : r.page === 'report' ? f.report
      : r.page === 'tree' ? max(f.occ, f.em, f.jobs)
      : r.page === 'guide' ? fileDate(`content/for/${r.slug}.${lang}.md`)
      : null
    if (d) out[r.path] = d
  }
  return out
}
