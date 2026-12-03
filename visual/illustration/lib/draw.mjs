// 手繪感的基本功：可重現的亂數、會抖的線、蠟筆塗鴉的填色、輸出成精簡的 SVG 路徑。
// 不用濾鏡、不用圖樣、不用裁切：所有質感都直接烤進路徑的幾何裡，網頁上畫起來跟一般線條一樣便宜。
import fs from 'node:fs'

const TOKENS = JSON.parse(fs.readFileSync(new URL('../tokens.json', import.meta.url), 'utf8'))
export { TOKENS }

// ── 亂數：同一個職業代號永遠畫出同一張 ─────────────────────────
export function rng(seed) {
  let h = 2166136261 >>> 0
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  let a = h >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  next.range = (lo, hi) => lo + (hi - lo) * next()
  return next
}

// ── 幾何小工具 ───────────────────────────────────────────────
export const P = (x, y) => [x, y]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]]
const add = (a, b) => [a[0] + b[0], a[1] + b[1]]
const mul = (a, k) => [a[0] * k, a[1] * k]
const len = a => Math.hypot(a[0], a[1])
const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l] }
export const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

export function rotate(p, deg, c = [0, 0]) {
  const r = deg * Math.PI / 180, s = Math.sin(r), k = Math.cos(r)
  const dx = p[0] - c[0], dy = p[1] - c[1]
  return [c[0] + dx * k - dy * s, c[1] + dx * s + dy * k, p[2]]
}

/** 把一組點（區域座標）放到 at、轉 rot 度、縮放 scale。第三個元素（尖角記號）保留。 */
export function place(pts, { at = [0, 0], rot = 0, scale = 1, flip = false } = {}) {
  return pts.map(p => {
    const q = rotate([(flip ? -p[0] : p[0]) * scale, p[1] * scale], rot)
    return [q[0] + at[0], q[1] + at[1], p[2]]
  })
}

/** 橢圓（或圓）上的點，n 個，從 start 度開始。 */
export function ellipse(cx, cy, rx, ry = rx, n = 10, start = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = (start + i * 360 / n) * Math.PI / 180
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]
  })
}

/** 四角都是尖角的矩形（中心 cx, cy）。 */
export function rect(cx, cy, w, h) {
  return [[cx - w / 2, cy - h / 2, 1], [cx + w / 2, cy - h / 2, 1], [cx + w / 2, cy + h / 2, 1], [cx - w / 2, cy + h / 2, 1]]
}

/** 沿著 a→b→c… 的骨架，做出一條兩側有寬度的管子（袖子、褲管、握把）。w 是每個節點的寬度。 */
export function tube(spine, w) {
  const L = [], R = []
  spine.forEach((p, i) => {
    const prev = spine[Math.max(0, i - 1)], next = spine[Math.min(spine.length - 1, i + 1)]
    const t = norm(sub(next, prev)), n = [-t[1], t[0]]
    const half = (Array.isArray(w) ? w[i] : w) / 2
    L.push(add(p, mul(n, half))); R.push(sub(p, mul(n, half)))
  })
  const a = L.map((p, i) => [...p, i === 0 || i === L.length - 1 ? 1 : 0])
  const b = R.reverse().map((p, i) => [...p, i === 0 || i === R.length - 1 ? 1 : 0])
  return [...a, ...b]
}

// ── 曲線：穿過控制點的平滑線（第三個元素為 1 ＝ 尖角）──────────────
function sampleCurve(pts, closed, step) {
  const n = pts.length
  if (n < 2) return pts.map(p => [p[0], p[1]])
  const tan = pts.map((p, i) => {
    if (p[2]) return [0, 0]
    const a = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)]
    const b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)]
    return mul(sub(b, a), 0.5)
  })
  const out = []
  const segs = closed ? n : n - 1
  for (let i = 0; i < segs; i++) {
    const p0 = pts[i], p1 = pts[(i + 1) % n], m0 = tan[i], m1 = tan[(i + 1) % n]
    const k = Math.max(2, Math.ceil(len(sub(p1, p0)) / (step * 0.5)))
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t
      const h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2
      out.push([
        h00 * p0[0] + h10 * m0[0] + h01 * p1[0] + h11 * m1[0],
        h00 * p0[1] + h10 * m0[1] + h01 * p1[1] + h11 * m1[1],
      ])
    }
  }
  if (!closed) out.push([pts[n - 1][0], pts[n - 1][1]])
  return resample(out, step, closed)
}

