import type { IlSet } from '../content'

// 一組插圖（淺色／深色各一張、大小兩種寬）：兩張都放，CSS 依 html[data-theme] 只顯示一張。
// 繪本版面的場景圖（3:2，1200／600 寬）與「一天」的小插圖（方圖，600／300 寬）用。
// 首頁的「一個場景」用這支；JobBook.tsx 裡有一支一樣的 Pic（相關職業線在改那個檔，先不動，之後可以合成這一支）。
export function IlPic({ il, alt, wide, sizes, className = '' }: { il: IlSet; alt: string; wide?: boolean; sizes?: string; className?: string }) {
  const [w, h, small, big] = wide ? [1200, 800, 600, 1200] : [600, 600, 300, 600]
  const sz = sizes ?? (wide ? '(max-width: 900px) 100vw, 640px' : '(max-width: 700px) 30vw, 200px')
  const img = (theme: 'light' | 'dark') => (
    <img className={`il-${theme}`} src={theme === 'light' ? il.light : il.dark} alt={alt} width={w} height={h}
      srcSet={`${theme === 'light' ? il.lightSm : il.darkSm} ${small}w, ${theme === 'light' ? il.light : il.dark} ${big}w`} sizes={sz}
      loading="lazy" decoding="async" />
  )
  return <span className={`il ${className}`}>{img('light')}{img('dark')}</span>
}
