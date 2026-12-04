#!/usr/bin/env node
// 用本機的 Chrome（無頭）截網頁：指定寬度、深淺模式、可以只截某個元素。插圖驗收與樣張用。
// node visual/illustration/shoot.mjs <網址> <輸出.png> [--width 1440] [--height 900] [--theme light|dark]
//   [--selector ".job.has-il"]   只截這些元素合起來的範圍
//   [--eval "js"]                載入後先跑一段 JS（例如加一段 CSS 做變體）
//   [--full]                     截整頁
// 截之前會把延遲載入的圖改成立即載入、等全部解碼完（最多 10 秒）。
// 需要 Node 22（內建 WebSocket）。沒有 Chrome 就用 CHROME 環境變數指定路徑。
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const args = process.argv.slice(2)
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d }
const [url, out] = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--') && args[i - 1] !== '--full'))
if (!url || !out) { console.error('用法：node visual/illustration/shoot.mjs <網址> <輸出.png> [--width] [--height] [--theme] [--selector] [--eval] [--full]'); process.exit(2) }
const width = +opt('width', 1440), height = +opt('height', 900), theme = opt('theme', ''), selector = opt('selector', ''), evalJs = opt('eval', '')
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const port = 9400 + Math.floor(Math.random() * 400)
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'il-shoot-'))
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--hide-scrollbars', '--disable-gpu', 'about:blank'], { stdio: 'ignore' })
const sleep = ms => new Promise(r => setTimeout(r, ms))

let ws
try {
  let page
  for (let i = 0; i < 50 && !page; i++) {
    await sleep(150)
    try { page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page') } catch { /* 還沒起來 */ }
  }
  if (!page) throw new Error('Chrome 沒有起來')
  ws = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
  let id = 0
  const pending = new Map(), waiters = []
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data)
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result) }
    if (m.method) for (const w of waiters) if (w.method === m.method) { waiters.splice(waiters.indexOf(w), 1); w.res(m.params) }
  }
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })) })
  const once = method => new Promise(res => waiters.push({ method, res }))
  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: width < 600 })
  if (theme) await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('fh-theme','${theme}')}catch(e){}` })
  const loaded = once('Page.loadEventFired')
  await send('Page.navigate', { url })
  await loaded
  await sleep(600)
  if (evalJs) await send('Runtime.evaluate', { expression: evalJs, awaitPromise: true })
  // 延遲載入的圖改成立即載入，等全部解碼完（最多 10 秒）再截，整頁截圖才不會有空白的圖位
  await send('Runtime.evaluate', { awaitPromise: true, expression: `(async () => { const imgs=[...document.images]; imgs.forEach(i => { i.loading='eager' }); await Promise.race([Promise.all(imgs.map(i => i.decode().catch(() => {}))), new Promise(r => setTimeout(r, 10000))]) })()` })
  await sleep(400)
  let clip
  if (selector) {
    const r = await send('Runtime.evaluate', { returnByValue: true, expression: `(() => { const els=[...document.querySelectorAll(${JSON.stringify(selector)})]; if(!els.length) return null; els[0].scrollIntoView({block:'start'}); const b=els.map(e=>e.getBoundingClientRect()); const x=Math.min(...b.map(r=>r.left)), y=Math.min(...b.map(r=>r.top)); return {x:x+scrollX, y:y+scrollY, width:Math.max(...b.map(r=>r.right))-x, height:Math.max(...b.map(r=>r.bottom))-y} })()` })
    if (!r.result.value) throw new Error(`找不到 ${selector}`)
    clip = { ...r.result.value, scale: 1 }
  } else if (args.includes('--full')) {
    const m = await send('Page.getLayoutMetrics')
    clip = { x: 0, y: 0, width, height: Math.ceil(m.cssContentSize.height), scale: 1 }
  }
  await sleep(300)
  const shot = await send('Page.captureScreenshot', { format: 'png', ...(clip ? { clip, captureBeyondViewport: true } : {}) })
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true })
  fs.writeFileSync(out, Buffer.from(shot.data, 'base64'))
  console.log(`✓ ${out}`)
} catch (e) {
  console.error(`✗ ${e.message}`); process.exitCode = 1
} finally {
  try { ws?.close() } catch { /* 已關 */ }
  const exited = new Promise(r => chrome.once('exit', r))
  chrome.kill()
  await Promise.race([exited, sleep(3000)])
  // 暫存的 Chrome 設定檔（自己剛建的），清不掉就留給系統的暫存清理
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 }) } catch { /* 留著 */ }
}
