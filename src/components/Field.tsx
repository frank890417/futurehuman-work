import { useEffect, useRef } from 'react'

// 每條線記住最近幾步，glitch 時畫的就是這一段
const TRAIL = 130

// 首頁上方的背景：很多細線往同一個方向流，偶爾有一條分岔出新的方向。職業在演化的一個影子，不承載資訊。
// 上面疊一層透明畫布：線條會隨機 glitch，突然閃成紅色的發光線。
export function Field() {
  const ref = useRef<HTMLCanvasElement>(null)
  const glitchRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current, glitchCanvas = glitchRef.current
    if (!canvas || !glitchCanvas) return
    const ctx = canvas.getContext('2d')!
    const gtx = glitchCanvas.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    type W = { x: number; y: number; a: number; life: number; hot: boolean; trail: Float32Array; head: number; len: number }
    type Flash = { p: W; until: number; shift: number; cut: number }
    let w = 0, h = 0, dpr = 1, walkers: W[] = [], raf = 0, frames = 0
    let flashes: Flash[] = [], nextBurst = 0, glitchDrawn = false
    // 顏色跟著深淺色主題走（CSS 變數 --field-*，值是「r,g,b」）
    let bg = '', ink = '', hot = '', glitch = '', glitchCore = ''
    const readColors = () => {
      const cs = getComputedStyle(document.documentElement)
      bg = cs.getPropertyValue('--field-bg').trim(); ink = cs.getPropertyValue('--field-ink').trim(); hot = cs.getPropertyValue('--field-hot').trim()
      glitch = cs.getPropertyValue('--field-glitch').trim(); glitchCore = cs.getPropertyValue('--field-glitch-core').trim()
    }
    const rand = (a: number, b: number) => a + Math.random() * (b - a)
    const fresh = () => ({ x: rand(-w * 0.1, w), y: rand(0, h), a: rand(-0.35, -0.15), life: rand(120, 420), hot: Math.random() < 0.06, head: 0, len: 0 })
    const reset = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth; h = canvas.clientHeight
      canvas.width = glitchCanvas.width = w * dpr; canvas.height = glitchCanvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); gtx.setTransform(dpr, 0, 0, dpr, 0, 0)
      readColors()
      ctx.fillStyle = `rgb(${bg})`; ctx.fillRect(0, 0, w, h)
      walkers = Array.from({ length: Math.round(w / 9) }, () => ({ ...fresh(), trail: new Float32Array(TRAIL * 2) }))
      flashes = []; glitchDrawn = false
    }
    const step = () => {
      for (const p of walkers) {
        const nx = p.x + Math.cos(p.a) * 1.4, ny = p.y + Math.sin(p.a) * 1.4
        ctx.strokeStyle = p.hot ? `rgba(${hot},0.4)` : `rgba(${ink},0.08)`
        ctx.lineWidth = p.hot ? 1.1 : 0.8
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny); ctx.stroke()
        p.x = nx; p.y = ny; p.a += rand(-0.03, 0.03)
        p.trail[p.head * 2] = nx; p.trail[p.head * 2 + 1] = ny
        p.head = (p.head + 1) % TRAIL; p.len = Math.min(p.len + 1, TRAIL)
        if (Math.random() < 0.002) p.a += rand(-0.9, 0.9)
        if (--p.life < 0 || p.x > w + 20 || p.y < -20 || p.y > h + 20) Object.assign(p, fresh())
      }
    }
    // 一次 glitch：挑畫面某一帶的幾條線一起閃
    const burst = (now: number) => {
      const cy = rand(0, h), band = rand(h * 0.12, h * 0.5)
      const pool = walkers.filter(p => p.len > 30 && Math.abs(p.y - cy) < band)
      const n = Math.min(pool.length, Math.max(2, Math.round(walkers.length * rand(0.02, 0.09))))
      for (let i = 0; i < n; i++) {
        const p = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]
        flashes.push({ p, until: now + rand(70, 320), shift: 0, cut: Math.random() })
      }
    }
    const trace = ({ p, shift, cut }: Flash) => {
      const start = (p.head - p.len + TRAIL) % TRAIL, cutAt = Math.floor(p.len * cut)
      gtx.beginPath()
      for (let i = 0; i < p.len; i++) {
        const k = (start + i) % TRAIL, x = p.trail[k * 2] + (i >= cutAt ? shift : 0), y = p.trail[k * 2 + 1]
        if (i === 0 || i === cutAt) gtx.moveTo(x, y)
        else gtx.lineTo(x, y)
      }
    }
    const drawGlitch = (now: number) => {
      if (now >= nextBurst) {
        burst(now)
        // 有時連閃兩下，有時安靜一陣子
        nextBurst = now + (Math.random() < 0.35 ? rand(60, 180) : rand(500, 2200))
      }
      flashes = flashes.filter(f => f.until > now)
      if (glitchDrawn) { gtx.clearRect(0, 0, w, h); glitchDrawn = false }
      for (const f of flashes) {
        if (Math.random() < 0.25) continue // 訊號斷一下
        if (Math.random() < 0.3) { f.shift = rand(-16, 16); f.cut = Math.random() } // 線段錯位
        trace(f)
        gtx.shadowColor = `rgba(${glitch},0.95)`; gtx.shadowBlur = 14 * dpr
        gtx.strokeStyle = `rgba(${glitch},0.9)`; gtx.lineWidth = 1.6; gtx.stroke()
        gtx.shadowBlur = 5 * dpr
        gtx.strokeStyle = `rgba(${glitchCore},0.95)`; gtx.lineWidth = 0.8; gtx.stroke()
        glitchDrawn = true
      }
    }
    reset()
    window.addEventListener('resize', reset)
    window.addEventListener('themechange', reset)
    if (reduce) {
      for (let i = 0; i < 300; i++) step()
      window.addEventListener('themechange', () => { for (let i = 0; i < 300; i++) step() })
    }
    else {
      nextBurst = performance.now() + 700
      const loop = (now: number) => {
        step()
        if (++frames % 6 === 0) { ctx.fillStyle = `rgba(${bg},0.04)`; ctx.fillRect(0, 0, w, h) }
        drawGlitch(now)
        raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(loop)
    }
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', reset); window.removeEventListener('themechange', reset) }
  }, [])
  return (
    <>
      <canvas ref={ref} className="field" aria-hidden="true" />
      <canvas ref={glitchRef} className="field" aria-hidden="true" />
    </>
  )
}
