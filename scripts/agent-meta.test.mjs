// 部署後比對用的 agent:* 濾除：正例要過，反例（別的差異）一定要擋（npm test 會跑）
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { countAgentMeta, sameAfterStrip, stripAgentMeta } from './agent-meta.mjs'

// 建置出來的樣子，與 2026-12-04 線上實際插入的四個標籤（content 照抄線上格式，內容縮短）
const built = '<head>\n    <meta charset="utf-8" />\n    <script>try{}catch(e){}</script>\n<title>未來世界的人類職業｜futurehuman.work</title></head><body><main><h1>x</h1></main></body>'
const cf = '<meta name="agent:instructions" content="Use this search API to find relevant content across this site. Results are returned in Markdown.">'
  + '<meta name="agent:endpoint" content="https://futurehuman.work/.well-known/search?q={query}">'
  + '<meta name="agent:method" content="GET">'
  + '<meta name="agent:documentation" content="https://developers.cloudflare.com/ai-search/how-to/search-for-agents/">'
const live = built.replace('<script>', cf + '<script>')

test('Cloudflare 插的四個 agent:* 濾掉後跟建置一模一樣', () => {
  assert.equal(countAgentMeta(live), 4)
  assert.equal(stripAgentMeta(live), built)
  assert.ok(sameAfterStrip(live, built))
})

test('沒有 agent:* 時原樣不動', () => {
  assert.equal(stripAgentMeta(built), built)
})

test('反例：線上多一個別的 meta ⇒ 比對失敗', () => {
  const extra = live.replace('<script>', '<meta name="robots" content="noindex"><script>')
  assert.equal(sameAfterStrip(extra, built), false)
})

test('反例：name 不是 agent: 開頭的不濾（agentx、description 內容寫 agent:）', () => {
  for (const tag of ['<meta name="agentx" content="a">', '<meta name="description" content="agent:method">', '<meta property="agent:method" content="GET">']) {
    assert.equal(sameAfterStrip(live.replace('<script>', tag + '<script>'), built), false, tag)
  }
})

test('正文寫到 agent: 的字（跳脫過的）不會被動到', () => {
  const page = built.replace('<h1>x</h1>', '<h1>x</h1><p>&lt;meta name="agent:method" content="GET"&gt; agent:endpoint</p>')
  assert.equal(stripAgentMeta(page), page)
  assert.equal(sameAfterStrip(page, built), false)
})

test('反例：頁面內容不同（舊版還在線上）⇒ 比對失敗', () => {
  assert.equal(sameAfterStrip(live.replace('<h1>x</h1>', '<h1>y</h1>'), built), false)
})

test('Cloudflare 換寫法（自閉合、屬性順序不同）就不濾，閘門會紅燈而不是默默放過', () => {
  for (const tag of ['<meta name="agent:method" content="GET" />', '<meta content="GET" name="agent:method">']) {
    assert.equal(sameAfterStrip(built.replace('<script>', tag + '<script>'), built), false, tag)
  }
})
