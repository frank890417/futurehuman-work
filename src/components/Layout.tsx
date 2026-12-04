import type { ReactNode } from 'react'
import { BUILT, GUIDE_IDS, LOCALES, ROUTES, guide, localePath, ui, type LocaleCode, type Route } from '../content'
import { track } from '../analytics'
import { FootnoteCard } from './FootnoteCard'
import { Mark, Wordmark } from './Mark'
import { SearchEntry } from '../search/SearchEntry'

const PAGES = ['home', 'tree', 'atlas', 'emerging', 'future', 'openings', 'report'] as const
type PageKey = typeof PAGES[number]
const pagePath = (p: PageKey) => (p === 'home' ? '/' : `/${p}/`)
// 資料還沒進來的頁面（例如百種職業）先不出現在導覽
const live = PAGES.filter(p => ROUTES.some(r => r.path === pagePath(p)))

function toggleTheme() {
  const el = document.documentElement
  const next = el.dataset.theme === 'light' ? 'dark' : 'light'
  el.dataset.theme = next
  try { localStorage.setItem('fh-theme', next) } catch { /* 隱私模式存不了就算了 */ }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'light' ? '#eff3f1' : '#0e1312')
  window.dispatchEvent(new Event('themechange'))
  track('switch_theme', { widget: 'theme', job: next })
}

export function Layout({ l, route, children }: { l: LocaleCode; route: Route | null; children: ReactNode }) {
  const u = ui(l)
  const other = LOCALES.find(x => x.code !== l)!
  const otherHref = route ? route.alternates[other.hreflang] : localePath(other.code, '/')
  const current: PageKey | null = route ? (route.page === 'job' ? 'future' : route.page === 'emergingJob' ? 'emerging' : route.page === 'occupation' ? 'atlas' : (route.page as PageKey)) : null
  return (
    <>
      <header className="topbar">
        <a className="brand" href={localePath(l, '/')} aria-label="futurehuman.work"><Mark /><Wordmark /></a>
        <nav className="topnav" aria-label={u.nav.label}>
          {live.filter(p => p !== 'home').map(p => (
            <a key={p} href={localePath(l, pagePath(p))} aria-current={current === p ? 'page' : undefined}>{u.nav[p]}</a>
          ))}
        </nav>
        <div className="top-end">
          <SearchEntry l={l} onSearchPage={route?.page === 'search'} />
          <button type="button" className="theme" onClick={toggleTheme} aria-label={u.theme.toggle} title={u.theme.toggle}>
            <svg className="i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" /></svg>
            <svg className="i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></svg>
          </button>
          <a className="lang" href={otherHref} hrefLang={other.hreflang} lang={other.htmlLang}
            onClick={() => track('switch_language', { lang: other.code })}>{u.switchTo}</a>
        </div>
      </header>
      {children}
      <FootnoteCard l={l} />
      <footer className="foot">
        <p className="foot-mark" aria-hidden="true">futurehuman.work</p>
        <div className="foot-grid">
          <div className="foot-about">
            <p>{u.foot.about}</p>
            <p className="note">{u.foot.research}</p>
            <p className="note">{u.foot.license}</p>
            <p className="note">{u.privacy}</p>
          </div>
          <nav aria-label={u.foot.pages}>
            <p className="foot-h">{u.foot.pages}</p>
            {live.map(p => <a key={p} href={localePath(l, pagePath(p))}>{u.nav[p]}</a>)}
            <a href={otherHref} hrefLang={other.hreflang} lang={other.htmlLang}>{u.switchTo}</a>
          </nav>
          <nav aria-label={l === 'en' ? 'Guides' : '說明書'}>
            <p className="foot-h">{l === 'en' ? 'Guides' : '說明書'}</p>
            {GUIDE_IDS.map(id => <a key={id} href={localePath(l, `/for/${id}/`)}>{guide(id, l).title}</a>)}
            <a href={localePath(l, '/for/contributors/')}>{guide('contributors', l).title}</a>
            <a href="mailto:hello@futurehuman.work">hello@futurehuman.work</a>
          </nav>
          <nav aria-label={u.foot.people}>
            <p className="foot-h">{u.foot.people}</p>
            <a href={l === 'en' ? 'https://cheyuwu.com/' : 'https://cheyuwu.com/zh/'}>{l === 'en' ? 'Che-Yu Wu' : '吳哲宇'}<span className="foot-url">cheyuwu.com</span></a>
            <a href="https://bugni.cc/">Jenny<span className="foot-url">bugni.cc</span></a>
          </nav>
          <nav aria-label={u.foot.machine}>
            <p className="foot-h">{u.foot.machine}</p>
            <a href="/llms.txt">llms.txt</a>
            <a href="/llms-full.txt">llms-full.txt</a>
            <a href="/ai/manifest.json">ai/manifest.json</a>
            <a href="/sitemap.xml">sitemap.xml</a>
            <a href="/robots.txt">robots.txt</a>
          </nav>
        </div>
        <p className="foot-base">© 2026 Che-Yu Wu × Jenny　·　{u.foot.updated} {BUILT}</p>
      </footer>
    </>
  )
}
