import { useMemo, useState } from 'react'
import { OCCUPATIONS, localePath, occName, type LocaleCode } from '../content'
import { ExposureBadge, levelOf } from './Bits'
import { track } from '../analytics'

// 「從你的工作出發」：打你現在的工作，跳到那個職業的單頁（看它被 AI 碰到多少、可能長成什麼）。
// 中英文名都比對；預渲染時只有輸入框，結果在瀏覽器裡算。
export function JobSearch({ l, id = 'job-search' }: { l: LocaleCode; id?: string }) {
  const [q, setQ] = useState('')
  const t = l === 'en'
    ? { label: 'Start from your job', ph: 'Type your job, e.g. accountant, nurse, designer', none: 'Not among the hundred jobs yet.', all: 'Browse all 100', paths: (n: number) => `${n} possible path${n === 1 ? '' : 's'}`, nopath: 'no path recorded yet' }
    : { label: '從你的工作出發', ph: '打你現在的工作，例如：會計、護理師、設計', none: '這一百種職業裡還沒有。', all: '看全部一百種', paths: (n: number) => `${n} 條可能的路`, nopath: '還沒有收錄去向' }
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return []
    return OCCUPATIONS
      .map(o => {
        const zh = o.zh.toLowerCase(), en = o.en.toLowerCase()
        const score = zh.startsWith(s) || en.startsWith(s) ? 0 : zh.includes(s) || en.includes(s) ? 1 : -1
        return { o, score }
      })
      .filter(x => x.score >= 0)
      .sort((a, b) => a.score - b.score || occName(a.o, l).length - occName(b.o, l).length)
      .slice(0, 8)
      .map(x => x.o)
  }, [q, l])
  const go = (oid: string) => track('job_search', { widget: 'job_search', job: oid })
  return (
    <form className="job-search" role="search" onSubmit={e => { e.preventDefault(); if (hits[0]) { go(hits[0].id); location.href = localePath(l, `/atlas/${hits[0].id}/`) } }}>
      <label htmlFor={id}>{t.label}</label>
      <input id={id} type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={t.ph} autoComplete="off" aria-controls={`${id}-results`} />
      <ul id={`${id}-results`} className="job-search-results" aria-live="polite">
        {hits.map(o => {
          const n = o.growsInto.length + o.emergingInto.length
          return (
            <li key={o.id}>
              <a href={localePath(l, `/atlas/${o.id}/`)} onClick={() => go(o.id)}>
                <strong>{occName(o, l)}</strong>
                <ExposureBadge level={levelOf(o)} l={l} />
                <span className="js-paths">{n ? t.paths(n) : t.nopath}</span>
              </a>
            </li>
          )
        })}
        {q.trim() && !hits.length && <li className="js-none">{t.none} <a href={localePath(l, '/atlas/')}>{t.all} →</a></li>}
      </ul>
    </form>
  )
}