function resample(line, step, closed) {
  const pts = closed ? [...line, line[0]] : line
  const out = [pts[0]]
  let carry = 0
  for (let i = 1; i < pts.length; i++) {
    let a = pts[i - 1]
    const b = pts[i]
    let d = len(sub(b, a))
    while (carry + d >= step) {
      const t = (step - carry) / d
      a = lerp(a, b, t)
      out.push(a)
      d = len(sub(b, a))
      carry = 0
    }
    carry += d
  }
  const last = pts[pts.length - 1]
  if (!closed && len(sub(last, out[out.length - 1])) > step * 0.3) out.push(last)
  if (closed && len(sub(out[0], out[out.length - 1])) < step * 0.5) out.pop()
  return out
}

/** 手的抖動：沿著線的法線方向，兩個低頻正弦疊在一起。 */
function wobble(line, amp, r, closed) {
  if (!amp) return line
  const f1 = r.range(34, 52), f2 = r.range(11, 17), p1 = r.range(0, 6.3), p2 = r.range(0, 6.3)
  let s = 0
  return line.map((p, i) => {
    if (i) s += len(sub(p, line[i - 1]))
    const a = line[closed ? (i - 1 + line.length) % line.length : Math.max(0, i - 1)]
    const b = line[closed ? (i + 1) % line.length : Math.min(line.length - 1, i + 1)]
    const t = norm(sub(b, a)), n = [-t[1], t[0]]
    // 開放的線，兩端收細一點，像下筆和收筆
    const edge = closed ? 1 : Math.min(1, i / 2, (line.length - 1 - i) / 2)
    const o = amp * edge * (0.65 * Math.sin(s / f1 * 6.283 + p1) + 0.35 * Math.sin(s / f2 * 6.283 + p2))
    return add(p, mul(n, o))
  })
}

/** 線頭多畫出去一點（手畫的線很少剛好接在一起）。 */
function overshoot(line, a, b) {
  if (line.length < 2) return line
  const s = norm(sub(line[0], line[1])), e = norm(sub(line[line.length - 1], line[line.length - 2]))
  return [add(line[0], mul(s, a)), ...line, add(line[line.length - 1], mul(e, b))]
}

// ── 輸出：第一點絕對座標，之後用相對座標、最多一位小數 ─────────────
export const fmt = n => {
  const v = Math.round(n * 10) / 10
  return (Object.is(v, -0) ? 0 : v).toString()
}
function d(line, closed) {
  let out = `M${fmt(line[0][0])} ${fmt(line[0][1])}`
  let px = Math.round(line[0][0] * 10) / 10, py = Math.round(line[0][1] * 10) / 10
  const rel = []
  for (let i = 1; i < line.length; i++) {
    const x = Math.round(line[i][0] * 10) / 10, y = Math.round(line[i][1] * 10) / 10
    const dx = x - px, dy = y - py
    if (Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05) continue
    rel.push(fmt(dx), fmt(dy)); px = x; py = y
  }
  if (rel.length) out += 'l' + rel.join(' ').replace(/ -/g, '-')
  return out + (closed ? 'z' : '')
}

// ── 蠟筆塗鴉：在形狀裡來回塗的鋸齒線 ────────────────────────────
function scribble(poly, r, { angle, spacing }) {
  const rot = poly.map(p => rotate(p, -angle))
  const ys = rot.map(p => p[1])
  const lo = Math.min(...ys), hi = Math.max(...ys)
  const runs = []
  let cur = null, dir = 1, prevCount = 0
  for (let y = lo + spacing * r.range(0.3, 0.7); y < hi; y += spacing * r.range(0.82, 1.15)) {
    const xs = []
    for (let i = 0; i < rot.length; i++) {
      const a = rot[i], b = rot[(i + 1) % rot.length]
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]))
    }
    xs.sort((a, b) => a - b)
    const pairs = []
    for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1] - xs[i] > 2) pairs.push([xs[i], xs[i + 1]])
    if (pairs.length !== 1 || prevCount !== 1) { if (cur) runs.push(cur); cur = null }
    prevCount = pairs.length
    for (const [a0, b0] of pairs) {
      // 大多停在邊界內一點點，偶爾塗出去一點（蠟筆的樣子）
      const a = a0 + r.range(-1.2, 2.2), b = b0 - r.range(-1.2, 2.2)
      const seg = dir > 0 ? [[a, y], [b, y]] : [[b, y], [a, y]]
      if (pairs.length === 1) { cur = cur || []; cur.push(...seg); dir = -dir }
      else runs.push(seg)
    }
  }
  if (cur) runs.push(cur)
  return runs.map(run => run.map(p => rotate(p, angle)))
}

