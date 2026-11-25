// 網站入口 Worker（2026-11-25 哲宇同意改 wrangler.toml：「好，改」）。
// 只做一件事：www 與 http 一次 301 到正式網址 https://futurehuman.work/（保留路徑與參數），
// 其他請求原樣交給靜態資源（dist/，404 頁與 _headers 照舊由靜態資源處理）。
// 只認正式網域，wrangler dev 的 localhost 不會被轉走。
const HOST = 'futurehuman.work'

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    // wrangler dev 會把本機請求改寫成 http://futurehuman.work，所以本機用 .dev.vars 把轉址關掉
    if (env.CANONICAL_REDIRECT !== 'off' && (url.hostname === `www.${HOST}` || (url.hostname === HOST && url.protocol === 'http:'))) {
      url.hostname = HOST
      url.protocol = 'https:'
      url.port = ''
      return Response.redirect(url.toString(), 301)
    }
    return env.ASSETS.fetch(request)
  },
}
