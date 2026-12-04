// 全站搜尋的測試：切詞、引擎（正例與反例）、索引筆數守恆、每筆結果都連到存在的正式網址。
// 用真的內容建一次（buildContent 會寫 src/generated/），筆數一律從內容算，不寫死（職缺雷達每週會改職缺數）。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { buildContent } from './build-content.mjs'
import { searchDocs, expectedCounts, KINDS } from './search-index.mjs'
import { tokenize, tokenizeLoose, squash } from '../src/search/tokenizer.mjs'
import { createEngine, highlightHtml, makeSnippet, groupResults, countByKind } from '../src/search/engine.mjs'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
buildContent()
const GEN = p => JSON.parse(fs.readFileSync(path.join(ROOT, 'src/generated', p), 'utf8'))
const content = GEN('content.json'), routes = GEN('routes.json')
const index = Object.fromEntries(content.locales.map(l => [l.code, GEN(`search.${l.code}.json`)]))
const zh = createEngine(index['zh-TW']), en = createEngine(index.en)
const ids = (e, q, opts) => e.search(q, { limit: 500, ...opts }).map(r => r.doc.i)

// ── 切詞 ─────────────────────────────────────────────
test('切詞：中文單字＋雙字，英文取詞，全形轉半形、轉小寫', () => {
  assert.deepEqual(tokenize('造夢師'), ['造', '夢', '師', '造夢', '夢師'])
  assert.deepEqual(tokenize('長照'), ['長', '照', '長照'])
  assert.deepEqual(tokenize('AI 稽核員'), ['ai', '稽', '核', '員', '稽核', '核員'])
  assert.deepEqual(tokenize('ＡＩ　Nurse'), ['ai', 'nurse'])
  assert.deepEqual(tokenize(''), []); assert.deepEqual(tokenize(null), []); assert.deepEqual(tokenize(' ,,, '), [])
  assert.deepEqual(tokenizeLoose('量子烤箱'), ['量子', '子烤', '烤箱'])
  assert.equal(squash('《造夢師》 (Dream)'), '造夢師dream')
})

// ── 索引：筆數守恆、網址 ────────────────────────────────
test('中英索引每一類的筆數都等於內容的筆數', () => {
  for (const l of content.locales) {
    const docs = index[l.code], want = expectedCounts(content, l.code, routes)
    assert.equal(want.future, content.jobs.length); assert.equal(want.atlas, content.occupations.length)
    assert.equal(want.emerging, content.emerging.length); assert.equal(want.opening, content.openings.length); assert.equal(want.finding, content.findings.length)
    for (const k of KINDS) assert.equal(docs.filter(d => d.k === k).length, want[k], `${l.code} ${k}`)
    assert.equal(docs.length, Object.values(want).reduce((a, b) => a + b, 0))
  }
  assert.ok(content.jobs.length >= 40 && content.occupations.length === 100, '內容沒讀到')
})

test('寫出來的索引就是 searchDocs 的結果；兩個語系的鍵一一對應', () => {
  for (const l of content.locales) assert.deepEqual(index[l.code], searchDocs(content, l.code, routes))
  const keys = code => index[code].map(d => d.i).sort()
  assert.deepEqual(keys('zh-TW'), keys('en'))
  assert.equal(new Set(keys('en')).size, index.en.length, '鍵不重複')
})

test('每一筆都連到存在的正式網址；錨點對得上職缺與研究摘錄', () => {
  const paths = new Set(routes.map(r => r.path))
  const openingIds = new Set(content.openings.map(o => o.id)), findingIds = new Set(content.findings.map(f => f.id))
  for (const l of content.locales) for (const d of index[l.code]) {
    const [p, hash] = d.u.split('#')
    assert.ok(paths.has(p), `${l.code} ${d.i} → ${d.u} 不是路由`)
    assert.equal(routes.find(r => r.path === p).locale, l.code, `${d.i} 連到別的語系`)
    if (d.k === 'opening') assert.ok(openingIds.has(hash) && p.endsWith('/openings/'), d.u)
    if (d.k === 'finding') assert.ok(hash.startsWith('f-') && findingIds.has(hash.slice(2)) && p.endsWith('/report/'), d.u)
    if (!['opening', 'finding'].includes(d.k)) assert.equal(hash, undefined, d.u)
    assert.ok(d.t && d.t.trim(), `${d.i} 沒有名字`)
  }
  assert.ok(routes.some(r => r.page === 'search' && r.path === '/search/') && routes.some(r => r.page === 'search' && r.path === '/en/search/'), '/search/ 兩個語系都有路由')
})

