// 未來職業頁必備區塊（content/JOB-SECTIONS.md）的閘門測試：真實的職業檔全部過；寫錯的一定會被擋。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { checkSections } from './build-content.mjs'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const UI = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/ui.json'), 'utf8'))
const read = slug => matter(fs.readFileSync(path.join(ROOT, `content/jobs/${slug}.md`), 'utf8')).data
const clone = x => structuredClone(x)
const check = (data, kind = data.kind || 'conversation') => checkSections('test.md', data, kind, UI)

test('真實的職業檔全部通過', () => {
  for (const f of fs.readdirSync(path.join(ROOT, 'content/jobs')).filter(f => f.endsWith('.md'))) {
    const data = read(f.slice(0, -3))
    assert.doesNotThrow(() => check(data), f)
  }
})

test('擋：時間軸寫年份', () => {
  const d = clone(read('room-tuner')); d['zh-TW'].timeline.emerging = '2031 年，有長照中心開始做。'
  assert.throws(() => check(d), /年份/)
})

test('擋：對話用真人', () => {
  const d = clone(read('room-tuner')); d['zh-TW'].dialogue[0].who = '吳哲宇'
  assert.throws(() => check(d), /真人/)
})

test('擋：roots 跟 growsFrom 對不上', () => {
  const d = clone(read('room-tuner')); delete d.en.roots.musician
  assert.throws(() => check(d), /roots 缺 musician/)
  const e = clone(read('room-tuner')); e['zh-TW'].roots.farmer = '多一個'
  assert.throws(() => check(e), /不在 growsFrom/)
})

test('擋：中文用分號或破折號', () => {
  const d = clone(read('room-tuner')); d['zh-TW'].scene += '他停下來；再聽一次。'
  assert.throws(() => check(d), /分號/)
})

test('擋：項數不對', () => {
  const d = clone(read('room-tuner')); d.en.worries = ['only one']
  assert.throws(() => check(d), /worries 要 2 到 4 項/)
})

test('擋：對談職業沒有原句', () => {
  const d = clone(read('tech-bd')); delete d.quote
  assert.throws(() => check(d), /quote/)
})

test('擋：寫完了還標 sectionsPending；沒寫的標了就放行', () => {
  const d = clone(read('room-tuner')); d.sectionsPending = true
  assert.throws(() => check(d), /拿掉 sectionsPending/)
  // 待寫範例自己造（不借真的職業：等全部職業寫完就沒有待寫的了）
  const pending = clone(read('room-tuner'))
  for (const l of ['zh-TW', 'en']) for (const k of ['scene', 'situations', 'dialogue', 'worries', 'timeline', 'roots', 'start']) delete pending[l][k]
  pending.sectionsPending = true
  assert.doesNotThrow(() => check(pending))
  const bare = clone(pending); delete bare.sectionsPending
  assert.throws(() => check(bare), /必備區塊不完整/)
})

// 文字標準（content/WRITING.md「建置會擋的」）
test('擋：驚嘆號、您、AI 腔的詞', () => {
  const a = clone(read('room-tuner')); a['zh-TW'].why = '要有人待在房間裡！'
  assert.throws(() => check(a), /驚嘆號/)
  const b = clone(read('room-tuner')); b['zh-TW'].start[0] = '請您帶一支錄音筆。'
  assert.throws(() => check(b), /您/)
  const c = clone(read('room-tuner')); c['zh-TW'].worries[0] = '調音師扮演著關鍵的角色。'
  assert.throws(() => check(c), /AI 腔的詞：扮演著/)
})

test('擋：場景字數、對話太長、句子太長', () => {
  const a = clone(read('room-tuner')); a['zh-TW'].scene = '凌晨一點，走廊很安靜。'
  assert.throws(() => check(a), /場景 120 到 220 字/)
  const b = clone(read('room-tuner')); b['zh-TW'].dialogue[0].line = '你在聽什麼'.repeat(9)
  assert.throws(() => check(b), /對話一行 40 字以內/)
  const c = clone(read('room-tuner')); c['zh-TW'].worries[0] = '調好的聲音看不見'.repeat(8) + '。'
  assert.throws(() => check(c), /一句 60 字以內/)
})

test('放行：英文不套中文的字數與標點規則；今天那段不算句長', () => {
  const a = clone(read('room-tuner')); a.en.why = 'Someone has to be in the room!'
  assert.doesNotThrow(() => check(a))
  const b = clone(read('room-tuner')); b['zh-TW'].timeline.now = '今天國際勞工組織的研究'.repeat(7) + '。'
  assert.doesNotThrow(() => check(b))
})
