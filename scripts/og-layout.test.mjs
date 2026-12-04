// 分享圖排字的測試：標題不截斷、每行不超寬、描述截斷落在字的邊界（npm test 會跑）
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fitTitle, width, wrap, wrapAll } from './og-layout.mjs'

test('短標題用最大字級一行', () => {
  const r = fitTitle('機器人班長', 600)
  assert.equal(r.size, 84)
  assert.deepEqual(r.lines, ['機器人班長'])
})

test('英文長標題降字級換行，不截斷、每行不超寬', () => {
  const t = 'Electrical and electronic equipment assembler'
  const r = fitTitle(t, 600)
  assert.equal(r.lines.join(' '), t)
  for (const ln of r.lines) assert.ok(width(ln, r.size) <= 600, ln)
  assert.ok(!r.lines.some(ln => ln.endsWith('…')))
})

test('全形括號連英文縮寫：結尾的標點也算進寬度，不會擠出右邊', () => {
  const r = fitTitle('先進封裝技術員（CoWoS）', 560)
  for (const ln of r.lines) assert.ok(width(ln, r.size) <= 560, `${ln} ${width(ln, r.size)}`)
})

test('放不下就丟錯，不偷偷截斷（反例）', () => {
  assert.throws(() => fitTitle('超'.repeat(80), 600), /放不下/)
})

test('描述截斷：英文退到整個字，不切在字中間', () => {
  const lines = wrap('Once AI and machines take over most work, what new and interesting jobs will humans still grow into over the coming decades of change?', 28, 400, 2)
  assert.equal(lines.length, 2)
  assert.ok(lines[1].endsWith('…'))
  const lastWord = lines[1].slice(0, -1).split(' ').at(-1)
  assert.ok(/^[A-Za-z,]+$/.test(lastWord), lastWord)
  assert.ok('Once AI and machines take over most work, what new and interesting jobs will humans still grow into over the coming decades of change?'.split(/[ ,]+/).includes(lastWord.replace(/,$/, '')), lastWord)
})

test('中文描述截斷拿掉句尾的逗號再加刪節號', () => {
  const lines = wrap('在一群機器人裡當小老師，教它們人類比較細節、機器很難一下子學會的情感技能，也帶它們上街。', 26, 300, 2)
  assert.equal(lines.length, 2)
  assert.ok(/[^，、]…$/.test(lines[1]), lines[1])
})

test('wrapAll 不丟字', () => {
  const s = '九個職業大類、一百種常見職業、已經在出現的新職業，和它們可能長成的未來工作，畫成一張族譜。'
  assert.equal(wrapAll(s, 26, 300).join(''), s)
})

test('最後一行不只剩一個字：給正在找方向的人改用小一級排成一行', () => {
  const r = fitTitle('給正在找方向的人', 620)
  assert.deepEqual(r.lines, ['給正在找方向的人'])
})

test('中文標題在逗號後面斷，不斷在詞中間', () => {
  const r = fitTitle('被碰到，和被取代之間', 620)
  assert.deepEqual(r.lines, ['被碰到，', '和被取代之間'])
})

test('英文括號跟著字走，不留在行尾', () => {
  const r = fitTitle('Advanced Packaging (CoWoS) Technician', 620)
  assert.ok(!r.lines.some(ln => /\($/.test(ln)), r.lines.join(' / '))
  assert.equal(r.lines.join(' '), 'Advanced Packaging (CoWoS) Technician')
})
