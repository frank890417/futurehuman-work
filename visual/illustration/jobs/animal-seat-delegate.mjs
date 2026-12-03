// 動物席代表：抱著一隻母雞走回會議室（day：在自動化蛋雞場住滿一週，回到董事會替牠們投票）
export default function ({ figure, ellipse, place }) {
  const at = { at: [26, -206], scale: 1.7 }
  const hen = [
    { pts: place([[24, -6], [21, 7], [8, 16], [-10, 16], [-24, 7], [-36, -10, 1], [-31, -24, 1], [-21, -12], [-7, -12], [6, -16], [9, -28], [15, -33], [22, -31], [24, -28], [31, -25, 1], [23, -22, 1], [21, -15]], at), fill: 'yellow' },
    { pts: place([[11, -32, 1], [11, -38], [14, -41], [16, -37], [19, -41], [22, -37], [22, -32, 1]], at), fill: 'red', width: 2 },
    { pts: place(ellipse(22, -19, 2.6, 3.6, 6), at), fill: 'red', width: 1.8 },
    { pts: place(ellipse(17, -27, 1.5, 1.5, 5), at), fill: 'ink', line: false },
    { pts: place([[-15, -3], [-3, -6], [8, -1], [3, 6], [-9, 6]], at), open: true, width: 1.8 },
    { pts: place([[2, 15], [4, 26], [9, 28]], at), open: true, width: 1.8 },
    { pts: place([[-6, 15], [-7, 25], [-2, 28]], at), open: true, width: 1.8 },
  ]
  const f = figure({ pose: 'walk', stride: 0.75, hair: 'bob', near: [50, -184], far: [56, -190] })
  return { facing: 1, x: 182, shapes: f.compose({ before: hen }) }
}
