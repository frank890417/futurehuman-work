import { useEffect, useRef } from 'react'

// 首頁上方的背景：很多細線往同一個方向流，偶爾有一條分岔出新的方向。職業在演化的一個影子，不承載資訊。
export function Field() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    type W = { x: number; y: number; a: number; life: number; hot: boolean }
    let w = 0, h = 0, walkers: W[] = [], raf = 0, frames = 0
    const rand = (a: number, b: number) => a + Math.random() * (b - a)
    const spawn = (): W => ({ x: rand(-w * 0.1, w), y: rand(0, h), a: rand(-0.35, -0.15), life: rand(120, 420), hot: Math.random() < 0.06 })
    const reset = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth; h = canvas.clientHeight
      canvas.width = w * dpr; canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = '#f4f1ea'; ctx.fillRect(0, 0, w, h)
      walkers = Array.from({ length: Math.round(w / 9) }, spawn)
    }
    const step = () => {
      for (const p of walkers) {
        const nx = p.x + Math.cos(p.a) * 1.4, ny = p.y + Math.sin(p.a) * 1.4
        ctx.strokeStyle = p.hot ? 'rgba(194,65,12,0.35)' : 'rgba(29,27,24,0.07)'
        ctx.lineWidth = p.hot ? 1.1 : 0.8
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny); ctx.stroke()
        p.x = nx; p.y = ny; p.a += rand(-0.03, 0.03)
        if (Math.random() < 0.002) p.a += rand(-0.9, 0.9)
        if (--p.life < 0 || p.x > w + 20 || p.y < -20 || p.y > h + 20) Object.assign(p, spawn())
      }
    }
    reset()
    window.addEventListener('resize', reset)
    if (reduce) { for (let i = 0; i < 300; i++) step() }
    else {
      const loop = () => {
        step()
        if (++frames % 6 === 0) { ctx.fillStyle = 'rgba(244,241,234,0.04)'; ctx.fillRect(0, 0, w, h) }
        raf = requestAnimationFrame(loop)
      }
      loop()
    }
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', reset) }
  }, [])
  return <canvas ref={ref} className="field" aria-hidden="true" />
}
