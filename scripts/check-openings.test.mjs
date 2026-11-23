// node --test scripts/check-openings.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { classify } from './check-openings.mjs'

const u = 'https://job-boards.greenhouse.io/acme/jobs/123'

test('200 而且沒有截止字樣＝開著', () => {
  assert.equal(classify({ status: 200, url: u, finalUrl: u, body: '<h1>Model Behavior Designer</h1>Apply now' }).verdict, 'open')
})
test('404／410＝截止', () => {
  assert.equal(classify({ status: 404, url: u, finalUrl: u }).verdict, 'closed')
  assert.equal(classify({ status: 410, url: u, finalUrl: u }).verdict, 'closed')
})
test('頁面寫著不再收件＝截止（英文、中文、大小寫不拘）', () => {
  assert.equal(classify({ status: 200, url: u, finalUrl: u, body: 'Sorry, this job is No Longer Accepting Applications' }).verdict, 'closed')
  assert.equal(classify({ status: 200, url: u, finalUrl: u, body: '很抱歉，此職缺已下架' }).verdict, 'closed')
})
test('Greenhouse 轉到 error=true＝截止', () => {
  assert.equal(classify({ status: 200, url: u, finalUrl: 'https://job-boards.greenhouse.io/acme?error=true' }).verdict, 'closed')
})
test('Lever 轉回公司列表頁＝截止', () => {
  const lu = 'https://jobs.lever.co/acme/abc-123'
  assert.equal(classify({ status: 200, url: lu, finalUrl: 'https://jobs.lever.co/acme' }).verdict, 'closed')
})
test('網路錯誤、被擋、伺服器錯誤＝無法判斷，不能關', () => {
  for (const status of [0, 403, 429, 500, 503]) assert.equal(classify({ status, url: u, finalUrl: u }).verdict, 'unknown')
})
test('同網域但往更深的路徑轉址（例如加語系）不算截止', () => {
  assert.equal(classify({ status: 200, url: u, finalUrl: 'https://job-boards.greenhouse.io/acme/jobs/123/en' }).verdict, 'open')
})
test('「舊版會紅」對照：只看 HTTP 狀態的判法會把已截止的 200 頁當成開著', () => {
  const naive = ({ status }) => (status === 200 ? 'open' : 'closed')
  const page = { status: 200, url: u, finalUrl: u, body: 'This position has been filled.' }
  assert.equal(naive(page), 'open')
  assert.equal(classify(page).verdict, 'closed')
})
