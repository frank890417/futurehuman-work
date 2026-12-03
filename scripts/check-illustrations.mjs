#!/usr/bin/env node
// 職業插圖驗收（規範 visual/illustration/SPEC.md）：public/illustrations/jobs/ 裡每一張 WebP
//   - 真的是 WebP、有透明通道（VP8X 的 alpha 旗標＋ALPH，或無損的 VP8L）
//   - 尺寸是正方形：<代號>.{light,dark}.webp 800×800、<代號>.{light,dark}.400.webp 400×400
//   - 大小在上限內（800：250 KB、400：80 KB）
//   - 檔名對得到 content/jobs/<代號>.md，沒有孤兒；同一個職業四張齊全
// 「每個職業都要有插圖」與替代文字的檢查在 scripts/build-content.mjs（它讀得到內容）。
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export const VARIANTS = { light: 800, dark: 800, 'light.400': 400, 'dark.400': 400 }
export const MAX_BYTES = { 800: 250 * 1024, 400: 80 * 1024 }

/** 讀 WebP 檔頭：{ width, height, alpha }，不是 WebP 就丟錯 */
export function webpInfo(buf) {
  if (buf.length < 30 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') throw new Error('不是 WebP')
  const first = buf.toString('ascii', 12, 16)
  if (first === 'VP8X') {
    const flags = buf[20]
    const width = 1 + buf.readUIntLE(24, 3), height = 1 + buf.readUIntLE(27, 3)
    return { width, height, alpha: !!(flags & 0x10) && buf.includes(Buffer.from('ALPH')) }
  }
  if (first === 'VP8L') {
    const b = buf.readUInt32LE(21)
    return { width: 1 + (b & 0x3fff), height: 1 + ((b >> 14) & 0x3fff), alpha: !!((b >> 28) & 1) }
  }
  if (first === 'VP8 ') return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff, alpha: false }
  throw new Error(`看不懂的 WebP 區塊 ${first}`)
}

/** 回傳問題清單（空陣列＝通過） */
export function checkIllustrations({ dir, jobSlugs }) {
  const problems = []
  if (!fs.existsSync(dir)) return problems
  const files = fs.readdirSync(dir).filter(f => !f.startsWith('.'))
  const bySlug = new Map()
  for (const f of files) {
    const m = f.match(/^([a-z0-9-]+)\.(light|dark)(\.400)?\.webp$/)
    if (!m) { problems.push(`${f}：檔名要是 <代號>.light.webp／.dark.webp／.light.400.webp／.dark.400.webp`); continue }
    const [, slug, theme, sm] = m
    const variant = theme + (sm || '')
    if (!jobSlugs.includes(slug)) problems.push(`${f}：content/jobs/ 沒有 ${slug}.md（孤兒插圖）`)
    if (!bySlug.has(slug)) bySlug.set(slug, new Set())
    bySlug.get(slug).add(variant)
    const buf = fs.readFileSync(path.join(dir, f))
    let info
    try { info = webpInfo(buf) } catch (e) { problems.push(`${f}：${e.message}`); continue }
    const size = VARIANTS[variant]
    if (info.width !== size || info.height !== size) problems.push(`${f}：要 ${size}×${size}，現在是 ${info.width}×${info.height}`)
    if (!info.alpha) problems.push(`${f}：沒有透明通道（背景要透明，深淺模式才放得上去）`)
    if (buf.length > MAX_BYTES[size]) problems.push(`${f}：${(buf.length / 1024).toFixed(0)} KB，超過上限 ${MAX_BYTES[size] / 1024} KB`)
  }
  for (const [slug, have] of bySlug) {
    const miss = Object.keys(VARIANTS).filter(v => !have.has(v))
    if (miss.length) problems.push(`${slug}：缺 ${miss.map(v => `${slug}.${v}.webp`).join('、')}`)
  }
  return problems
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
  const jobSlugs = fs.readdirSync(path.join(ROOT, 'content/jobs')).filter(f => f.endsWith('.md')).map(f => f.slice(0, -3))
  const problems = checkIllustrations({ dir: path.join(ROOT, 'public/illustrations/jobs'), jobSlugs })
  if (problems.length) { console.error(problems.map(p => `✗ ${p}`).join('\n')); process.exit(1) }
  console.log('✓ 職業插圖全部合格')
}
