// 職業插圖驗收的測試：真實的插圖全部合格；壞掉的檔案（沒透明、尺寸錯、太大、缺一張、孤兒）一定會被抓到。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { checkIllustrations, webpInfo } from './check-illustrations.mjs'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const DIR = path.join(ROOT, 'public/illustrations/jobs')
const SLUGS = fs.readdirSync(path.join(ROOT, 'content/jobs')).filter(f => f.endsWith('.md')).map(f => f.slice(0, -3))

// 做一個最小的 VP8X WebP 檔頭（只有檔頭，夠 webpInfo 讀）
function fakeWebp({ size, alpha = true, pad = 0 }) {
  const vp8x = Buffer.alloc(18)
  vp8x.write('VP8X', 0, 'ascii'); vp8x.writeUInt32LE(10, 4)
  vp8x[8] = alpha ? 0x10 : 0
  vp8x.writeUIntLE(size - 1, 12, 3); vp8x.writeUIntLE(size - 1, 15, 3)
  const alph = alpha ? Buffer.from('ALPH\x00\x00\x00\x00', 'latin1') : Buffer.alloc(0)
  const body = Buffer.concat([Buffer.from('WEBP'), vp8x, alph, Buffer.alloc(pad)])
  const head = Buffer.alloc(8); head.write('RIFF', 0, 'ascii'); head.writeUInt32LE(body.length, 4)
  return Buffer.concat([head, body])
}

function tmpDir(files) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'il-check-'))
  for (const [name, buf] of Object.entries(files)) fs.writeFileSync(path.join(d, name), buf)
  return d
}
const good = slug => ({ [`${slug}.light.webp`]: fakeWebp({ size: 800 }), [`${slug}.dark.webp`]: fakeWebp({ size: 800 }), [`${slug}.light.400.webp`]: fakeWebp({ size: 400 }), [`${slug}.dark.400.webp`]: fakeWebp({ size: 400 }) })

test('網站上的職業插圖全部合格', () => {
  assert.deepEqual(checkIllustrations({ dir: DIR, jobSlugs: SLUGS }), [])
})

test('讀得出 WebP 的尺寸與透明', () => {
  assert.deepEqual(webpInfo(fakeWebp({ size: 800 })), { width: 800, height: 800, alpha: true })
  assert.equal(webpInfo(fakeWebp({ size: 400, alpha: false })).alpha, false)
  assert.throws(() => webpInfo(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>')), /不是 WebP/)
})

test('四張齊全、格式對就通過', () => {
  assert.deepEqual(checkIllustrations({ dir: tmpDir(good('x')), jobSlugs: ['x'] }), [])
})

test('壞掉的插圖一定會紅', () => {
  const cases = [
    [{ ...good('x'), 'x.dark.webp': fakeWebp({ size: 800, alpha: false }) }, /沒有透明通道/],
    [{ ...good('x'), 'x.light.400.webp': fakeWebp({ size: 512 }) }, /要 400×400/],
    [{ ...good('x'), 'x.light.webp': fakeWebp({ size: 800, pad: 260 * 1024 }) }, /超過上限/],
    [(() => { const f = good('x'); delete f['x.dark.400.webp']; return f })(), /缺 x\.dark\.400\.webp/],
    [{ ...good('x'), ...good('ghost') }, /孤兒插圖/],
    [{ ...good('x'), 'x.svg': Buffer.from('<svg/>') }, /檔名要是/],
  ]
  for (const [files, re] of cases) {
    const problems = checkIllustrations({ dir: tmpDir(files), jobSlugs: ['x'] })
    assert.ok(problems.some(p => re.test(p)), `應該抓到 ${re}，實際：${JSON.stringify(problems)}`)
  }
})
