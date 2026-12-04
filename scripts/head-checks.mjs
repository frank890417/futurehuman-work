// 部署前閘門（scripts/verify-dist.mjs）用的頁首檢查，拆出來才能配反例測試（head-checks.test.mjs）。
// 每個函式回傳錯誤訊息字串，沒問題回 null。
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

/** 標題寬度：中日韓全形字算 2，其他算 1（跟 src/seo.ts 的 titleWidth 同一條規則） */
export const titleWidth = s => [...s].reduce((a, c) => a + (/[⺀-鿿豈-﫿＀-￯　-〿]/.test(c) ? 2 : 1), 0)
export const TITLE_MAX = 60

/** 標題超過 60 寬時，只准是「頁名｜網域」兩段（中間的站名拿掉了）；三段還超寬＝縮短規則沒套上 */
export function checkTitle(title, siteName = 'futurehuman.work') {
  if (titleWidth(title) <= TITLE_MAX) return null
  const parts = title.split('｜')
  if (parts.length === 2 && parts[1] === siteName) return null
  return `title 寬 ${titleWidth(title)} 超過 ${TITLE_MAX}，而且不是「頁名｜${siteName}」：${title}`
}

const sha8 = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 8)

/** og:image：網址帶 ?v=<8 位雜湊>，去掉參數後的檔案在 dist 裡，雜湊等於檔案內容 */
export function checkOgImage(url, dist, site = 'https://futurehuman.work') {
  if (!url) return 'og:image 沒有'
  const m = url.match(/^(.+\.png)\?v=([0-9a-f]{8})$/)
  if (!m || !m[1].startsWith(site)) return `og:image 網址格式不對（要 ${site}/og/….png?v=<8 位雜湊>）：${url}`
  const file = path.join(dist, m[1].slice(site.length))
  if (!fs.existsSync(file)) return `og:image 檔案不在：${m[1]}`
  if (sha8(file) !== m[2]) return `og:image 的 ?v=${m[2]} 跟檔案內容（${sha8(file)}）對不上，各平台會拿到舊圖`
  return null
}

/** 站內圖片網址（JSON-LD 主圖、sitemap 圖片）：去掉 ?v= 之後的檔案要在 dist 裡 */
export function checkLocalImage(url, dist, site = 'https://futurehuman.work') {
  if (!url?.startsWith(site + '/')) return `圖片網址不在本站：${url}`
  const file = path.join(dist, url.slice(site.length).replace(/\?.*$/, ''))
  return fs.existsSync(file) ? null : `圖片檔案不在：${url}`
}
