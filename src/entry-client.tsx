import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import { localeFromPath, resolveRoute, locale } from './content'
import { pageMeta } from './seo'
import '@fontsource-variable/instrument-sans'
import '@fontsource/geist-mono/400.css'
import '@fontsource/geist-mono/500.css'
import './styles.css'

const root = document.getElementById('root')!
// 預渲染的頁面在 <html data-route> 記著它是用哪個路徑渲染的（404.html 會被回給任何找不到的網址），hydrate 要用同一個
const path = document.documentElement.dataset.route ?? window.location.pathname
const app = <StrictMode><App pathname={path} /></StrictMode>

if (root.hasChildNodes()) hydrateRoot(root, app)
else {
  // 開發模式：沒有預渲染，自己補 <html lang> 與標題
  const l = resolveRoute(path)?.locale ?? localeFromPath(path)
  document.documentElement.lang = locale(l).htmlLang
  document.title = pageMeta(resolveRoute(path), l).title
  createRoot(root).render(app)
}
