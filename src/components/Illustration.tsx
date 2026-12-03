import type { Job, LocaleCode } from '../content'

// 職業插圖：一個人＋他的東西（規範 visual/illustration/SPEC.md）。
// 透明背景的 WebP，淺色與深色模式各一張；兩張都放、CSS 依 html[data-theme] 只顯示一張（另一張 display:none，懶載入時不會下載）。
// 卡片用 400 寬、職業頁用 800 寬，交給 srcset 依螢幕密度挑。
export function JobIllustration({ job, l, className = '', eager = false }: { job: Job; l: LocaleCode; className?: string; eager?: boolean }) {
  const il = job.illustration
  if (!il) return null
  const alt = job.i18n[l].illustration || ''
  const sizes = className.includes('il-page') ? '(max-width: 700px) 240px, 340px' : '200px'
  const img = (theme: 'light' | 'dark') => (
    <img className={`il-${theme}`} src={theme === 'light' ? il.light : il.dark} alt={alt} width={800} height={800}
      srcSet={`${theme === 'light' ? il.lightSm : il.darkSm} 400w, ${theme === 'light' ? il.light : il.dark} 800w`} sizes={sizes}
      loading={eager ? 'eager' : 'lazy'} decoding="async" />
  )
  return <span className={`il ${className}`}>{img('light')}{img('dark')}</span>
}
