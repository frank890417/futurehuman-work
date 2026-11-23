import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App'
import { localeFromPath, locale, resolveRoute, ROUTES } from './content'
import { buildHead } from './seo'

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
