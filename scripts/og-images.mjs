#!/usr/bin/env node
// 分享圖：每一條路由一張 1200×630 PNG，寫到 dist/og/…（路徑規則在 src/seo.ts 的 ogImagePath）。
// 版面照識別系統 A「血緣」：深色底、族譜圈的一段弧與血緣曲線（每頁依路徑長得不一樣）、標誌與標準字、哪一層、標題、一句描述。
// 字型用 npm 上的開源字檔（Noto Sans TC、Instrument Sans，皆 OFL），不讀系統字，CI 與本機畫出來一樣。
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { Resvg } from '@resvg/resvg-js'

const require = createRequire(import.meta.url)
const DIST = path.resolve('dist')
const { ROUTES, og } = await import(pathToFileURL(path.resolve('.ssr/entry-server.js')).href)
const font = (pkg, file) => path.join(path.dirname(require.resolve(`${pkg}/package.json`)), file)
const fontFiles = [
  font('@expo-google-fonts/noto-sans-tc', '400Regular/NotoSansTC_400Regular.ttf'),
  font('@expo-google-fonts/noto-sans-tc', '700Bold/NotoSansTC_700Bold.ttf'),
  font('@expo-google-fonts/instrument-sans', '400Regular/InstrumentSans_400Regular.ttf'),
  font('@expo-google-fonts/instrument-sans', '600SemiBold/InstrumentSans_600SemiBold.ttf'),
  font('@expo-google-fonts/instrument-sans', '700Bold/InstrumentSans_700Bold.ttf'),
]

const C = { bg: '#0e1312', ink: '#e3ebe7', ink2: '#a5b4ad', ink3: '#84948d', rule: '#26302d', rule2: '#3b4844', brand: '#5cc8a6', signal: '#f0b64a' }
const W = 1200, H = 630
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// 粗估字寬（em）：中日韓全形 1、拉丁大寫 0.62、小寫與數字 0.54、空白 0.28、標點 0.32
const cw = ch => /[⺀-鿿豈-﫿＀-￯　-〿]/.test(ch) ? 1 : ch === ' ' ? 0.28 : /[A-Z]/.test(ch) ? 0.62 : /[.,;:'’!|()\-]/.test(ch) ? 0.32 : 0.54
const tokens = s => s.match(/[A-Za-z0-9’'.\-]+|\s+|./gu) || []
function wrap(text, size, maxW, maxLines) {
  const lines = []; let cur = '', w = 0
  for (const t of tokens(text.replace(/\s+/g, ' ').trim())) {
    const tw = [...t].reduce((a, c) => a + cw(c), 0) * size
    const punct = /^[,.;:!?)\]，。、；：！？」』）]$/.test(t) // 標點不放行首，超出一點也跟著上一行
    if (w + tw > maxW && cur.trim() && !punct) { lines.push(cur.trim()); cur = t.trim() ? t : ''; w = cur ? tw : 0 }
    else { cur += t; w += tw }
  }
  if (cur.trim()) lines.push(cur.trim())
  if (lines.length > maxLines) {
    const keep = lines.slice(0, maxLines)
    let last = keep[maxLines - 1]
    while ([...last].reduce((a, c) => a + cw(c), 0) * size > maxW - size) last = [...last].slice(0, -1).join('')
    keep[maxLines - 1] = last.replace(/[，、。,.\s]+$/, '') + '…'
    return keep
  }
  return lines
}

// 每頁不一樣的族譜弧：用路徑當亂數種子
function rng(seed) { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507), h = Math.imul(h ^ (h >>> 13), 3266489909), (h ^= h >>> 16) >>> 0) / 4294967296) }
function tree(seed) {
  const r = rng(seed), cx = 1010, cy = 315, R = 255
  const at = a => [cx + R * Math.cos(a), cy + R * Math.sin(a)]
  const left = Array.from({ length: 11 }, (_, i) => Math.PI * (0.62 + i * 0.076))
  const right = Array.from({ length: 9 }, (_, i) => Math.PI * (-0.42 + i * 0.105))
  let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.rule2}" stroke-width="1.5"/>`
  const hot = Math.floor(r() * left.length)
  for (let i = 0; i < 9; i++) {
    const li = i === 0 ? hot : Math.floor(r() * left.length), ri = Math.floor(r() * right.length)
    const [x1, y1] = at(left[li]), [x2, y2] = at(right[ri])
    const k = 0.25
    s += `<path d="M${x1},${y1} C${cx + (x1 - cx) * k},${cy + (y1 - cy) * k} ${cx + (x2 - cx) * k},${cy + (y2 - cy) * k} ${x2},${y2}" fill="none" stroke="${i === 0 ? C.signal : C.brand}" stroke-width="${i === 0 ? 2.6 : 1.2}" opacity="${i === 0 ? 1 : 0.45}"/>`
  }
  for (const a of left) { const [x, y] = at(a); s += `<circle cx="${x}" cy="${y}" r="5" fill="${C.ink3}"/>` }
  for (const a of right) { const [x, y] = at(a); s += `<circle cx="${x}" cy="${y}" r="6" fill="${C.brand}"/>` }
  return s
}

