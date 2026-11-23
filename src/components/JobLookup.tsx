import { useMemo, useState } from 'react'
import { OCCUPATIONS, localePath, occName, pick, ui, type LocaleCode } from '../content'
import { ExposureBadge, levelOf } from './Bits'
import { track } from '../analytics'

// 報告裡的互動：輸入或選一個職業，看它被碰到多少、哪些還需要人
export function JobLookup({ l }: { l: LocaleCode }) {
  const u = ui(l)
  const sorted = useMemo(() => [...OCCUPATIONS].sort((a, b) => occName(a, l).localeCompare(occName(b, l), l)), [l])
  const [id, setId] = useState(OCCUPATIONS.find(o => o.id.includes('translator'))?.id ?? OCCUPATIONS[0]?.id ?? '')
  const o = OCCUPATIONS.find(x => x.id === id)
  if (!OCCUPATIONS.length) return null
  return (
    <figure className="viz lookup">
      <figcaption className="viz-title">{l === 'en' ? 'Look up a job' : '查一個職業'}</figcaption>
      <select value={id} onChange={e => { setId(e.target.value); track('lookup_job', { widget: 'report_lookup', job: e.target.value }) }} aria-label={l === 'en' ? 'Choose a job' : '選擇職業'}>
        {sorted.map(x => <option key={x.id} value={x.id}>{occName(x, l)}</option>)}
      </select>
      {o && (
        <div className="lookup-card">
          <p className="lookup-top"><strong>{occName(o, l)}</strong><ExposureBadge level={levelOf(o)} l={l} /></p>
          <p><span className="h-inline">{u.pages.atlas.changing}</span>{pick(o, 'changing', l)}</p>
          <p><span className="h-inline">{u.pages.atlas.staying}</span>{pick(o, 'staying', l)}</p>
          <p><a href={localePath(l, `/atlas/${o.id}/`)}>{l === 'en' ? 'Full entry and sources →' : '完整條目與出處 →'}</a></p>
        </div>
      )}
    </figure>
  )
}
