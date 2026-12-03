#!/usr/bin/env node
// 職業插圖產生器：visual/illustration/jobs/<代號>.mjs（配方）→ public/illustrations/jobs/<代號>.svg
// 用法：node visual/illustration/build.mjs            全部重畫
//       node visual/illustration/build.mjs <代號…>    只畫這幾個
//       node visual/illustration/build.mjs --check    只比對：配方畫出來的跟 public/ 裡的一不一樣（不寫檔）
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import matter from 'gray-matter'
import * as draw from './lib/draw.mjs'
import { figure, stage } from './lib/figure.mjs'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..')
const RECIPES = path.join(ROOT, 'visual/illustration/jobs')
const OUT = path.join(ROOT, 'public/illustrations/jobs')
const { TOKENS } = draw

export async function renderJob(slug) {
  const md = path.join(ROOT, 'content/jobs', `${slug}.md`)
  if (!fs.existsSync(md)) throw new Error(`沒有這個職業：content/jobs/${slug}.md`)
  const data = matter(fs.readFileSync(md, 'utf8')).data
  const zh = data['zh-TW']
  if (!zh?.illustration) throw new Error(`content/jobs/${slug}.md 的 zh-TW 缺 illustration（插圖畫的是什麼，一句話）`)
  const mod = await import(pathToFileURL(path.join(RECIPES, `${slug}.mjs`)).href)
  const out = mod.default({ figure, ...draw })
  const shapes = stage(out.shapes, { x: out.x ?? 200, ground: TOKENS.canvas.ground, facing: out.facing ?? 1, scale: out.scale ?? TOKENS.figure.scale })
  return draw.svgDocument({ title: `${zh.name}：${zh.illustration}`, shapes, seed: slug })
}

async function main() {
  const args = process.argv.slice(2)
  const check = args.includes('--check')
  const all = fs.readdirSync(RECIPES).filter(f => f.endsWith('.mjs')).map(f => f.replace(/\.mjs$/, ''))
  const slugs = args.filter(a => !a.startsWith('--'))
  const todo = slugs.length ? slugs : all
  fs.mkdirSync(OUT, { recursive: true })
  let drift = 0
  for (const slug of todo) {
    const svg = await renderJob(slug)
    const file = path.join(OUT, `${slug}.svg`)
    if (check) {
      const cur = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null
      if (cur !== svg) { drift++; console.error(`✗ ${slug}：public/illustrations/jobs/${slug}.svg 跟配方畫出來的不一樣，跑 node visual/illustration/build.mjs ${slug}`) }
      continue
    }
    fs.writeFileSync(file, svg)
    console.log(`✓ ${slug}.svg  ${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`)
  }
  if (check) {
    if (drift) process.exit(1)
    console.log(`✓ ${todo.length} 張插圖跟配方一致`)
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(e => { console.error(e.message); process.exit(1) })
