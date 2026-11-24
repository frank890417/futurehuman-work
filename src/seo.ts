// 每一頁的 <head>：標題、描述、canonical、hreflang、Open Graph、JSON-LD、GA4。只在預渲染時產生。
import { GA_ID, SITE_URL } from './config'
import { EMERGING, JOBS, LOCALES, OCCUPATIONS, REPORT, fill, locale, occName, origin, pick, ui, type Route, type LocaleCode } from './content'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function pageMeta(route: Route | null, l: LocaleCode) {
  const u = ui(l)
  if (!route) return { title: `${u.notFoundTitle}｜${u.siteName}`, description: u.notFoundBody }
  if (route.page === 'job') {
    const job = JOBS.find(j => j.slug === route.slug)!
    const t = job.i18n[l]
    return { title: `${t.name}｜${u.siteTitle}｜${u.siteName}`, description: fill(u.jobPageDescription, { name: t.name, summary: t.summary }) }
  }
  const pg = (t: string, d: string) => ({ title: `${t}｜${u.siteTitle}｜${u.siteName}`, description: d })
  if (route.page === 'future') return pg(u.pages.future.title, u.pages.future.lede)
  if (route.page === 'atlas') return pg(u.pages.atlas.title, u.pages.atlas.lede)
  if (route.page === 'emerging') return pg(u.pages.emerging.title, u.pages.emerging.lede)
  if (route.page === 'openings') return pg(u.pages.openings.title, u.pages.openings.lede)
  if (route.page === 'tree') return pg(l === 'en' ? 'The family tree of work' : '職業全圖譜', l === 'en' ? 'Nine occupational groups, a hundred common jobs, the roles already emerging and the future jobs they might grow into, drawn as one family tree.' : '九個職業大類、一百種常見職業、已經在出現的新職業，和它們可能長成的未來工作，畫成一張族譜。')
  if (route.page === 'emergingJob') { const e = EMERGING.find(x => x.id === route.slug)!; return pg(l === 'en' ? e.en : e.zh, pick(e, 'what', l)) }
  if (route.page === 'report') return pg(REPORT[l]?.title ?? u.pages.report.title, REPORT[l]?.subtitle || u.pages.report.lede)
  if (route.page === 'occupation') {
    const o = OCCUPATIONS.find(x => x.id === route.slug)!
    return pg(occName(o, l), `${pick(o, 'changing', l)} ${pick(o, 'staying', l)}`.trim())
  }
  return { title: `${u.siteTitle}｜${u.siteName}`, description: u.siteDescription }
}

/** 分享圖路徑：/ → /og/index.png、/jobs/x/ → /og/jobs/x.png（建置時由 scripts/og-images.mjs 產生） */
export const ogImagePath = (path: string) => `/og${path === '/' ? '/index' : path.replace(/\/$/, '')}.png`

/** 分享圖上的字：小標（哪一層）、標題、一句描述 */
export function ogCard(route: Route, l: LocaleCode) {
  const u = ui(l)
  const m = pageMeta(route, l)
  const layer: Record<string, string> = { job: u.nav.future, occupation: u.nav.atlas, emergingJob: u.nav.emerging }
  const title = route.page === 'home' ? u.siteTitle : m.title.split('｜')[0]
  const description = route.page === 'home' ? u.heroLede : route.page === 'job' ? JOBS.find(j => j.slug === route.slug)!.i18n[l].summary : m.description
  return { eyebrow: route.page === 'home' ? u.byline : layer[route.page] ?? 'futurehuman.work', title, description, path: route.path }
}

export function buildHead(route: Route | null, l: LocaleCode): string {
  const { title, description } = pageMeta(route, l)
  const loc = locale(l)
  const tags: string[] = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta property="og:site_name" content="futurehuman.work" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:locale" content="${loc.ogLocale}" />`,
    `<meta name="twitter:card" content="${route ? 'summary_large_image' : 'summary'}" />`,
    `<meta name="theme-color" content="#0e1312" />`,
  ]
  if (!route) {
    tags.push(`<meta name="robots" content="noindex" />`)
  } else {
    const url = SITE_URL + route.path
    const img = SITE_URL + ogImagePath(route.path)
    tags.push(`<meta property="og:image" content="${img}" />`, `<meta property="og:image:width" content="1200" />`, `<meta property="og:image:height" content="630" />`, `<meta property="og:image:alt" content="${esc(title)}" />`, `<meta name="twitter:image" content="${img}" />`)
    tags.push(`<link rel="canonical" href="${url}" />`, `<meta property="og:url" content="${url}" />`,
      `<meta property="og:type" content="${route.page === 'job' ? 'article' : 'website'}" />`)
    for (const [hl, p] of Object.entries(route.alternates)) tags.push(`<link rel="alternate" hreflang="${hl}" href="${SITE_URL + p}" />`)
    tags.push(`<link rel="alternate" hreflang="x-default" href="${SITE_URL + route.alternates[LOCALES[0].hreflang]}" />`)
    const site = { '@type': 'WebSite', name: 'futurehuman.work', url: SITE_URL + '/' }
    const authors = [{ '@type': 'Person', name: 'Che-Yu Wu' }, { '@type': 'Person', name: 'Jenny' }]
    const base = { '@context': 'https://schema.org', description, url, inLanguage: loc.htmlLang, isPartOf: site }
    const schema =
      route.page === 'home' ? { '@context': 'https://schema.org', '@type': 'WebSite', name: 'futurehuman.work', alternateName: ui(l).siteTitle, description, url, inLanguage: loc.htmlLang, about: origin(l).title, author: authors }
      : route.page === 'job' ? { ...base, '@type': 'CreativeWork', name: JOBS.find(j => j.slug === route.slug)!.i18n[l].name }
      : route.page === 'occupation' ? { ...base, '@type': 'Occupation', name: occName(OCCUPATIONS.find(x => x.id === route.slug)!, l) }
      : route.page === 'emergingJob' ? { ...base, '@type': 'Occupation', name: (l === 'en' ? EMERGING.find(x => x.id === route.slug)!.en : EMERGING.find(x => x.id === route.slug)!.zh) }
      : route.page === 'report' ? { ...base, '@type': 'Report', name: REPORT[l]?.title, author: authors }
      : { ...base, '@type': 'CollectionPage', name: title }
    tags.push(`<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`)
  }
  // GA4 只在正式網域送資料（照 openaudiovisual 的做法），本機預覽、wrangler dev、fork 都不會回報
  tags.push(`<script>if(/(^|\\.)futurehuman\\.work$/.test(location.hostname)){window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${GA_ID}',{lang:'${l}'});var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${GA_ID}';document.head.appendChild(s)}</script>`)
  return tags.join('\n    ')
}
