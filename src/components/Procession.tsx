import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { JOBS, localePath, type Job, type LocaleCode } from '../content'

// 首頁頁首的隊伍：41 張職業插圖裡「正在走路」的 27 個人，分成近、遠兩排，一起往右（往未來）走。
// 站著、鞠躬的 14 張不放進來：隊伍在移動，站著的人跟著滑動會像在輸送帶上。
// 每個人是一個連到職業頁的連結；整支隊伍只佔一個 Tab 停靠點，進來之後用方向鍵一個一個看（roving tabindex）。
// 圖只用 400 寬，淺深兩張都 lazy，CSS 依主題只顯示一張（同 Illustration.tsx 的做法）；隊伍裁在畫面內，走進來才下載。
// 動態只在瀏覽器跑；prefers-reduced-motion 時整支隊伍靜止。滑過或聚焦就停下，右下角可以暫停。

// [代號, 畫的左緣, 右緣（400 寬原圖裡的 x）, 放大倍率]
// 每張圖是「人＋東西」整體置中縮放（visual/illustration/process.py），頭上頂著東西的人會被畫得比較小，這裡補回來一點（不完全拉齊，隊伍裡本來就有高有矮）。
// 腳底幾乎都在 y≈370（92.5%），用它當地面。
type Walker = readonly [slug: string, left: number, right: number, scale: number]
const NEAR: Walker[] = [
  ['animal-seat-delegate', 58, 342, 1.06],
  ['idea-miner', 74, 326, 1.08],
  ['community-energy-steward', 88, 310, 1],
  ['algorithm-ombudsperson', 65, 333, 1],
  ['human-touch-editor', 67, 332, 1],
  ['care-robot-coordinator', 75, 324, 1],
  ['flaw-keeper', 87, 312, 1],
  ['live-presence-designer', 55, 344, 1],
  ['neighbourhood-weaver', 28, 371, 1],
  ['generative-world-director', 94, 305, 1],
  ['career-transition-navigator', 71, 328, 1.14],
  ['tech-bd', 57, 341, 1],
  ['certified-handmade-maker', 105, 294, 1.25],
  ['ritual-designer', 48, 350, 1],
]
const FAR: Walker[] = [
  ['robot-class-leader', 28, 369, 1],
  ['likeness-licensing-agent', 82, 317, 1],
  ['growth-blueprint-teacher', 89, 309, 1],
  ['hands-on-lab-host', 97, 301, 1],
  ['attention-coach', 91, 308, 1],
  ['adaptive-soundscape-composer', 64, 336, 1.17],
  ['field-ai-auditor', 65, 334, 1.05],
  ['urban-sensor-gardener', 47, 352, 1],
  ['circular-materials-detective', 84, 313, 1],
  ['robot-fleet-mechanic', 99, 300, 1],
  ['work-redesigner', 101, 297, 1.06],
  ['tacit-knowledge-recorder', 108, 290, 1],
  ['meaningful-work-designer', 96, 304, 1.14],
]

// 每個人的位置（以那一排的圖框寬為單位）：前一個人的右緣接下一個人的左緣，再加一段間距。span＝繞一圈的總長。
function layout(row: Walker[], gap: number, start: number) {
  const half = (w: Walker) => [((200 - w[1]) / 400) * w[3], ((w[2] - 200) / 400) * w[3]]
  const xs: number[] = []
  let x = start
  row.forEach((w, i) => {
    if (i > 0) x += half(row[i - 1])[1] + half(w)[0] + gap
    xs.push(x)
  })
  const span = x - start + half(row[row.length - 1])[1] + half(row[0])[0] + gap
  return { xs, span }
}

// 近排在前（鍵盤先走到近排），遠排用 z-index 墊在後面
const ROWS = [
  { key: 'near', walkers: NEAR, ...layout(NEAR, 0.16, -0.25), speed: 0.11 },
  { key: 'far', walkers: FAR, ...layout(FAR, 0.45, 0.2), speed: 0.085 },
] as const

const bySlug = new Map(JOBS.map(j => [j.slug, j]))
const mod = (a: number, n: number) => ((a % n) + n) % n

