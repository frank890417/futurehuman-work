// 瀏覽器端：引擎（MiniSearch）與索引都用 import() 延後載入，首屏不帶。
// 只有打開搜尋、滑過或聚焦頁首的搜尋鈕（預取）、或進 /search/ 才會下載；同一個語系只載一次。
// 索引是建置時產生的 src/generated/search.<語系>.json，Vite 會把它切成獨立、檔名帶雜湊的檔案。
import type { LocaleCode } from '../content'
import type { Engine, SearchDoc } from './engine.mjs'

const INDEX: Record<LocaleCode, () => Promise<{ default: unknown }>> = {
  'zh-TW': () => import('../generated/search.zh-TW.json'),
  en: () => import('../generated/search.en.json'),
}
const engines = new Map<LocaleCode, Promise<Engine>>()

export function loadEngine(l: LocaleCode): Promise<Engine> {
  let p = engines.get(l)
  if (!p) {
    p = Promise.all([import('./engine.mjs'), INDEX[l]()]).then(([m, idx]) => m.createEngine(idx.default as SearchDoc[]))
    p.catch(() => engines.delete(l)) // 失敗就清掉，下次再試
    engines.set(l, p)
  }
  return p
}

export const prefetchSearch = (l: LocaleCode) => { loadEngine(l).catch(() => { /* 開啟時會再試並顯示錯誤 */ }) }

/** 點結果時：只換 #錨點（同一頁）就交給瀏覽器捲過去；這個站沒有前端路由，其他一律整頁換 */
export function samePage(href: string) {
  const url = new URL(href, window.location.href)
  return url.pathname === window.location.pathname && url.search === window.location.search && !!url.hash
}
