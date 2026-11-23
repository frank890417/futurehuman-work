// 把 palettes.mjs 寫成 tokens-audit 吃的形狀（visual/identity/tokens-r1-<id>.json），逐一跑驗收，結果寫進 r1/audit-results.json 給預覽頁用。
// 用法：node visual/identity/r1/audit.mjs
import { writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DIRS, PAIRS } from './palettes.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const AUDIT = '/Users/cheyuwu/Projects/muse-bot/tools/brand-color/tokens-audit.mjs'
const results = {}

for (const [id, d] of Object.entries(DIRS)) {
  const modes = {}
  for (const m of ['dark', 'light']) {
    const p = d[m]
    const tokens = { 'surface-2': p['surface-2'], 'ink-1': p['ink-1'], 'ink-2': p['ink-2'], 'ink-3': p['ink-3'], rule: p.rule, 'rule-2': p['rule-2'], brand: p.brand, signal: p.signal, nodata: p.nodata,
      'ink-on-brand': m === 'dark' ? p.surface : p['ink-1'] }
    p.ramp.forEach((c, i) => { tokens[`ramp-${i + 1}`] = c; tokens[`ramp-text-${i + 1}`] = p['ramp-text'][i] })
    modes[m] = { surface: p.surface, tokens }
  }
  const text_pairs = [
    ['ink-1', 'surface'], ['ink-2', 'surface'], ['ink-3', 'surface'],
    ['ink-1', 'surface-2'], ['ink-2', 'surface-2'], ['ink-3', 'surface-2'],
    ['ink-1', 'nodata'],
    ...[1, 2, 3, 4].map(i => [`ramp-text-${i}`, `ramp-${i}`]),
    ...PAIRS[id],
  ]
  const json = {
    name: `futurehuman.work R1 方向 ${id}「${d.name}」`,
    modes, text_pairs,
    sequential: { dark: d.dark.ramp, light: d.light.ramp },
  }
  const file = join(here, '..', `tokens-r1-${id}.json`)
  writeFileSync(file, JSON.stringify(json, null, 2) + '\n')
  let out = '', code = 0
  try { out = execFileSync('node', [AUDIT, file, '--pairs', 'all'], { encoding: 'utf8' }) }
  catch (e) { out = e.stdout; code = e.status }
  const fails = (out.match(/\[FAIL\]/g) || []).length, warns = (out.match(/\[WARN\]/g) || []).length
  const pass = (out.match(/\[PASS\]/g) || []).length
  results[id] = { code, pass, fails, warns, failLines: out.split('\n').filter(l => l.includes('[FAIL]')).map(s => s.trim()) }
  console.log(`\n######## ${id} ${d.name}  exit ${code}  PASS ${pass} FAIL ${fails} WARN ${warns}`)
  console.log(out.split('\n').filter(l => /FAIL|WARN|序列|==/.test(l)).join('\n'))
}
writeFileSync(join(here, 'audit-results.json'), JSON.stringify(results, null, 2) + '\n')
