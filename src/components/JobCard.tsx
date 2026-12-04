import { localePath, ui, type Job, type LocaleCode } from '../content'
import { JobIllustration } from './Illustration'
import { Card, CardLink } from './Card'

// 未來職業卡：插圖、編號、職業名、一句摘要。整張卡都會進到職業頁（Card.tsx）。
export function JobCard({ job, l }: { job: Job; l: LocaleCode }) {
  const u = ui(l), t = job.i18n[l]
  return (
    <Card className={job.illustration ? 'job has-il' : 'job'}>
      <JobIllustration job={job} l={l} className="il-card" />
      <h3>
        <CardLink href={localePath(l, `/jobs/${job.slug}/`)}>{t.name}</CardLink>
        {job.namePending && <span className="tbd">{u.namePending}</span>}
      </h3>
      <p>{t.summary}</p>
      {job.credit && <p className="who">{u.proposedBy}：{job.credit}</p>}
    </Card>
  )
}
