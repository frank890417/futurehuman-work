#!/usr/bin/env node
// 職缺雷達的「看」：逐一打開 content/openings.json 裡還開著的職缺，判斷是否已經截止。
//   node scripts/check-openings.mjs            只檢查、印報告（不改檔）
//   node scripts/check-openings.mjs --apply    把結果寫回 openings.json（lastChecked、status、closedOn、checkFailures）
//   node scripts/check-openings.mjs --json     報告用 JSON 印出（給排程讀）
// 判準寫在 classify()，有單元測試（scripts/check-openings.test.mjs）。
// 原則：只有「明確截止」才關；網路錯誤、被擋（403／429／5xx）只記失敗次數，連續 3 次列進報告給人判斷，不自動關。
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'content', 'openings.json')
const UA = 'futurehuman.work job radar (+https://futurehuman.work)'

// 頁面上出現這些字，就是已經截止（英、中、日；職缺系統的固定用語）
export const CLOSED_MARKERS = [
  'no longer accepting applications', 'this job is no longer available', 'this position has been filled',
  'this job has expired', 'job not found', 'the job you are looking for is no longer open', 'position is closed',
  'this posting is closed', 'no longer open', 'job is closed', 'the page you are looking for doesn',
  '職缺已關閉', '此職缺已下架', '職缺已下架', '已停止招募', '此工作已關閉', '職務已關閉', '該職缺不存在', '找不到此職缺',
  '募集は終了', '掲載終了',
]

/** 純函式：依 HTTP 結果判斷職缺狀態。回傳 { verdict: 'open'|'closed'|'unknown', reason } */
export function classify({ status, url, finalUrl, body = '' }) {
  if (status === 404 || status === 410) return { verdict: 'closed', reason: `HTTP ${status}` }
  if (status === 0 || status >= 500 || status === 403 || status === 429) return { verdict: 'unknown', reason: status ? `HTTP ${status}` : 'network error' }
  const text = body.toLowerCase()
  const hit = CLOSED_MARKERS.find(m => text.includes(m.toLowerCase()))
  if (hit) return { verdict: 'closed', reason: `頁面寫著「${hit}」` }
  if (finalUrl && finalUrl !== url) {
    const f = new URL(finalUrl), u = new URL(url)
    // Greenhouse 職缺關了會轉到 ?error=true；Lever／Ashby 會轉回公司的職缺列表首頁
    if (f.searchParams.get('error') === 'true') return { verdict: 'closed', reason: '轉到 error=true（Greenhouse 已關閉）' }
    const depth = p => p.split('/').filter(Boolean).length
    if (f.hostname === u.hostname && depth(f.pathname) < depth(u.pathname) && /lever\.co|ashbyhq\.com|greenhouse\.io|104\.com\.tw/.test(f.hostname))
      return { verdict: 'closed', reason: `轉回列表頁 ${f.pathname}` }
  }
  if (status >= 200 && status < 300) return { verdict: 'open', reason: `HTTP ${status}` }
  return { verdict: 'unknown', reason: `HTTP ${status}` }
}

async function probe(url) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 25000)
  try {
    const r = await fetch(url, { redirect: 'follow', signal: ctl.signal, headers: { 'user-agent': UA, 'accept-language': 'en,zh-TW;q=0.8' } })
    const body = (await r.text()).slice(0, 400000)
    return { status: r.status, url, finalUrl: r.url, body }
  } catch {
    return { status: 0, url, finalUrl: url, body: '' }
  } finally { clearTimeout(t) }
}

async function main() {
  const apply = process.argv.includes('--apply'), asJson = process.argv.includes('--json')
  const today = new Date().toLocaleDateString('sv-SE') // 本機日期（YYYY-MM-DD），不是 UTC：台灣凌晨跑的時候 UTC 還是前一天
  const list = JSON.parse(fs.readFileSync(FILE, 'utf8'))
  const report = { date: today, checked: 0, open: [], closed: [], unknown: [], needsHuman: [] }
  for (const o of list.filter(x => x.status === 'open')) {
    const r = classify(await probe(o.url))
    report.checked++
    report[r.verdict].push({ id: o.id, company: o.company, title: o.title, reason: r.reason })
    if (!apply) continue
    if (r.verdict === 'open') { o.lastChecked = today; o.checkFailures = 0 }
    else if (r.verdict === 'closed') { o.status = 'closed'; o.closedOn = today; o.closedReason = r.reason }
    else {
      o.checkFailures = (o.checkFailures || 0) + 1
      if (o.checkFailures >= 3) report.needsHuman.push({ id: o.id, failures: o.checkFailures, reason: r.reason })
    }
  }
  if (apply) fs.writeFileSync(FILE, JSON.stringify(list, null, 1) + '\n')
  if (asJson) { console.log(JSON.stringify(report, null, 1)); return }
  console.log(`職缺檢查 ${today}：檢查 ${report.checked}，開著 ${report.open.length}，截止 ${report.closed.length}，無法判斷 ${report.unknown.length}${apply ? '（已寫回）' : '（未寫回，加 --apply）'}`)
  for (const c of report.closed) console.log(`  截止：${c.company}｜${c.title}（${c.reason}）`)
  for (const c of report.unknown) console.log(`  無法判斷：${c.company}｜${c.title}（${c.reason}）`)
  for (const c of report.needsHuman) console.log(`  ⚠️ 連續 ${c.failures} 次無法判斷，請人看：${c.id}`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main()