// ── 正例 ────────────────────────────────────────────
test('中文部分詞：「造夢」找到造夢師、「長照」找到空間調音師', () => {
  assert.equal(ids(zh, '造夢')[0], 'future:dream-maker')
  assert.ok(ids(zh, '長照').includes('future:room-tuner'))
  assert.ok(ids(zh, '調音').includes('future:room-tuner'))
  assert.ok(ids(zh, '孤獨').includes('future:loneliness-prescriber'))
  assert.equal(zh.search('長照')[0].partial, false)
})
test('百種職業、竄起職業、職缺、研究摘錄都找得到', () => {
  assert.ok(ids(zh, '護理').slice(0, 3).includes('atlas:registered-nurse'))
  assert.equal(ids(zh, '翻譯')[0], 'atlas:translator')
  assert.ok(ids(zh, 'AI 稽核').includes('emerging:ai-bias-auditor'))
  const op = content.openings[0], f = content.findings[0]
  assert.ok(ids(en, op.company).includes(`opening:${op.id}`), `職缺 ${op.company}`)
  assert.ok(ids(zh, f.source.publisher.split(' ')[0]).length > 0)
  assert.ok(ids(zh, '曝露', { kinds: ['finding'] }).length > 0)
})
test('英文：前綴、拼錯一個字、大小寫；跨語言（中文站打英文、英文站打中文）', () => {
  assert.equal(ids(en, 'dream')[0], 'future:dream-maker')
  assert.equal(ids(en, 'Loneliness')[0], 'future:loneliness-prescriber')
  assert.ok(ids(en, 'translatr').includes('atlas:translator'), '拼錯')
  assert.ok(ids(en, 'transl').includes('atlas:translator'), '前綴')
  assert.ok(ids(zh, 'translator').includes('atlas:translator'), '中文站打英文')
  assert.ok(ids(en, '造夢').includes('future:dream-maker'), '英文站打中文')
  assert.ok(ids(en, 'nurse').slice(0, 2).includes('atlas:registered-nurse'))
})
test('名字完全相等的排第一；名字裡有的贏過只在正文有的', () => {
  for (const j of content.jobs.slice(0, 12)) assert.equal(ids(zh, j.i18n['zh-TW'].name)[0], `future:${j.slug}`, j.i18n['zh-TW'].name)
  for (const o of content.occupations.slice(0, 12)) assert.equal(ids(en, o.en)[0], `atlas:${o.id}`, o.en)
})
test('多個英文詞：整句出現的排前面；打完的詞不做前綴（home 不撈 homework）', () => {
  const top = ids(en, 'care home').slice(0, 3)
  assert.ok(top.includes('future:care-robot-coordinator') && top.includes('future:room-tuner'), top.join())
  assert.ok(!top.some(i => /teacher/.test(i)), top.join())
})

