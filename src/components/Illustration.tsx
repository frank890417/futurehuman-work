import type { Job, LocaleCode } from '../content'

// 職業插圖：一個人＋他的東西（規範 visual/illustration/SPEC.md）。
// 用 <use> 引用外部 SVG：線條吃 currentColor、上色吃 --il-* 變數，深淺模式切換時跟著變，HTML 也不會變大。
export function JobIllustration({ job, l, className = '' }: { job: Job; l: LocaleCode; className?: string }) {
  if (!job.illustration) return null
  const alt = job.i18n[l].illustration || ''
  return (
    <svg className={`il ${className}`} viewBox="0 0 400 400" role="img" aria-label={alt}>
      <use href={`${job.illustration}#art`} />
    </svg>
  )
}
