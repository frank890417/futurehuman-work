import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App'
import { localeFromPath, locale, resolveRoute, ROUTES } from './content'
import { buildHead, ogCard, ogImagePath } from './seo'

export { ROUTES }

/** 預渲染一條路徑：回傳 <html lang>、<head> 片段、#root 內容 */
export function render(pathname: string) {
  const route = resolveRoute(pathname)
  const l = route?.locale ?? localeFromPath(pathname)
  return {
    htmlLang: locale(l).htmlLang,
    head: buildHead(route, l),
    html: renderToString(<StrictMode><App pathname={pathname} /></StrictMode>),
  }
}

/** 分享圖要的資料（scripts/og-images.mjs 用） */
export function og(pathname: string) {
  const route = resolveRoute(pathname)!
  return { ...ogCard(route, route.locale), lang: route.locale, file: ogImagePath(pathname) }
}
