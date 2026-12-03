// 人物骨架：側面、細線、寬大的外套、小小的頭。每個職業的人都從這裡長出來，比例與線寬才會一致。
// 座標：原點在兩腳中間的地面，臉朝 +x，往上是負的 y。身高約 290（tokens.figure.height）。
// 回傳分好圖層的形狀，讓配方把「東西」插在對的前後順序裡：
//   behind → farArm → legs → body → head → before（東西）→ nearArm → front
import { rotate, tube, ellipse, lerp } from './draw.mjs'

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

// 兩段骨頭的反向運動：給起點、終點、兩段長度，bend>0 關節往 +x 彎，bend<0 往 -x 彎
export function ik(a, target, l1, l2, bend) {
  let dx = target[0] - a[0], dy = target[1] - a[1]
  let dist = Math.hypot(dx, dy)
  const max = (l1 + l2) * 0.995
  if (dist > max) { dx *= max / dist; dy *= max / dist; dist = max }
  const base = Math.atan2(dy, dx)
  const cos = clamp((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist), -1, 1)
  const off = Math.acos(cos)
  const c1 = [a[0] + l1 * Math.cos(base + off), a[1] + l1 * Math.sin(base + off)]
  const c2 = [a[0] + l1 * Math.cos(base - off), a[1] + l1 * Math.sin(base - off)]
  const joint = (bend > 0 ? c1[0] > c2[0] : c1[0] < c2[0]) ? c1 : c2
  return { joint, end: [a[0] + dx, a[1] + dy] }
}

// 頭：小、圓、只有一點點鼻子，不畫五官
const HEAD = [[2, -289], [11, -284], [14, -275], [14.5, -270], [17, -266, 1], [14, -263], [13, -258], [8, -254], [1, -253], [-7, -257], [-11, -266], [-10, -279], [-5, -287]]

const HAIR = {
  bun: () => [{ pts: [[12, -281], [5, -290], [-6, -288], [-12, -278], [-12, -266], [-8, -259, 1], [-3, -266], [1, -273], [7, -276], [12, -276, 1]], fill: 'ink' },
    { pts: ellipse(-10, -291, 6, 5.5, 8), fill: 'ink' }],
  ponytail: () => [{ pts: [[12, -281], [5, -290], [-6, -288], [-12, -278], [-12, -266], [-8, -259, 1], [-3, -266], [1, -273], [7, -276], [12, -276, 1]], fill: 'ink' },
    { pts: [[-10, -279, 1], [-19, -275], [-25, -262], [-23, -248, 1], [-19, -260], [-11, -270, 1]], fill: 'ink' }],
  short: () => [{ pts: [[12, -281], [5, -291], [-7, -289], [-13, -277], [-12, -264], [-8, -258, 1], [-5, -267], [1, -276], [12, -277, 1]], fill: 'ink' }],
  long: () => [{ pts: [[12, -281], [5, -291], [-8, -289], [-14, -276], [-16, -258], [-19, -238], [-11, -234, 1], [-8, -250], [-4, -266], [2, -276], [12, -277, 1]], fill: 'ink' }],
  bob: () => [{ pts: [[13, -279], [5, -292], [-8, -290], [-15, -277], [-16, -261], [-13, -252, 1], [-7, -258], [-3, -269], [4, -277], [13, -276, 1]], fill: 'ink' }],
  cap: c => [
    { pts: [[-11, -273], [-12, -263], [-8, -258, 1], [-6, -268, 1]], fill: 'ink' },
    { pts: [[-12, -273, 1], [-11, -284], [-3, -292], [8, -291], [13, -282], [14, -277, 1]], fill: c || 'ink' },
    { pts: [[12, -279, 1], [27, -278, 1], [26, -274, 1], [12, -274, 1]], fill: c || 'ink', solid: true, width: 2 },
  ],
  beanie: c => [
    { pts: [[-11, -270], [-12, -262], [-8, -258, 1], [-6, -266, 1]], fill: 'ink' },
    { pts: [[-13, -272, 1], [-13, -285], [-4, -295], [7, -294], [14, -285], [15, -275, 1]], fill: c || 'ink' },
  ],
}

/**
 * @param {object} o
 *   pose: 'walk' | 'stand' | 'bow'；stride：步幅 0–1.2；bow：鞠躬角度；lean：前傾角度
 *   coat: 'long'（長大衣）| 'jacket'（短外套＋寬褲）；pants：褲子顏色（色名，只有短外套看得到）
 *   hair：bun｜ponytail｜short｜long｜bob｜cap｜beanie；hat：帽子顏色；scarf：圍巾顏色
 *   near／far：近側／遠側的手要伸到哪（區域座標），不給就照走路擺手；far: 'hidden' 不畫
 */
