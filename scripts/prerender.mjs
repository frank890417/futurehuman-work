#!/usr/bin/env node
// 預渲染：用 React 自己的 renderToString（.ssr/entry-server.js），把每條路由寫成 dist/<路徑>/index.html，
// 另外產 404.html（每個語系各一份，Cloudflare 會回最近的那一份）與 sitemap.xml。任何一條失敗整個建置就停。
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const DIST = path.resolve('dist'), SITE = 'https://futurehuman.work'
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8')
const { render, ROUTES } = await import(pathToFileURL(path.resolve('.ssr/entry-server.js')).href)
const LOCALES = JSON.parse(fs.readFileSync('src/generated/content.json', 'utf8')).locales

function page(pathname) {
  const r = render(pathname)
  const out = template
    .replace('<html lang="__LANG__">', `<html lang="${r.htmlLang}" data-route="${pathname}">`)
    .replace('<!--app-head-->', r.head)
    .replace('<!--app-html-->', r.html)
  if (out.includes('__LANG__') || out.includes('<!--app-')) throw new Error(`${pathname}: 範本佔位沒有換掉`)
  return out
}

for (const r of ROUTES) {
  const file = path.join(DIST, r.path.slice(1), 'index.html')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, page(r.path))
}
for (const l of LOCALES) fs.writeFileSync(path.join(DIST, l.prefix.slice(1), '404.html'), page(`${l.prefix}/404`))

const today = new Date().toISOString().slice(0, 10)
const urls = ROUTES.map(r => {
  const alts = Object.entries(r.alternates).map(([hl, p]) => `    <xhtml:link rel="alternate" hreflang="${hl}" href="${SITE}${p}"/>`)
  alts.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${r.alternates[LOCALES[0].hreflang]}"/>`)
  return `  <url>\n    <loc>${SITE}${r.path}</loc>\n    <lastmod>${today}</lastmod>\n${alts.join('\n')}\n  </url>`
})
fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`)
console.log(`✅ 預渲染 ${ROUTES.length} 條路由＋${LOCALES.length} 份 404＋sitemap.xml`)
