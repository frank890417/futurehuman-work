// 網站讀的內容與路由都從這裡取，型別也在這裡。資料來源＝content/，由 scripts/build-content.mjs 產生。
import content from './generated/content.json'
import routesJson from './generated/routes.json'

export type LocaleCode = 'zh-TW' | 'en'
export interface Locale { code: LocaleCode; htmlLang: string; hreflang: string; prefix: string; ogLocale: string }
export interface IlSet { light: string; dark: string; lightSm: string; darkSm: string }
export interface Job {
  slug: string; order: number; kind: 'conversation' | 'draft'; theme: string | null; proposer: string | null; credit: string | null; added: string
  source: string | null; namePending: boolean; growsFrom: string[]
  /** 插圖網址（帶內容雜湊）：淺色／深色模式各一張，800 與 400 寬；還沒有插圖就是 null */
  illustration: IlSet | null
  /** 繪本版面的場景圖（3:2，1200 與 600 寬）與「一天」的小插圖（方圖，600 與 300 寬）；沒有就是 null／空陣列 */
  sceneIl: IlSet | null
  dayIls: IlSet[]
  /** 對談長出來的職業（kind=conversation）的原話：逐字稿那一句、誰說的、哪一天幾分；en 是翻譯 */
  quote: { who: string; date: string; at: string; 'zh-TW': string; en: string } | null
  /** 今天已經在出現、跟它有關的新職業（content/emerging.json 的 id，頁面上有出處） */
  signals: string[]
  /** 職業頁底下推薦的相關職業（建置時算，規則在 scripts/related-jobs.mjs） */
  related: string[]
  /** 還沒寫完必備區塊（規範 content/JOB-SECTIONS.md） */
  sectionsPending: boolean
  i18n: Record<LocaleCode, JobText>
}
export type Stage = 'now' | 'emerging' | 'established' | 'after'
export const STAGES: Stage[] = ['now', 'emerging', 'established', 'after']
export interface JobText {
  name: string; summary: string; day?: string; why?: string; illustration?: string
  situations?: string[]; scene?: string; dialogue?: { who: string; line: string }[]; worries?: string[]
  timeline?: Record<Stage, string>; roots?: Record<string, string>; start?: string[]
  /** 場景圖、一天小插圖畫的是什麼（替代文字） */
  sceneIllustration?: string; dayIllustrations?: string[]
}
export type PageName = 'home' | 'job' | 'future' | 'atlas' | 'occupation' | 'emerging' | 'report' | 'openings' | 'emergingJob' | 'tree' | 'guide' | 'search'
export interface Route { path: string; locale: LocaleCode; page: PageName; slug?: string; alternates: Record<string, string> }
export interface Evidence { title: string; url: string; year?: number; publisher?: string; locator?: string }
/** 舊職業可以走的路。transition＝有出處的實際轉職、similar＝能力相近、inference＝我們的推想（檢查在 build-content.mjs 的 pathProblems） */
export type PathEvidence = 'transition' | 'similar' | 'inference'
export const PATH_EVIDENCE: PathEvidence[] = ['transition', 'similar', 'inference']
export interface CareerPath {
  to: { kind: 'occupation' | 'emerging' | 'job'; id: string }; evidence: PathEvidence
  basis_zh: string; basis_en: string; carry_zh: string; carry_en: string; gap_zh: string; gap_en: string
  sources: Evidence[]; checked: string
}
export interface Occupation {
  id: string; isco08: string; group: number; zh: string; en: string
  exposure: { source: string | null; level: 'high' | 'medium' | 'low' | 'minimal' | null; detail?: string; url?: string } | null
  employment: { value: number | null; unit: string; year: number; url: string } | null
  changing_zh: string; changing_en: string; staying_zh: string; staying_en: string
  evidence: Evidence[]; growsInto: string[]; emergingInto: string[]
  paths?: CareerPath[]
}
export interface Emerging {
  id: string; zh: string; en: string; category: string; since: number; status: 'growing' | 'established' | 'fading'
  what_zh: string; what_en: string; from_zh: string; from_en: string; evidence: Evidence[]; fromOccupations?: string[]
}
export interface Finding {
  id: string; topic: string; claim_en: string; claim_zh: string; figure: string
  source: { title: string; publisher: string; year: number; url: string; locator?: string }; caveat_en: string; caveat_zh: string
}
type L10n = { 'zh-TW': string; en: string }
export interface Chart {
  id: string; type: 'dots' | 'bars' | 'pairs' | 'timeline' | 'tiles'; finding: string; also?: string[]; unit?: string
  'zh-TW': { title: string; note?: string }; en: { title: string; note?: string }
  segments?: (L10n & { value: number; tone: string })[]
  rows?: (L10n & { value: number; tone: string })[]
  series?: (L10n & { key: string; tone: string })[]
  groups?: (L10n & Record<string, string | number>)[]
  points?: ({ date: string } & Record<string, string | number>)[]
  marker?: L10n & { date: string }
  tiles?: (L10n & { value: string })[]
}
export interface Opening {
  id: string; company: string; company_zh?: string; title: string; title_zh?: string; location?: string; category: string
  url: string; status: 'open' | 'closed'; firstSeen?: string; lastChecked: string; closedOn?: string | null; posted?: string | null
  salary?: string | null; why_zh: string; why_en: string; quote?: string | null; related_emerging?: string | null; region?: string | null
  domain?: string; logo?: string | null
}
export type ReportBlock = { type: 'html'; html: string } | { type: 'widget'; name: string }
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
export const BUILT = content.built as string
export const OCCUPATIONS = (content as unknown as { occupations: Occupation[] }).occupations
export const EMERGING = (content as unknown as { emerging: Emerging[] }).emerging
export const OPENINGS = (content as unknown as { openings: Opening[] }).openings
export const FINDINGS = (content as unknown as { findings: Finding[] }).findings
export const CHARTS = (content as unknown as { charts: Chart[] }).charts
export interface ReportRef { n: number; ids: string[]; uses: number; title: string; publisher: string; year: number; url: string; locator?: string }
export const REPORT = (content as unknown as { report: Partial<Record<LocaleCode, { title: string; subtitle: string; blocks: ReportBlock[]; refs: ReportRef[] }>> }).report
/** 依語系取 zh／en 欄位（資料檔用 _zh、_en 後綴） */
export const pick = (o: object, field: string, l: LocaleCode) => String((o as Record<string, unknown>)[`${field}_${l === 'en' ? 'en' : 'zh'}`] ?? '')
export const occName = (o: Occupation, l: LocaleCode) => (l === 'en' ? o.en : o.zh)
export const origin = (l: LocaleCode) => content.origin[l]
export type GuideId = 'people' | 'companies' | 'agents'
export const GUIDE_IDS: GuideId[] = ['people', 'companies', 'agents']
export interface Guide { title: string; eyebrow: string; lede: string; card: string; cta: string; html: string }
/** 說明書（content/for/<id>.<語言>.md） */
export const guide = (id: string, l: LocaleCode) => (content as unknown as { guides: Record<string, Record<LocaleCode, Guide>> }).guides[id][l]
export const ui = (l: LocaleCode): Ui => content.ui[l] as Ui
export const locale = (l: LocaleCode) => LOCALES.find(x => x.code === l)!
export const localePath = (l: LocaleCode, p: string) => `${locale(l).prefix}${p}`
/** 人名（ui.json 的 people）：cheyu → 吳哲宇／Che-Yu Wu */
export const personName = (id: string, l: LocaleCode) => ((content.ui as unknown as { people: Record<string, Record<LocaleCode, string>> }).people[id]?.[l] ?? id)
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
