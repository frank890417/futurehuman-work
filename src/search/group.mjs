// 結果分組與計數（不依賴 MiniSearch，/search/ 頁可以直接用，不會把引擎拉進首屏）
/** 依類型分組：每組最多 perGroup 筆，組依該組最高分排序 */
export function groupResults(results, { perGroup = Infinity } = {}) {
  const groups = new Map()
  for (const r of results) {
    const g = groups.get(r.doc.k) || { kind: r.doc.k, items: [], total: 0, top: r.score }
    g.total++
    if (g.items.length < perGroup) g.items.push(r)
    groups.set(r.doc.k, g)
  }
  return [...groups.values()].sort((a, b) => b.top - a.top)
}

export function countByKind(results) {
  const counts = {}
  for (const r of results) counts[r.doc.k] = (counts[r.doc.k] || 0) + 1
  return counts
}
