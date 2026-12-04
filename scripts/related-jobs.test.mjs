// 職業頁底下「相關職業」的規則測試（scripts/related-jobs.mjs）。渲染後的檢查在 verify-dist.mjs ⑦。
// 不寫死哪一頁推了誰：內容會一直改，寫死的範例遲早被寫壞（職業頁 skill lessons ⑫）。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { relatedJobs, COUNT, SAME_ROOT_MAX } from './related-jobs.mjs'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const DIR = path.join(ROOT, 'content/jobs')
const files = fs.readdirSync(DIR).filter(f => f.endsWith('.md'))
const jobs = files.map(f => {
  const d = matter(fs.readFileSync(path.join(DIR, f), 'utf8')).data
  return { slug: f.slice(0, -3), order: d.order ?? 999, theme: d.theme || null, growsFrom: d.growsFrom || [], signals: d.signals || [], quote: d.quote || null, i18n: { 'zh-TW': d['zh-TW'], en: d.en } }
})

test('content/jobs 裡每一個職業都有 3 到 4 個相關職業，不推自己、不重複、都是真的職業', () => {
  const r = relatedJobs(jobs)
  assert.equal(Object.keys(r).length, files.length)
  const slugs = new Set(jobs.map(j => j.slug))
  for (const j of jobs) {
    const list = r[j.slug]
    assert.ok(list.length >= 3 && list.length <= 4, `${j.slug} 有 ${list.length} 個`)
    assert.ok(!list.includes(j.slug), `${j.slug} 推到自己`)
    assert.equal(new Set(list).size, list.length, `${j.slug} 有重複`)
    for (const s of list) assert.ok(slugs.has(s), `${j.slug} 推到不存在的 ${s}`)
  }
})

test('結果固定：同一份資料、輸入順序打亂，算出來一樣', () => {
  const a = relatedJobs(jobs)
  const shuffled = [...jobs].reverse().sort((x, y) => (x.slug.length % 3) - (y.slug.length % 3))
  assert.deepEqual(relatedJobs(shuffled), a)
  assert.deepEqual(relatedJobs(jobs), a)
})

// 小樣本：規則本身
const mk = (slug, o, theme, growsFrom = [], signals = [], extra = '') =>
  ({ slug, order: o, theme, growsFrom, signals, quote: null, i18n: { 'zh-TW': { name: `職業${slug}`, scene: extra }, en: { name: `Job ${slug}` } } })

test('內文提到對方的名字，排在最前面', () => {
  const r = relatedJobs([mk('a', 1, 'x', [], [], '他常去找職業e幫忙'), mk('b', 2, 'x'), mk('c', 3, 'x'), mk('d', 4, 'x'), mk('e', 5, 'y')])
  assert.equal(r.a[0], 'e')
})

test(`同源的最多 ${SAME_ROOT_MAX} 個，其餘留給不同源但相關的`, () => {
  const same = ['b', 'c', 'd', 'e'].map((s, i) => mk(s, i + 2, 'x', ['nurse']))
  const other = ['f', 'g'].map((s, i) => mk(s, i + 10, 'x', ['farmer']))
  const r = relatedJobs([mk('a', 1, 'x', ['nurse']), ...same, ...other])
  assert.equal(r.a.length, COUNT)
  assert.equal(r.a.filter(s => ['b', 'c', 'd', 'e'].includes(s)).length, SAME_ROOT_MAX)
  assert.ok(r.a.includes('f') && r.a.includes('g'))
})

test('不同源的不夠，再補同源的', () => {
  const r = relatedJobs([mk('a', 1, 'x', ['nurse']), ...['b', 'c', 'd', 'e'].map((s, i) => mk(s, i + 2, 'y', ['nurse']))])
  assert.equal(r.a.length, 4)
})
