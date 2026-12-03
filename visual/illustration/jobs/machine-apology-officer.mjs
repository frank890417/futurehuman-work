// 機器道歉員：提著禮盒，到對方面前鞠躬（day：搭車去找一位理賠被系統誤刪的阿嬤，在她家客廳聽她講兩個小時）
export default function ({ figure, ellipse, rect }) {
  const f = figure({ pose: 'bow', bow: 32, hair: 'short', near: [30, -140], far: [40, -146] })
  const cx = 62, cy = -150, w = 74, h = 52
  const box = [
    { pts: rect(cx, cy, w, h), fill: 'red' },
    { pts: rect(cx, cy - h / 2 + 5, w + 8, 12), fill: 'red', width: 2.2 },
    { pts: rect(cx, cy + 3, 9, h - 6), fill: 'yellow', solid: true, width: 1.8 },
    { pts: ellipse(cx - 11, cy - h / 2 - 7, 12, 6.5, 8, 12), fill: 'yellow', solid: true, width: 2 },
    { pts: ellipse(cx + 11, cy - h / 2 - 7, 12, 6.5, 8, -12), fill: 'yellow', solid: true, width: 2 },
  ]
  return { facing: 1, x: 152, shapes: f.compose({ before: box }) }
}
