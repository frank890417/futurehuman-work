import { creditOf, localePath, ui, type Job, type LocaleCode } from '../content'

export function JobCard({ job, l }: { job: Job; l: LocaleCode }) {
  const u = ui(l), t = job.i18n[l]
  return (
    <li className="job">
      <h3>
        <a href={localePath(l, `/jobs/${job.slug}/`)}>{t.name}</a>
        {job.namePending && <span className="tbd">{u.namePending}</span>}
      </h3>
      <p>{t.summary}</p>
      {creditOf(job, l) && <p className="who">{u.proposedBy}：{creditOf(job, l)}</p>}
    </li>
  )
}
