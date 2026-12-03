// 點子挖礦師：肩上扛著十字鎬，手提一桶會發亮的石頭（summary：快速提出想法、發現新題材的人；沒有 day，「礦」取自職稱）
export default function ({ figure, ellipse, tube, place }) {
  const f = figure({ pose: 'walk', stride: 0.9, coat: 'jacket', pants: 'blue', hair: 'beanie', near: [18, -212], far: [40, -150] })
  // 十字鎬：握把從胸前斜靠在肩上往後上方，鎬頭在背後
  const top = [-62, -306], bottom = [30, -198]
  const pick = [
    { pts: place([[-40, 8, 1], [-17, -2], [0, -6], [17, -2], [40, 8, 1], [17, 4], [0, 3], [-17, 4]], { at: top, rot: -50 }), fill: 'ink' },
    { pts: tube([bottom, top], 7), fill: 'paper', width: 2 },
  ]
  // 桶子與發亮的石頭
  const px = 46, rim = -128
  const pail = [
    { pts: ellipse(px - 13, rim - 5, 13, 10, 7), fill: 'yellow' },
    { pts: ellipse(px + 11, rim - 7, 12, 10, 7, 20), fill: 'yellow' },
    { pts: ellipse(px - 1, rim - 17, 11, 9, 7, 40), fill: 'yellow' },
    { pts: [[px - 28, rim, 1], [px + 28, rim, 1], [px + 21, rim + 44, 1], [px - 21, rim + 44, 1]], fill: 'paper' },
    { pts: [[px - 28, rim], [px - 9, rim - 30], [px + 9, rim - 30], [px + 28, rim]], open: true, width: 2 },
    { pts: [[px - 34, rim - 28], [px - 42, rim - 36]], open: true, stroke: 'yellow', width: 3 },
    { pts: [[px + 2, rim - 34], [px + 2, rim - 46]], open: true, stroke: 'yellow', width: 3 },
    { pts: [[px + 32, rim - 26], [px + 41, rim - 34]], open: true, stroke: 'yellow', width: 3 },
  ]
  return { facing: -1, x: 222, shapes: f.compose({ before: [...pail, ...pick] }) }
}