export function Procession({ l }: { l: LocaleCode }) {
  const ref = useRef<HTMLDivElement>(null)
  const pausedRef = useRef(false)
  const [paused, setPaused] = useState(false)
  const rows = ROWS.map(r => ({ ...r, jobs: r.walkers.map(w => bySlug.get(w[0])).filter((j): j is Job => !!j?.illustration) }))
  const count = rows.reduce((n, r) => n + r.jobs.length, 0)
  const t = l === 'en'
    ? { group: `A procession of ${count} future jobs walking toward the future. Use the arrow keys to move along it.`, pause: 'Pause the procession', resume: 'Let them walk', stop: 'Pause', go: 'Walk' }
    : { group: `往未來走的隊伍：${count} 個未來職業。進來之後用方向鍵一個一個看。`, pause: '讓隊伍停下來', resume: '讓隊伍繼續走', stop: '停一下', go: '繼續走' }

  useEffect(() => {
    const root = ref.current
    const band = root?.querySelector<HTMLElement>('.pr-band')
    if (!root || !band) return
    const live = [...root.querySelectorAll<HTMLElement>('.pr-row')].map(el => ({
      slots: [...el.querySelectorAll<HTMLElement>('.pr-slot')],
      speed: Number(el.dataset.speed), span: Number(el.dataset.span), offset: 0, goal: null as number | null, box: 0, L: 0,
    }))
    const links = [...root.querySelectorAll<HTMLAnchorElement>('.pr-link')]

    // 走進畫面的人淡入（圖是 lazy，進到隊伍的可見範圍才下載）
    for (const img of root.querySelectorAll<HTMLImageElement>('.pr-fig img')) {
      if (img.complete && img.naturalWidth) img.classList.add('on')
      else img.addEventListener('load', () => img.classList.add('on'), { once: true })
    }
    root.dataset.live = ''

    let W = 0
    const measure = () => {
      W = band.clientWidth
      for (const r of live) { r.box = r.slots[0]?.offsetWidth || 1; r.L = Math.max(r.span * r.box, W + 2 * r.box) }
    }
    const place = () => {
      for (const r of live) for (const s of r.slots) {
        const b = Number(s.dataset.x) * r.box
        s.style.transform = `translate3d(${(mod(b + r.offset + r.box, r.L) - r.box - b).toFixed(1)}px,0,0)`
      }
    }
    measure()

    // 停下來的理由：按了暫停、滑鼠在隊伍上、鍵盤在隊伍裡
    let hover = false, focus = false, factor = 1
    const still = () => pausedRef.current || hover || focus
    const sync = () => { band.toggleAttribute('data-still', still()) }

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, last = 0, visible = true
    const frame = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      factor += ((still() ? 0 : 1) - factor) * Math.min(1, dt * 3)
      for (const r of live) {
        if (r.goal !== null) { r.offset += (r.goal - r.offset) * Math.min(1, dt * 5); if (Math.abs(r.goal - r.offset) < 0.5) r.goal = null }
        else r.offset += r.speed * r.box * factor * dt
      }
      place()
      raf = requestAnimationFrame(frame)
    }
    const start = () => { if (!reduce && visible && !raf) { last = 0; raf = requestAnimationFrame(frame) } }
    const stop = () => { cancelAnimationFrame(raf); raf = 0 }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop() })
    io.observe(root)

    // 鍵盤聚焦到隊伍外的人：把那一排移過來，讓他走到畫面中間
    const bringIntoView = (a: HTMLAnchorElement) => {
      const s = a.closest<HTMLElement>('.pr-slot'), r = live.find(r => s && r.slots.includes(s))
      if (!s || !r) return
      const b = Number(s.dataset.x) * r.box, X = mod(b + r.offset + r.box, r.L) - r.box
      if (X > r.box * 0.2 && X < W - r.box * 1.2) return
      const want = (W - r.box) / 2
      r.goal = r.offset + mod(want - X + r.L / 2, r.L) - r.L / 2
      if (reduce) { r.offset = r.goal; r.goal = null; place() }
    }
    const onFocusIn = (e: FocusEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('.pr-link')
      if (!a) return
      focus = true; sync()
      for (const x of links) x.tabIndex = x === a ? 0 : -1
      bringIntoView(a)
    }
    const onFocusOut = (e: FocusEvent) => { if (!band.contains(e.relatedTarget as Node)) { focus = false; sync() } }
    const onKey = (e: KeyboardEvent) => {
      const i = links.indexOf(document.activeElement as HTMLAnchorElement)
      if (i < 0) return
      const next = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: links.length - 1 }[e.key]
      if (next === undefined) return
      e.preventDefault()
      links[mod(next, links.length)].focus()
    }
    const onEnter = (e: PointerEvent) => { if (e.pointerType === 'mouse') { hover = true; sync() } }
    const onLeave = () => { hover = false; sync() }
    const onResize = () => { measure(); place() }
    const onPause = () => sync()
    band.addEventListener('focusin', onFocusIn)
    band.addEventListener('focusout', onFocusOut)
    band.addEventListener('keydown', onKey)
    band.addEventListener('pointerenter', onEnter)
    band.addEventListener('pointerleave', onLeave)
    root.addEventListener('pr-pause', onPause)
    window.addEventListener('resize', onResize)
    place()
    start()
    return () => {
      stop(); io.disconnect()
      band.removeEventListener('focusin', onFocusIn)
      band.removeEventListener('focusout', onFocusOut)
      band.removeEventListener('keydown', onKey)
      band.removeEventListener('pointerenter', onEnter)
      band.removeEventListener('pointerleave', onLeave)
      root.removeEventListener('pr-pause', onPause)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  const toggle = () => {
    pausedRef.current = !pausedRef.current
    setPaused(pausedRef.current)
    ref.current?.dispatchEvent(new Event('pr-pause'))
  }

  let n = 0
  return (
    <div className="procession" ref={ref}>
      <div className="pr-band" role="group" aria-label={t.group}>
        {rows.map(r => (
          <ul key={r.key} className={`pr-row pr-${r.key}`} data-speed={r.speed} data-span={r.span.toFixed(3)}>
            {r.jobs.map((job, i) => {
              const il = job.illustration!, w = r.walkers[i], k = n++
              const style = { '--x': r.xs[i].toFixed(3), '--s': w[3], '--d': `${(-k * 0.37).toFixed(2)}s` } as CSSProperties
              return (
                <li key={job.slug} className="pr-slot" data-x={r.xs[i].toFixed(3)} style={style}>
                  <a className="pr-link" href={localePath(l, `/jobs/${job.slug}/`)} tabIndex={k === 0 ? 0 : -1}>
                    <span className="pr-fig il">
                      <img className="il-light" src={il.lightSm} alt="" width={400} height={400} loading="lazy" decoding="async" />
                      <img className="il-dark" src={il.darkSm} alt="" width={400} height={400} loading="lazy" decoding="async" />
                    </span>
                    <span className="pr-name">{job.i18n[l].name}</span>
                  </a>
                </li>
              )
            })}
          </ul>
        ))}
      </div>
      <button type="button" className="pr-pause" aria-pressed={paused} aria-label={paused ? t.resume : t.pause} onClick={toggle}>
        <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span>{paused ? t.go : t.stop}
      </button>
    </div>
  )
}
