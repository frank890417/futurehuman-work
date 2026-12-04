import { JOBS, type LocaleCode } from '../content'
import { JobCard } from './JobCard'
import { CardGrid, SectionHead } from './Card'

// 職業頁底下的「相關職業」。名單在建置時算好（規則在 scripts/related-jobs.mjs，job.related）。
// 卡片、卡片格、區段標題都用全站共用的零件（Card.tsx、JobCard），整張卡可點；這裡只排版。
// 不靠 .book 祖先，短版頁也能放。
const T = (l: LocaleCode) => l === 'en'
  ? { title: 'More future jobs to explore', note: 'They grow out of the same older jobs, link to the same roles already emerging, or share a theme.' }
  : { title: '再去看看這些未來職業', note: '它們跟這份工作從同樣的舊職業長出來、連到同一種今天已經在出現的職業，或是同一個主題。' }

export function RelatedJobs({ l, slug }: { l: LocaleCode; slug: string }) {
  const job = JOBS.find(j => j.slug === slug)
  const list = (job?.related || []).map(s => JOBS.find(j => j.slug === s)).filter(j => !!j)
  if (!list.length) return null
  const t = T(l)
  return (
    <section className="related-jobs" aria-labelledby="related-jobs-h">
      <SectionHead id="related-jobs-h" className="related-label" title={t.title} lede={t.note} />
      <CardGrid ordered className="job-list related-list">{list.map(j => <JobCard key={j.slug} job={j} l={l} />)}</CardGrid>
    </section>
  )
}
