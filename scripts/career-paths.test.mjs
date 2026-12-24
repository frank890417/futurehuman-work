// 舊職業「可以往哪裡走」的資料檢查（規則在 build-content.mjs 的 pathProblems）。
// 反例都從真的資料改壞：拿掉出處、類型、語言，檢查一定要抓到。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { pathProblems } from './build-content.mjs'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const read = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', f), 'utf8'))
const occ = read('atlas/occupations.json')
const ids = {
  occupation: new Set(occ.map(o => o.id)), emerging: new Set(read('emerging.json').map(e => e.id)),
  job: new Set(fs.readdirSync(path.join(ROOT, 'content/jobs')).filter(f => f.endsWith('.md')).map(f => f.slice(0, -3))),
}
const withPaths = occ.filter(o => o.paths)
/** 找一條這個類型的路，改壞它，回傳檢查結果 */
const broken = (evidence, change) => {
  const o = structuredClone(withPaths.find(x => x.paths.some(p => p.evidence === evidence)))
  change(o.paths.find(p => p.evidence === evidence), o)
  return pathProblems(o, ids).join('\n')
}

test('現有的每一條路都通過檢查', () => {
  assert.ok(withPaths.length > 0)
  for (const o of withPaths) assert.deepEqual(pathProblems(o, ids), [], o.id)
})
test('有出處的轉職與能力相近，拿掉出處就擋', () => {
  for (const e of ['transition', 'similar']) {
    assert.match(broken(e, p => { p.sources = [] }), /一定要有出處/)
    assert.match(broken(e, p => { delete p.sources }), /sources 要是清單/)
    assert.match(broken(e, p => { p.sources[0].url = 'https://www.bls.gov/' }), /具體頁面/)
  }
})
test('推想可以沒有出處', () => assert.equal(broken('inference', p => { p.sources = [] }), ''))
test('沒標類型、缺語言、缺查閱日、目的地不存在、指到自己，都擋', () => {
  assert.match(broken('similar', p => { delete p.evidence }), /evidence 要是/)
  assert.match(broken('similar', p => { p.gap_en = '' }), /缺 gap_en/)
  assert.match(broken('similar', p => { delete p.checked }), /查閱日/)
  assert.match(broken('similar', p => { p.to.id = 'no-such-job' }), /目的地不存在/)
  assert.match(broken('similar', (p, o) => { p.to = { kind: 'occupation', id: o.id } }), /指到自己/)
})
