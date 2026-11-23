// 各頁共用的小元件：頁首、曝露程度徽章、出處清單、依曝露程度分組的長條圖
import { OCCUPATIONS, ui, type Evidence, type LocaleCode, type Occupation } from '../content'

export const LEVELS = ['high', 'medium', 'low', 'minimal'] as const
export type Level = typeof LEVELS[number] | 'none'
export const levelOf = (o: Occupation): Level => o.exposure?.level ?? 'none'

export function PageHead({ eyebrow, title, lede, children }: { eyebrow?: string; title: string; lede?: string; children?: React.ReactNode }) {
  return (
    <div className="page-head">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>
      {lede && <p className="lede">{lede}</p>}
      {children}
    </div>
  )
}

export function ExposureBadge({ level, l }: { level: Level; l: LocaleCode }) {
  return <span className={`badge lv-${level}`} title={ui(l).exposure.label}>{ui(l).exposure[level]}</span>
}

export function Sources({ items, title, l }: { items: Evidence[]; title: string; l?: LocaleCode }) {
  const sep = l === 'en' ? ', ' : '，'
  if (!items?.length) return null
  return (
    <div className="sources">
      <p className="foot-h">{title}</p>
      <ol>
        {items.map((e, i) => (
          <li key={i}><a href={e.url} target="_blank" rel="noopener noreferrer">{e.title}</a>{e.publisher ? `${sep}${e.publisher}` : ''}{e.year ? `${sep}${e.year}` : ''}</li>
        ))}
      </ol>
    </div>
  )
}

/** 一百種職業依 ISCO 大類分組，每組一條堆疊長條（高／中／低／極低／無資料） */
export function ExposureByGroup({ l }: { l: LocaleCode }) {
  const u = ui(l)
  const groups = [...new Set(OCCUPATIONS.map(o => o.group))].sort((a, b) => a - b)
  const max = Math.max(1, ...groups.map(g => OCCUPATIONS.filter(o => o.group === g).length))
  const all: Level[] = [...LEVELS, 'none']
  return (
    <figure className="chart">
      <div className="chart-legend">{all.map(lv => <span key={lv}><i className={`sw lv-${lv}`} />{u.exposure[lv]}</span>)}</div>
      <div className="bars">
        {groups.map(g => {
          const rows = OCCUPATIONS.filter(o => o.group === g)
          return (
            <div className="bar-row" key={g}>
              <span className="bar-label">{u.isco[String(g) as keyof typeof u.isco]}</span>
              <span className="bar" style={{ width: `${(rows.length / max) * 100}%` }}>
                {all.map(lv => {
                  const n = rows.filter(o => levelOf(o) === lv).length
                  return n ? <i key={lv} className={`seg lv-${lv}`} style={{ flexGrow: n }} title={`${u.exposure[lv]} ${n}`}>{n}</i> : null
                })}
              </span>
            </div>
          )
        })}
      </div>
      <figcaption>{u.exposure.label}　·　n = {OCCUPATIONS.length}</figcaption>
    </figure>
  )
}
