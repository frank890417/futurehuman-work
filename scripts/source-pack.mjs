#!/usr/bin/env node
// 來源包：寫一個未來職業頁之前，把能用的材料一次印出來（只讀，不改任何檔）。
// 規範：content/JOB-SECTIONS.md「怎麼寫」、content/WRITING.md。想像從這些材料長出來，不另外編事實。
//
// 用法：
//   node scripts/source-pack.mjs <代號> [<代號>…]   印這幾個職業的來源包
//   node scripts/source-pack.mjs --pending          列出還標 sectionsPending 的職業
//   node scripts/source-pack.mjs --emerging         列出 content/emerging.json 可用的 id（給 signals 用）
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8')
const jobsDir = path.join(ROOT, 'content/jobs')
const occ = new Map(JSON.parse(read('content/atlas/occupations.json')).map((o) => [o.id, o]))
const emerging = JSON.parse(read('content/emerging.json'))
const prompts = JSON.parse(read('visual/illustration/prompts.json'))

function job(id) {
  const f = path.join(jobsDir, `${id}.md`)
  if (!fs.existsSync(f)) throw new Error(`找不到 content/jobs/${id}.md`)
  return matter(fs.readFileSync(f, 'utf8')).data
}

function pack(id) {
  const d = job(id)
  const zh = d['zh-TW'] || {}
  const en = d.en || {}
  const out = []
  out.push(`# ${zh.name}／${en.name}（${id}）`)
  out.push('')
  out.push(`- 類型：${d.kind || 'conversation（對談職業，name／summary 不改，要找 quote）'}；sectionsPending：${d.sectionsPending ? '是' : '否'}`)
  out.push(`- summary：${zh.summary}`)
  out.push(`- summary (en)：${en.summary}`)
  out.push(`- day：${zh.day ?? '（沒有，要補）'}`)
  out.push(`- why：${zh.why ?? '（沒有，要補）'}`)
  out.push(`- signals：${(d.signals || []).join('、') || '（沒有）'}`)
  const p = prompts.jobs?.[id]
  out.push('')
  out.push('## 封面人物（場景與一天的人要跟他一樣，代名詞也是）')
  out.push(`- 替代文字：${zh.illustration ?? '（沒有插圖）'}`)
  if (p?.person) out.push(`- person：${p.person}`, `- action：${p.action}`, `- colors：${p.colors}`)
  else if (p?.prompt) out.push(`- 封面 prompt（樣張那三張只存整段）：${p.prompt}`)
  out.push('- 對照封面原圖：visual/illustration/source/' + id + '.jpg')
  out.push('')
  out.push('## 從哪些舊職業長出來（timeline.now 與 roots 只能用這裡的句子）')
  for (const g of d.growsFrom || []) {
    const o = occ.get(g)
    if (!o) { out.push(`- ${g}：⚠️ occupations.json 沒有這個 id`); continue }
    out.push(`### ${o.zh}／${o.en}（${g}）`)
    out.push(`- 哪些在變：${o.changing_zh}`)
    out.push(`- 哪些留下：${o.staying_zh}`)
    out.push(`- changing：${o.changing_en}`)
    out.push(`- staying：${o.staying_en}`)
  }
  if (!(d.growsFrom || []).length) out.push('- （growsFrom 是空的：沒有行李牌，timeline.now 只能用 emerging.json）')
  return out.join('\n')
}

const args = process.argv.slice(2)
if (!args.length) {
  console.error('用法：node scripts/source-pack.mjs <代號>… | --pending | --emerging')
  process.exit(2)
}
if (args[0] === '--pending') {
  for (const f of fs.readdirSync(jobsDir).filter((x) => x.endsWith('.md')).sort()) {
    const id = f.replace(/\.md$/, '')
    const d = job(id)
    if (d.sectionsPending) console.log(`${id}\t${d['zh-TW']?.name}\t${d.kind || 'conversation'}\t${d['zh-TW']?.day ? '有 day' : '沒有 day'}`)
  }
} else if (args[0] === '--emerging') {
  for (const e of emerging) console.log(`${e.id}\t${e.zh}\t${(e.what_zh || '').slice(0, 60)}`)
} else {
  console.log(args.map(pack).join('\n\n---\n\n'))
}
