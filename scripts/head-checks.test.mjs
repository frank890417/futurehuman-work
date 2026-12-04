// 頁首檢查的正例與反例（npm test 會跑）：閘門要真的會擋
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import crypto from 'node:crypto'
import { checkLocalImage, checkOgImage, checkTitle, titleWidth } from './head-checks.mjs'

test('標題寬度：中文算 2、英文算 1', () => {
  assert.equal(titleWidth('機器人班長'), 10)
  assert.equal(titleWidth('Idea miner'), 10)
})

test('短標題三段照常過', () => {
  assert.equal(checkTitle('機器人班長｜未來世界的人類職業｜futurehuman.work'), null)
})

test('長標題拿掉中間站名就過', () => {
  assert.equal(checkTitle('Electrical and electronic equipment assembler｜futurehuman.work'), null)
})

test('反例：長標題還是三段 ⇒ 擋', () => {
  assert.match(checkTitle('Electrical and electronic equipment assembler｜Human Jobs of the Future｜futurehuman.work'), /超過 60/)
})

test('反例：長標題換成別的字 ⇒ 擋（只准拿掉，不准改寫）', () => {
  assert.match(checkTitle('Electrical and electronic equipment assembler jobs and AI｜Future of work guide'), /超過 60/)
})

function fakeDist() {
  const dist = fs.mkdtempSync(path.join(os.tmpdir(), 'fh-dist-'))
  fs.mkdirSync(path.join(dist, 'og/jobs'), { recursive: true })
  const png = Buffer.from('fake png bytes')
  fs.writeFileSync(path.join(dist, 'og/jobs/x.png'), png)
  return { dist, v: crypto.createHash('sha256').update(png).digest('hex').slice(0, 8) }
}

test('og:image 帶對的雜湊就過', () => {
  const { dist, v } = fakeDist()
  assert.equal(checkOgImage(`https://futurehuman.work/og/jobs/x.png?v=${v}`, dist), null)
})

test('反例：og:image 沒帶雜湊 ⇒ 擋', () => {
  const { dist } = fakeDist()
  assert.match(checkOgImage('https://futurehuman.work/og/jobs/x.png', dist), /格式不對/)
})

test('反例：雜湊跟檔案內容不同（圖改了網址沒換）⇒ 擋', () => {
  const { dist } = fakeDist()
  assert.match(checkOgImage('https://futurehuman.work/og/jobs/x.png?v=00000000', dist), /對不上/)
})

test('反例：檔案不在 ⇒ 擋', () => {
  const { dist } = fakeDist()
  assert.match(checkOgImage('https://futurehuman.work/og/jobs/nope.png?v=00000000', dist), /不在/)
})

test('站內圖片：去掉 ?v= 找得到檔案就過，找不到或外站就擋', () => {
  const { dist } = fakeDist()
  assert.equal(checkLocalImage('https://futurehuman.work/og/jobs/x.png?v=abc', dist), null)
  assert.match(checkLocalImage('https://futurehuman.work/og/jobs/y.png', dist), /不在/)
  assert.match(checkLocalImage('https://example.com/a.png', dist), /不在本站/)
})
