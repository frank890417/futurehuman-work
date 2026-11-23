// 產生 visual/identity/2026-11-24-r1-directions.html：把 palettes.mjs 與 audit-results.json 嵌進 page.tmpl.html。
// 用法：node visual/identity/r1/audit.mjs && node visual/identity/r1/build.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DIRS } from './palettes.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const audit = JSON.parse(readFileSync(join(here, 'audit-results.json'), 'utf8'))
const tmpl = readFileSync(join(here, 'page.tmpl.html'), 'utf8')
const data = `const DIRS = ${JSON.stringify(DIRS)}\nconst AUDIT = ${JSON.stringify(audit)}`
const out = join(here, '..', '2026-11-24-r1-directions.html')
writeFileSync(out, tmpl.replace('/*__DATA__*/', data))
console.log('wrote', out)
