import { localePath, ui, type LocaleCode } from '../content'

export function NotFound({ l }: { l: LocaleCode }) {
  const u = ui(l)
  return (
    <main className="job-page">
      <h1>{u.notFoundTitle}</h1>
      <p className="job-summary">{u.notFoundBody}</p>
      <p><a href={localePath(l, '/')}>{u.backHome}</a></p>
    </main>
  )
}
