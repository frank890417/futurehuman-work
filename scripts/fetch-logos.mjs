#!/usr/bin/env node
// 職缺版的公司 logo：從每家公司自己官網宣告的 icon 挑最清楚的一張，存進 public/logos/<網域>.<副檔名>（例如 anthropic.com.svg），
// 並把路徑寫回 content/openings.json 的 logo 欄位。已經有檔案的公司不重抓（加 --force 才重抓）。
//   node scripts/fetch-logos.mjs            抓缺的
//   node scripts/fetch-logos.mjs --dry-run  只印會抓什麼
// 每筆職缺需要 domain 欄位（公司官網網域，例如 anthropic.com）。挑圖的規則在 pickIcon()，有單元測試。
// logo 是各公司的商標，只用來標示是哪一家公司的職缺，不在本站 CC BY 4.0 授權範圍內（見 LICENSE-CONTENT.md）。
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const FILE = path.join(ROOT, 'content', 'openings.json')
const DIR = path.join(ROOT, 'public', 'logos')
const UA = 'futurehuman.work job radar (+https://futurehuman.work)'
const MAX_BYTES = 300 * 1024

/** 檔名用網域（中文公司名不會撞名），例如 www.anthropic.com → anthropic.com */
export const domainKey = d => d.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '')

/** 從首頁 HTML 列出所有 icon 宣告，依清楚程度排序：SVG > apple-touch-icon > 有標尺寸的大 icon > 其他 icon */
/** 拿掉 SVG 裡的 @media (prefers-color-scheme: dark) 區塊。
 * 有些公司的 favicon 會依系統深淺色換色（例如 Scale AI、OpenAI 在深色模式變白色），
 * 但職缺版的 logo 底一律是白色，用 <img> 放進來時跟著訪客的系統變白就看不到了。固定用它給白底的預設色。 */
export function stripDarkScheme(svg) {
  let out = '', i = 0
  const re = /@media[^{]*prefers-color-scheme\s*:\s*dark[^{]*\{/gi
  let m
  while ((m = re.exec(svg))) {
    out += svg.slice(i, m.index)
    let depth = 1, j = m.index + m[0].length
    while (j < svg.length && depth) { if (svg[j] === '{') depth++; else if (svg[j] === '}') depth--; j++ }
    i = j; re.lastIndex = j
  }
  return out + svg.slice(i)
}

export function pickIcon(html, baseUrl) {
  const links = [...html.matchAll(/<link\b[^>]*>/gi)].map(m => {
    const tag = m[0], attr = k => tag.match(new RegExp(`\\b${k}\\s*=\\s*["']([^"']+)["']`, 'i'))?.[1] ?? ''
    return { rel: attr('rel').toLowerCase(), href: attr('href'), type: attr('type').toLowerCase(), sizes: attr('sizes').toLowerCase() }
  }).filter(l => l.href && /(^|\s)(icon|apple-touch-icon|apple-touch-icon-precomposed|mask-icon)(\s|$)/.test(l.rel))
  const score = l => {
    if (l.rel.includes('mask-icon')) return 0 // 單色遮罩，通常是黑的，最後才用
    const svg = l.type.includes('svg') || /\.svg(\?|$)/i.test(l.href)
    const px = Math.max(0, ...(l.sizes.match(/\d+/g) || ['0']).map(Number))
    if (svg) return 1000
    if (l.rel.includes('apple-touch-icon')) return 500 + px
    return px || 32
  }
  const best = links.sort((a, b) => score(b) - score(a))[0]
  return best ? new URL(best.href, baseUrl).href : null
}

const extOf = (type, url) => type.includes('svg') ? 'svg' : type.includes('png') ? 'png' : type.includes('jpeg') ? 'jpg' : type.includes('webp') ? 'webp' : type.includes('icon') ? 'ico' : (url.match(/\.(svg|png|jpe?g|webp|ico)(\?|$)/i)?.[1]?.toLowerCase().replace('jpeg', 'jpg') ?? null)

async function get(url, ms = 20000) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms)
  try { return await fetch(url, { redirect: 'follow', signal: ctl.signal, headers: { 'user-agent': UA } }) }
  finally { clearTimeout(t) }
}

async function fetchLogo(domain) {
  const home = `https://${domain}/`
  let iconUrl = null
  try { const r = await get(home); if (r.ok) iconUrl = pickIcon(await r.text(), r.url) } catch { /* 首頁打不開就退回 /apple-touch-icon.png */ }
  for (const u of [iconUrl, `https://${domain}/apple-touch-icon.png`, `https://${domain}/favicon.ico`].filter(Boolean)) {
    try {
      const r = await get(u)
      const type = (r.headers.get('content-type') || '').toLowerCase()
      if (!r.ok || !(type.startsWith('image/') || /\.svg(\?|$)/i.test(u))) continue
      const buf = Buffer.from(await r.arrayBuffer())
      if (buf.length < 100 || buf.length > MAX_BYTES) continue
      const ext = extOf(type, u)
      if (!ext) continue
      if (ext === 'svg' && /<script/i.test(buf.toString('utf8'))) continue // 不收帶程式的 SVG
      if (ext === 'svg') return { buf: Buffer.from(stripDarkScheme(buf.toString('utf8'))), ext, source: u }
      return { buf, ext, source: u }
    } catch { /* 換下一個候選 */ }
  }
  return null
}

async function main() {
  const dry = process.argv.includes('--dry-run'), force = process.argv.includes('--force')
  const list = JSON.parse(fs.readFileSync(FILE, 'utf8'))
  fs.mkdirSync(DIR, { recursive: true })
  const byCompany = new Map()
  for (const o of list) if (o.domain) byCompany.set(domainKey(o.domain), o.domain)
  const have = new Map(fs.readdirSync(DIR).map(f => [f.replace(/\.(svg|png|jpg|webp|ico)$/, ''), f]))
  const got = [], missed = []
  for (const [key, domain] of byCompany) {
    if (have.has(key) && !force) continue
    if (dry) { console.log(`會抓：${key}（${domain}）`); continue }
    const logo = await fetchLogo(domain)
    if (!logo) { missed.push(`${key}（${domain}）`); continue }
    for (const old of fs.readdirSync(DIR).filter(f => f.startsWith(`${key}.`))) fs.rmSync(path.join(DIR, old))
    fs.writeFileSync(path.join(DIR, `${key}.${logo.ext}`), logo.buf)
    have.set(key, `${key}.${logo.ext}`); got.push(`${key} ← ${logo.source}`)
  }
  // 寫回每筆職缺的 logo 路徑（沒有檔案的清成 null，頁面會改顯示縮寫字卡）
  for (const o of list) { const f = o.domain ? have.get(domainKey(o.domain)) : null; o.logo = f ? `/logos/${f}` : null }
  if (!dry) fs.writeFileSync(FILE, JSON.stringify(list, null, 1) + '\n')
  console.log(`logo：新抓 ${got.length}、抓不到 ${missed.length}、共 ${have.size} 家有 logo`)
  for (const g of got) console.log(`  ✓ ${g}`)
  for (const m of missed) console.log(`  ✗ ${m}（頁面會顯示縮寫字卡）`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main()
