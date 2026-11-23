// 標誌（識別系統 A「血緣」）：族譜圈的凍結版，一個過去的點分出兩條未來。
// 32 px 以下用這個簡化版（只有圈、分岔、三個點）；顏色走 CSS 變數，深淺色自動跟著換。
export function Mark({ size = 22 }: { size?: number }) {
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle className="mark-ring" cx="32" cy="32" r="24" />
      <path className="mark-line" d="M8,32 C27.2,32 36.16,29.6 52.8,20" />
      <path className="mark-line" d="M8,32 C27.2,32 36.16,34.4 52.8,44" />
      <circle className="mark-past" cx="8" cy="32" r="5.5" />
      <circle className="mark-future" cx="52.8" cy="20" r="5.5" />
      <circle className="mark-future" cx="52.8" cy="44" r="5.5" />
    </svg>
  )
}

/** 標準字：futurehuman.work，點用主色 */
export function Wordmark() {
  return <span className="wordmark">futurehuman<span className="wordmark-dot">.</span>work</span>
}
