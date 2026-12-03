import { localePath, ui, type Job, type LocaleCode } from '../content'
import { JobIllustration } from './Illustration'

export function JobCard({ job, l }: { job: Job; l: LocaleCode }) {
  const u = ui(l), t = job.i18n[l]
  return (
    <li className={job.illustration ? 'job has-il' : 'job'}>
      <JobIllustration job={job} l={l} className="il-card" />
      <h3>
        <a href={localePath(l, `/jobs/${job.slug}/`)}>{t.name}</a>
        {job.namePending && <span className="tbd">{u.namePending}</span>}
      </h3>
      <p>{t.summary}</p>
      {job.credit && <p className="who">{u.proposedBy}：{job.credit}</p>}
    </li>
  )
}
