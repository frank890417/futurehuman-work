#!/usr/bin/env node
// 分享圖：每一條路由一張 1200×630 PNG，寫到 dist/og/…（路徑規則在 src/seo.ts 的 ogImagePath）。
// 版面照識別系統 A「血緣」：深色底、標誌與標準字、小標（哪一層＋這頁的一筆資料）、標題（不截斷）、一句描述；
// 右邊是未來職業的插圖，沒有插圖的頁畫族譜圈的一段弧與血緣曲線（每頁依路徑長得不一樣）。
// 檔案路徑不變，og:image 網址帶 ?v=<內容雜湊>（雜湊寫到 .ssr/og-hashes.json 給預渲染用）。
// 字型用 npm 上的開源字檔（Noto Sans TC、Instrument Sans，皆 OFL），不讀系統字，CI 與本機畫出來一樣。
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import crypto from 'node:crypto'
import { Resvg } from '@resvg/resvg-js'
import { fitTitle, wrap } from './og-layout.mjs'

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

// 右邊的圖：未來職業的插圖（深色版 480 PNG，由 visual/illustration/process.py 產生；resvg 讀不了 WebP）。
// 幾個插圖由 src/seo.ts 的 ogCard 決定：職業頁一個、舊職業頁放它可能長成的（最多兩個）、首頁與未來職業列表一排五個，其他頁畫族譜弧
const IL_OG = path.resolve('visual/illustration/og')
const ilCache = new Map()
function il(slug) {
  if (!ilCache.has(slug)) { const f = path.join(IL_OG, `${slug}.png`); ilCache.set(slug, fs.existsSync(f) ? fs.readFileSync(f).toString('base64') : null) }
  return ilCache.get(slug)
}
const img = (b64, x, y, s) => `<image href="data:image/png;base64,${b64}" x="${x}" y="${y}" width="${s}" height="${s}"/>`

function visual(d) {
  const figs = d.figures.map(il).filter(Boolean)
  if (figs.length === 1 && !d.caption) return { maxW: 590, descW: 590, svg: img(figs[0], 700, 75, 480) }
  if (figs.length === 1) return { maxW: 590, descW: 590, svg: img(figs[0], 730, 70, 430) }
  if (figs.length === 2) return { maxW: 560, descW: 560, svg: img(figs[1], 900, 150, 290) + img(figs[0], 690, 85, 380) }
  if (figs.length >= 3) { // 一排人往右走（隊伍），放在右下，字在左上
    const n = figs.length, s = 250, x0 = 560, x1 = W - 20 - s, step = (x1 - x0) / (n - 1)
    return { maxW: 1040, descW: 470, svg: figs.map((b, i) => img(b, Math.round(x0 + i * step), [330, 300, 340, 305, 325][i % 5], s)).join('') }
  }
  return { maxW: 620, descW: 620, svg: `${tree(d.path)}\n<rect x="0" y="0" width="740" height="${H}" fill="${C.bg}" opacity="0.6"/>` }
}

function svg(d) {
  // 中文頁讓思源黑體先上（resvg 的字型後備不看粗細，中文標題會掉成細體），英文頁讓 Instrument Sans 先上
  const FAM = d.lang === 'en' ? 'Instrument Sans, Noto Sans TC' : 'Noto Sans TC, Instrument Sans'
  const v = visual(d)
  const { size, lines } = fitTitle(d.title, v.maxW)
  const eyebrowY = 176, titleY = eyebrowY + 28 + size * 0.96, lh = size * 1.14
  const titleSvg = lines.map((ln, i) => `<text x="80" y="${Math.round(titleY + i * lh)}" font-family="${FAM}" font-weight="700" font-size="${size}" fill="${C.ink}">${esc(ln)}</text>`).join('')
  // 描述：小尺寸預覽讀不到，只在大圖補一句；放到 y≈530 為止，最多三行
  const descTop = Math.round(titleY + (lines.length - 1) * lh + 62)
  const descBottom = d.caption ? 500 : 530 // 有「可能長成」那行就讓出底下的位置
  const maxDesc = Math.max(1, Math.min(3, Math.floor((descBottom - descTop) / 40) + 1))
  const desc = wrap(d.description || '', 28, v.descW, maxDesc)
  const descSvg = desc.map((ln, i) => `<text x="80" y="${descTop + i * 40}" font-family="${FAM}" font-size="28" fill="${C.ink2}">${esc(ln)}</text>`).join('')
  const caption = d.caption ? `<text x="${W - 60}" y="548" text-anchor="end" font-family="${FAM}" font-size="24" fill="${C.brand}">${esc(d.caption)}</text>` : ''
  return { title: lines, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="${C.bg}"/>
${v.svg}
${mark(76, 60, 50)}
<text x="138" y="96" font-family="Instrument Sans" font-weight="600" font-size="32" fill="${C.ink}">futurehuman<tspan fill="${C.brand}">.</tspan>work</text>
<text x="80" y="${eyebrowY}" font-family="${FAM}" font-size="26" letter-spacing="2" fill="${C.brand}">${esc(d.eyebrow)}</text>
${titleSvg}
${descSvg}
${caption}
<text x="80" y="586" font-family="Instrument Sans, Noto Sans TC" font-size="20" fill="${C.ink3}">futurehuman.work${esc(d.path === '/' ? '' : d.path)}</text>
</svg>` }
}

const t0 = Date.now()
const hashes = {}
for (const r of ROUTES) {
  const d = og(r.path)
  const { svg: s } = svg(d)
  const png = new Resvg(s, { font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Noto Sans TC' }, fitTo: { mode: 'width', value: W } }).render().asPng()
  const file = path.join(DIST, d.file)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, png)
  if (png.length > 300 * 1024) { console.error(`❌ ${d.file} ${Math.round(png.length / 1024)} KB，超過 300 KB（WhatsApp 等平台會不顯示）`); process.exit(1) }
  hashes[r.path] = crypto.createHash('sha256').update(png).digest('hex').slice(0, 8)
}
const missing = ROUTES.filter(r => !fs.existsSync(path.join(DIST, og(r.path).file)))
if (missing.length) { console.error(`❌ 分享圖少了 ${missing.length} 張：${missing.slice(0, 5).map(r => r.path).join(' ')}`); process.exit(1) }
// 給 scripts/prerender.mjs：og:image 網址帶 ?v=<雜湊>（不公開，放在 .ssr/）
fs.writeFileSync(path.resolve('.ssr/og-hashes.json'), JSON.stringify(hashes))
console.log(`✅ 分享圖 ${ROUTES.length} 張（${((Date.now() - t0) / 1000).toFixed(1)} 秒）`)