export function figure(o = {}) {
  const pose = o.pose || 'walk'
  const st = o.stride ?? (pose === 'walk' ? 1 : 0.15)
  const tilt = pose === 'bow' ? (o.bow ?? 38) : (o.lean ?? (pose === 'walk' ? 2 : 0))
  const pivot = [-2, -138]
  const jacket = o.coat === 'jacket'
  // 上半身前傾／鞠躬：髖以上整段旋轉，髖附近漸變
  const T = p => {
    const w = clamp((-p[1] - 126) / 30, 0, 1)
    if (!w || !tilt) return p
    const q = rotate(p, tilt * w, pivot)
    return [q[0], q[1], p[2]]
  }
  const Ts = pts => pts.map(T)

  // ── 腿：長大衣底下是一條線；短外套底下是寬褲 ──
  const hip = [-2, -132]
  const thigh = 66, shin = 63
  const front = pose === 'walk' ? [24 * st + 4, -6] : [6 + 4 * st, -6]
  const back = pose === 'walk' ? [-24 * st - 4, -9 - 9 * st] : [-6 - 4 * st, -6]
  const legs = (ankle, toeUp, lift) => {
    const { joint: knee, end } = ik(hip, ankle, thigh, shin, 1)
    const leg = jacket
      ? { pts: tube([hip, knee, end], [26, 21, 18]), fill: o.pants || 'paper' }
      : { pts: [hip, knee, end], open: true, width: 2.4 }
    const a = Math.atan2(toeUp, 1) * 180 / Math.PI
    const shoe = { pts: [[-5, -3], [-3, -8], [5, -7], [13, -3], [14, 0, 1], [-5, 0, 1]].map(p => {
      const q = rotate(p, -a); return [q[0] + end[0], q[1] + end[1] + 6 - lift, p[2]]
    }), fill: 'ink', width: 2 }
    return [leg, shoe]
  }
  const L = { near: legs(front, 0, 0), far: legs(back, pose === 'walk' ? 0.45 * st : 0, 0) }

  // ── 外套：寬肩、圓背、長下擺 ──
  const hemY = jacket ? -128 : -98
  const hemF = jacket ? 28 + 3 * st : 37 + 7 * st, hemB = jacket ? -31 - 2 * st : -41 - 5 * st
  const coat = [
    [6, -248, 1], [14, -242], [19, -229], [21, -208], [(21 + hemF) / 2 + 2, (-208 + hemY) / 2], [hemF, hemY, 1],
    [(hemF + hemB) / 2, hemY + 4], [hemB, hemY - 1, 1], [(hemB - 25) / 2 - 2, (-205 + hemY) / 2], [-25, -206], [-24, -227], [-18, -241], [-9, -249, 1],
  ]
  const body = [{ pts: Ts(coat), fill: o.coatColor || 'paper' }]
  body.push({ pts: Ts([[7, -246], [2, -236], [1, -224]]), open: true, width: 1.8 })
  if (o.scarf) body.push(
    { pts: Ts([[-12, -254], [3, -252], [11, -249], [12, -240], [-2, -239], [-14, -243]]), fill: o.scarf },
    { pts: Ts([[-10, -244], [-22, -224], [-13, -220, 1], [-4, -240]]), fill: o.scarf })

  // ── 頭 ──
  const head = [
    { pts: Ts([[1, -254], [2, -245]]), open: true, width: 2 },
    { pts: Ts([[-7, -257], [-6, -247]]), open: true, width: 2 },
    { pts: Ts(HEAD), fill: 'paper' },
    ...(HAIR[o.hair || 'short'](o.hat)).map(h => ({ ...h, pts: Ts(h.pts) })),
  ]

  // ── 手臂：寬袖子，手很小 ──
  const shN = T([-6, -232]), shF = T([-2, -234])
  const swingN = pose === 'walk' ? [-20 * st - 8, -136] : [-6, -132]
  const swingF = pose === 'walk' ? [18 * st + 6, -140] : [4, -134]
  const arm = (sh, target) => {
    const { joint: el, end } = ik(sh, target, 58, 56, -1)
    const ang = Math.atan2(end[1] - el[1], end[0] - el[0]) * 180 / Math.PI
    return {
      shapes: [{ pts: tube([sh, el, lerp(el, end, 0.88)], [18, 14, 11]), fill: o.coatColor || 'paper' },
        { pts: ellipse(end[0], end[1], 5, 4, 7, ang), fill: 'paper', width: 2 }],
      hand: end, elbow: el,
    }
  }
  const aN = arm(shN, o.near || swingN)
  const aF = o.far === 'hidden' ? { shapes: [], hand: null } : arm(shF, o.far || swingF)

  const layers = { farArm: aF.shapes, legs: [...L.far, ...L.near], body, head, nearArm: aN.shapes }
  return {
    layers,
    at: { hip, shoulderNear: shN, shoulderFar: shF, handNear: aN.hand, handFar: aF.hand, elbowNear: aN.elbow, head: T([2, -271]), neck: T([-2, -250]), T },
    /** 把東西插進去：behind＝身體後面，before＝手臂後面（被手壓住），front＝最前面 */
    compose({ behind = [], before = [], front = [] } = {}) {
      return [...behind, ...layers.farArm, ...layers.legs, ...layers.body, ...layers.head, ...before, ...layers.nearArm, ...front]
    },
  }
}

/** 區域座標 → 畫布座標：放在 x、朝向 facing（1 向右、-1 向左）、縮放 scale */
export function stage(shapes, { x = 200, ground, facing = 1, scale = 1 }) {
  return shapes.map(s => ({ ...s, pts: s.pts.map(p => [x + facing * scale * p[0], ground + scale * p[1], p[2]]) }))
}
