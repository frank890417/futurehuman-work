import type { ReactNode } from 'react'
import { LOCALES, localePath, ui, type LocaleCode, type Route } from '../content'
import { track } from '../analytics'

export function Layout({ l, route, children }: { l: LocaleCode; route: Route | null; children: ReactNode }) {
  const u = ui(l)
  const other = LOCALES.find(x => x.code !== l)!
  const otherHref = route ? route.alternates[other.hreflang] : localePath(other.code, '/')
  return (
    <>
      <nav className="topbar" aria-label="site">
        <a className="brand" href={localePath(l, '/')}>futurehuman.work</a>
        <a className="lang" href={otherHref} hrefLang={other.hreflang} lang={other.htmlLang}
          onClick={() => track('switch_language', { lang: other.code })}>{u.switchTo}</a>
      </nav>
      {children}
      <footer className="footer">
        <p>{u.footer}</p>
        <p className="privacy">{u.privacy}</p>
      </footer>
    </>
  )
}
