// 網站讀的內容與路由都從這裡取，型別也在這裡。資料來源＝content/，由 scripts/build-content.mjs 產生。
import content from './generated/content.json'
import routesJson from './generated/routes.json'

export type LocaleCode = 'zh-TW' | 'en'
export interface Locale { code: LocaleCode; htmlLang: string; hreflang: string; prefix: string; ogLocale: string }
export interface Job {
  slug: string; order: number; proposer: string | null; added: string; source: string | null; namePending: boolean
  i18n: Record<LocaleCode, { name: string; summary: string }>
}
export interface Route { path: string; locale: LocaleCode; page: 'home' | 'job'; slug?: string; alternates: Record<string, string> }
export interface MapToday { id: string; 'zh-TW': string; en: string }
export interface MapFuture {
  id: string; fromConversation?: boolean; jobSlug?: string
  'zh-TW': { name: string; note: string; practice: string }; en: { name: string; note: string; practice: string }
}

type Ui = typeof content.ui['zh-TW']

export const LOCALES = content.locales as Locale[]
export const DEFAULT_LOCALE = LOCALES[0]
export const JOBS = content.jobs as Job[]
export const ROUTES = routesJson as Route[]
export const MAP = content.map as { today: MapToday[]; future: MapFuture[]; links: [string, string][] }
export const PEOPLE = content.ui.people as Record<string, Record<LocaleCode, string>>
export const origin = (l: LocaleCode) => content.origin[l]
export const ui = (l: LocaleCode): Ui => content.ui[l] as Ui
export const locale = (l: LocaleCode) => LOCALES.find(x => x.code === l)!
export const localePath = (l: LocaleCode, p: string) => `${locale(l).prefix}${p}`
export const fill = (s: string, vars: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '')

/** 網址 → 路由；找不到回 null（404） */
export function resolveRoute(pathname: string): Route | null {
  const p = pathname.endsWith('/') ? pathname : `${pathname}/`
  return ROUTES.find(r => r.path === p) ?? null
}

/** 404 頁用：從網址前綴猜語系 */
export function localeFromPath(pathname: string): LocaleCode {
  const hit = LOCALES.filter(l => l.prefix).find(l => pathname === l.prefix || pathname.startsWith(`${l.prefix}/`))
  return (hit ?? DEFAULT_LOCALE).code
}