// ── 反例 ────────────────────────────────────────────
test('反例：亂碼、空字串、只有標點查無結果；中文查不到全部時標 partial', () => {
  for (const q of ['xyzzy', 'qwfpgjluy', '', '   ', '！？。', '<>']) assert.deepEqual(ids(zh, q), [], JSON.stringify(q))
  assert.deepEqual(ids(en, 'zzqx'), [])
  const r = zh.search('量子烤箱') // 沒有任何一筆同時有「量子烤箱」四個字
  assert.ok(r.every(x => x.partial))
  assert.ok(!ids(zh, '造夢').includes('future:room-tuner'), '造夢不該找到空間調音師')
  assert.ok(!ids(zh, '長照').includes('future:dream-maker'), '長照不該找到造夢師')
  assert.ok(!ids(en, 'dream').some(i => i.startsWith('atlas:')), 'dream 不該找到百種職業')
})
test('類型篩選只回傳該類', () => {
  const r = zh.search('機器人', { kinds: ['future'] })
  assert.ok(r.length > 0 && r.every(x => x.doc.k === 'future'))
})

// ── 安全與輸出 ────────────────────────────────────────
test('標亮先 escape 再包 <mark>，不會帶進任何別的 HTML', () => {
  assert.equal(highlightHtml('<img src=x onerror=alert(1)> 造夢', '造夢'), '&lt;img src=x onerror=alert(1)&gt; <mark>造夢</mark>')
  assert.equal(highlightHtml('a<b>', '<b>'), 'a&lt;<mark>b</mark>&gt;')
  const snip = makeSnippet({ d: '前'.repeat(80) + '<script>長照</script>', x: '' }, '長照')
  assert.ok(snip.includes('<mark>長照</mark>') && !snip.includes('<script>') && snip.startsWith('…'))
  for (const r of zh.search('長照')) assert.ok(!/<(?!\/?mark>)/.test(r.titleHtml + r.snippet), r.doc.i)
})
test('英文標亮從字首比：打完的詞要整個字，最後一個詞可以只是開頭', () => {
  assert.equal(highlightHtml('Career and care homes', 'care home'), 'Career and <mark>care</mark> <mark>home</mark>s')
  assert.equal(highlightHtml('translators', 'transl'), '<mark>transl</mark>ators')
})
test('英文摘要不從字中間切：頭尾都是完整的字', () => {
  const words = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua'
  const text = `${words} ${words} firmware ${words} ${words}`
  const plain = s => s.replace(/<\/?mark>/g, '')
  const ok = new Set([...words.split(' '), 'firmware'])
  for (const span of [60, 90, 150]) {
    const tokens = plain(makeSnippet({ d: text, x: '' }, 'firmware', span)).replace(/^…|…$/g, '').trim().split(/\s+/)
    assert.ok(tokens.every(t => ok.has(t)), `${span}: ${tokens.join(' ')}`)
    assert.ok(tokens.includes('firmware'))
  }
  // 真的索引：切出來的頭尾要是原文裡的整個字
  const whole = (src, tok, atStart) => new RegExp(atStart ? `(^|[^A-Za-z0-9])${tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}` : `${tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^A-Za-z0-9]|$)`).test(src)
  for (const q of ['robot', 'care home', 'teacher', 'translator', 'nurse', 'climate']) {
    for (const r of en.search(q, { limit: 40 })) {
      const s = plain(r.snippet).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      const src = `${r.doc.d} ${r.doc.x ?? ''}`
      if (s.startsWith('…')) { const first = s.slice(1).match(/^[A-Za-z0-9]+/)?.[0]; if (first) assert.ok(whole(src, first, true), `${q} ${r.doc.i} 開頭「${s.slice(0, 30)}」`) }
      if (s.endsWith('…')) { const last = s.slice(0, -1).match(/[A-Za-z0-9]+$/)?.[0]; if (last) assert.ok(whole(src, last, false), `${q} ${r.doc.i} 結尾「${s.slice(-30)}」`) }
    }
  }
})
test('分組：依類型、組內保留順序、每組上限', () => {
  const r = zh.rank('機器人')
  const g = groupResults(r, { perGroup: 2 })
  assert.ok(g.every(x => x.items.length <= 2 && x.items.every(i => i.doc.k === x.kind)))
  assert.equal(g.reduce((n, x) => n + x.total, 0), r.length)
  assert.deepEqual(Object.values(countByKind(r)).reduce((a, b) => a + b, 0), r.length)
})
