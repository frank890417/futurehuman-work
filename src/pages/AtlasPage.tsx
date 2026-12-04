import { useState } from 'react'
import { OCCUPATIONS, fill, localePath, occName, pick, ui, type LocaleCode } from '../content'
import { ExposureBadge, ExposureByGroup, LEVELS, PageHead, levelOf, type Level } from '../components/Bits'
import { CardGrid, SectionHead } from '../components/Card'
import { JobSearch } from '../components/JobSearch'
import { track } from '../analytics'

export function AtlasPage({ l }: { l: LocaleCode }) {
  const u = ui(l), p = u.pages.atlas
  const [lv, setLv] = useState<Level | 'all'>('all')
  const groups = [...new Set(OCCUPATIONS.map(o => o.group))].sort((a, b) => a - b)
  const shown = OCCUPATIONS.filter(o => lv === 'all' || levelOf(o) === lv)
  const choose = (x: Level | 'all') => { setLv(x); track('atlas_filter', { widget: 'atlas', job: x }) }
  return (
    <main className="wide">
      <PageHead eyebrow="futurehuman.work" title={p.title} lede={p.lede} />
      <JobSearch l={l} id="atlas-search" />
      <ExposureByGroup l={l} />
      <div className="filters" role="group" aria-label={u.exposure.label}>
        <button type="button" aria-pressed={lv === 'all'} onClick={() => choose('all')}>{p.filterAll}</button>
        {[...LEVELS, 'none' as const].map(x => (
          <button key={x} type="button" aria-pressed={lv === x} onClick={() => choose(x)}><i className={`sw lv-${x}`} />{u.exposure[x]}</button>
        ))}
        <span className="count">{fill(p.count, { n: String(shown.length) })}</span>
      </div>
      {groups.map(g => {
        const rows = shown.filter(o => o.group === g)
        if (!rows.length) return null
        return (
          <section className="atlas-group" key={g}>
            <SectionHead title={<><span className="gnum">{g}</span>{u.isco[String(g) as keyof typeof u.isco]}</>} />
            <CardGrid className="occ-list">
              {rows.map(o => (
                <li key={o.id} className="occ">
                  <a href={localePath(l, `/atlas/${o.id}/`)}>
                    <span className="occ-top"><strong>{occName(o, l)}</strong><ExposureBadge level={levelOf(o)} l={l} /></span>
                    <span className="occ-change">{pick(o, 'changing', l)}</span>
                    {(o.growsInto.length > 0 || o.emergingInto.length > 0) && <span className="occ-arrow">→ {o.growsInto.length + o.emergingInto.length}</span>}
                  </a>
                </li>
              ))}
            </CardGrid>
          </section>
        )
      })}
      <p className="notice">{p.iloNotice}</p>
    </main>
  )
}
