// node --test scripts/fetch-logos.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { domainKey, pickIcon, stripDarkScheme } from './fetch-logos.mjs'

const base = 'https://example.com/'

test('SVG icon 優先於 PNG', () => {
  const html = '<link rel="icon" href="/favicon-32.png" sizes="32x32"><link rel="icon" type="image/svg+xml" href="/logo.svg">'
  assert.equal(pickIcon(html, base), 'https://example.com/logo.svg')
})
test('沒有 SVG 時 apple-touch-icon 優先於小 favicon', () => {
  const html = '<link rel="shortcut icon" href="/favicon.ico"><link rel="apple-touch-icon" sizes="180x180" href="/apple.png">'
  assert.equal(pickIcon(html, base), 'https://example.com/apple.png')
})
test('多個尺寸挑最大的', () => {
  const html = '<link rel="icon" sizes="16x16" href="/a.png"><link rel="icon" sizes="192x192" href="/b.png">'
  assert.equal(pickIcon(html, base), 'https://example.com/b.png')
})
test('mask-icon（單色遮罩）排最後', () => {
  const html = '<link rel="mask-icon" href="/mask.svg"><link rel="icon" href="/favicon.png">'
  assert.equal(pickIcon(html, base), 'https://example.com/favicon.png')
})
test('相對網址、單引號、屬性順序不同都讀得到', () => {
  const html = "<link href='img/i.png' sizes='64x64' rel='icon'>"
  assert.equal(pickIcon(html, 'https://example.com/en/'), 'https://example.com/en/img/i.png')
})
test('沒有任何 icon 宣告回 null', () => {
  assert.equal(pickIcon('<link rel="stylesheet" href="/a.css">', base), null)
})
test('網域轉成檔名：去掉協定、www 與路徑', () => {
  assert.equal(domainKey('https://www.anthropic.com/careers'), 'anthropic.com')
  assert.equal(domainKey('tsmc.com'), 'tsmc.com')
  assert.equal(domainKey('WWW.104.com.tw'), '104.com.tw')
})

test('SVG 的深色模式換色區塊會被拿掉，白底上不會變成白色', () => {
  const svg = '<svg><style>path { fill: #000; } @media (prefers-color-scheme: dark) { path { fill: #fff; } } .x{}</style><path/></svg>'
  const out = stripDarkScheme(svg)
  assert.ok(!out.includes('#fff'))
  assert.ok(out.includes('fill: #000') && out.includes('.x{}'))
})
test('沒有深色區塊的 SVG 原樣不動', () => {
  const svg = '<svg><style>@media (max-width: 10px) { a { b: c } }</style></svg>'
  assert.equal(stripDarkScheme(svg), svg)
})