const mark = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s / 64})"><circle cx="32" cy="32" r="24" fill="none" stroke="${C.ink2}" stroke-width="4"/><path d="M8,32 C27.2,32 36.16,29.6 52.8,20" fill="none" stroke="${C.brand}" stroke-width="5" stroke-linecap="round"/><path d="M8,32 C27.2,32 36.16,34.4 52.8,44" fill="none" stroke="${C.brand}" stroke-width="5" stroke-linecap="round"/><circle cx="8" cy="32" r="5.5" fill="${C.ink}"/><circle cx="52.8" cy="20" r="5.5" fill="${C.brand}"/><circle cx="52.8" cy="44" r="5.5" fill="${C.brand}"/></g>`

// 職業頁的分享圖放那個職業的插圖（深色版 PNG，由 visual/illustration/process.py 產生；resvg 讀不了 WebP）
const IL_OG = path.resolve('visual/illustration/og')
function illustrationFor(routePath) {
  const m = routePath.match(/\/jobs\/([a-z0-9-]+)\/$/)
  if (!m) return null
  const f = path.join(IL_OG, `${m[1]}.png`)
  return fs.existsSync(f) ? fs.readFileSync(f).toString('base64') : null
}

function svg(d) {
  // 中文頁讓思源黑體先上（resvg 的字型後備不看粗細，中文標題會掉成細體），英文頁讓 Instrument Sans 先上
  const FAM = d.lang === 'en' ? 'Instrument Sans, Noto Sans TC' : 'Noto Sans TC, Instrument Sans'
  const maxW = d.illustration ? 600 : 640
  let size = 72, lines = wrap(d.title, size, maxW, 2)
  if (lines.length > 1 || [...d.title].reduce((a, c) => a + cw(c), 0) * size > maxW) { size = 58; lines = wrap(d.title, size, maxW, 2) }
  const titleY = 268
  const titleSvg = lines.map((ln, i) => `<text x="80" y="${titleY + i * size * 1.18}" font-family="${FAM}" font-weight="700" font-size="${size}" fill="${C.ink}">${esc(ln)}</text>`).join('')
  const descTop = titleY + (lines.length - 1) * size * 1.18 + 64
  const desc = wrap(d.description || '', 26, maxW, descTop > 400 ? 2 : 3)
  const descSvg = desc.map((ln, i) => `<text x="80" y="${descTop + i * 40}" font-family="${FAM}" font-size="26" fill="${C.ink2}">${esc(ln)}</text>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="${C.bg}"/>
${d.illustration
    ? `<image href="data:image/png;base64,${d.illustration}" x="700" y="75" width="480" height="480"/>`
    : `${tree(d.path)}\n<rect x="0" y="0" width="760" height="${H}" fill="${C.bg}" opacity="0.55"/>`}
${mark(76, 64, 46)}
<text x="134" y="96" font-family="Instrument Sans" font-weight="600" font-size="30" fill="${C.ink}">futurehuman<tspan fill="${C.brand}">.</tspan>work</text>
<text x="80" y="180" font-family="${FAM}" font-size="24" letter-spacing="3" fill="${C.brand}">${esc(d.eyebrow)}</text>
${titleSvg}
${descSvg}
<text x="80" y="578" font-family="Instrument Sans, Noto Sans TC" font-size="20" fill="${C.ink3}">futurehuman.work${esc(d.path === '/' ? '' : d.path)}</text>
</svg>`
}

const t0 = Date.now()
let n = 0
for (const r of ROUTES) {
  const d = { ...og(r.path), illustration: illustrationFor(r.path) }
  const png = new Resvg(svg(d), { font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Noto Sans TC' }, fitTo: { mode: 'width', value: W } }).render().asPng()
  const file = path.join(DIST, d.file)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, png)
  n++
}
const missing = ROUTES.filter(r => !fs.existsSync(path.join(DIST, og(r.path).file)))
if (missing.length) { console.error(`❌ 分享圖少了 ${missing.length} 張：${missing.slice(0, 5).map(r => r.path).join(' ')}`); process.exit(1) }
console.log(`✅ 分享圖 ${n} 張（${((Date.now() - t0) / 1000).toFixed(1)} 秒）`)