function misregister(line, r, offset, spread) {
  const dx = r.range(-offset, offset), dy = r.range(-offset, offset * 0.4)
  const cx = line.reduce((a, p) => a + p[0], 0) / line.length, cy = line.reduce((a, p) => a + p[1], 0) / line.length
  return line.map(p => [cx + (p[0] - cx) * spread + dx, cy + (p[1] - cy) * spread + dy])
}

// ── 形狀 → SVG 元素 ──────────────────────────────────────────
// 形狀：{ pts, closed, fill, line, scribble, width, wobble, seed }
//   fill：'paper'（紙色，用來遮住後面的線）、'ink'（墨色實心）、色名（蠟筆塗）、或不填
//   line：要不要描邊（預設要）；width：線寬（預設 TOKENS.stroke.ink）
const colorVar = name => `var(--il-${name},${TOKENS.palette.light[name]})`

export function render(shape, r) {
  const st = TOKENS.stroke, cr = TOKENS.crayon
  const closed = shape.closed !== false && !shape.open
  const amp = shape.wobble ?? st.wobble
  let line = sampleCurve(shape.pts, closed, shape.step ?? st.step)
  line = wobble(line, amp, r, closed)
  const out = []
  const f = shape.fill
  const w = shape.width ?? st.ink
  const sw = w !== st.ink ? ` stroke-width="${w}"` : ''
  const noLine = shape.line === false
  // 紙色與墨色：填色和描邊是同一條路徑（描邊從外層 <g> 繼承），檔案最小
  if (f && closed && (f === 'paper' || (f === 'ink' && !shape.crayon))) {
    const fill = f === 'paper' ? `style="fill:var(--il-paper,${TOKENS.palette.paper.light})"` : 'style="fill:var(--il-solid,currentColor)"'
    return `<path ${fill}${noLine ? ' stroke="none"' : sw} d="${d(line, true)}"/>`
  }
  if (f && closed) {
    const crayon = (c, base) => {
      const runs = scribble(base, r, { angle: shape.angle ?? cr.angle, spacing: shape.spacing ?? cr.spacing })
      if (runs.length) out.push(`<path ${c} stroke-width="${shape.crayonWidth ?? cr.width}" d="${runs.map(run => d(run, false)).join('')}"/>`)
    }
    if (f === 'ink') {
      // 大面積的黑（鎬頭、黑包）：半透明的底＋同色塗鴉，像蠟筆塗黑
      out.push(`<path style="fill:var(--il-solid,currentColor)" stroke="none" opacity="${shape.opacity ?? 0.7}" d="${d(line, true)}"/>`)
      crayon('style="stroke:var(--il-solid,currentColor)"', line)
    } else {
      if (!TOKENS.palette.light[f]) throw new Error(`色名「${f}」不在 tokens.json 的 palette`)
      // 上色像是線稿畫完才補的蠟筆：整塊稍微錯位、稍微塗出去
      const cl = misregister(line, r, shape.offset ?? cr.offset, shape.spread ?? cr.spread)
      if (shape.solid) out.push(`<path style="fill:${colorVar(f)}" stroke="none" d="${d(cl, true)}"/>`)
      else {
        if (shape.under !== false) out.push(`<path style="fill:${colorVar(f)}" stroke="none" opacity="${shape.opacity ?? cr.baseOpacity}" d="${d(cl, true)}"/>`)
        crayon(`style="stroke:${colorVar(f)}"`, cl)
      }
    }
  }
  if (!noLine) {
    let ln = line
    if (!closed) ln = overshoot(ln, r.range(0, shape.over ?? 2.5), r.range(0, shape.over ?? 2.5))
    const color = shape.stroke ? ` style="stroke:${colorVar(shape.stroke)}"` : ''
    out.push(`<path${color}${sw} d="${d(ln, closed)}"/>`)
  }
  return out.join('')
}

/** 一整張插圖：形狀清單 → 完整的 SVG 檔。 */
export function svgDocument({ title, shapes, seed }) {
  const r = rng(seed)
  const { width, height } = TOKENS.canvas
  const body = shapes.map(s => render(s, r)).join('\n')
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" color="${TOKENS.palette.ink.light}">
<title>${esc(title)}</title>
<g id="${TOKENS.rules.rootId}" fill="none" stroke="currentColor" stroke-width="${TOKENS.stroke.ink}" stroke-linecap="round" stroke-linejoin="round">
${body}
</g>
</svg>
`
}
