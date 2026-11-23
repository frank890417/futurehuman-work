// 每一頁的 <head>：標題、描述、canonical、hreflang、Open Graph、JSON-LD、GA4。只在預渲染時產生。
import { GA_ID, SITE_URL } from './config'
import { JOBS, LOCALES, fill, locale, origin, ui, type Route, type LocaleCode } from './content'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function pageMeta(route: Route | null, l: LocaleCode) {
  const u = ui(l)
  if (!route) return { title: `${u.notFoundTitle}｜${u.siteName}`, description: u.notFoundBody }
  if (route.page === 'job') {
    const job = JOBS.find(j => j.slug === route.slug)!
    const t = job.i18n[l]
    return { title: `${t.name}｜${u.siteTitle}｜${u.siteName}`, description: fill(u.jobPageDescription, { name: t.name, summary: t.summary }) }
  }
  return { title: `${u.siteTitle}｜${u.siteName}`, description: u.siteDescription }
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
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="theme-color" content="#f4f1ea" />`,
  ]
  if (!route) {
    tags.push(`<meta name="robots" content="noindex" />`)
  } else {
    const url = SITE_URL + route.path
    tags.push(`<link rel="canonical" href="${url}" />`, `<meta property="og:url" content="${url}" />`,
      `<meta property="og:type" content="${route.page === 'job' ? 'article' : 'website'}" />`)
    for (const [hl, p] of Object.entries(route.alternates)) tags.push(`<link rel="alternate" hreflang="${hl}" href="${SITE_URL + p}" />`)
    tags.push(`<link rel="alternate" hreflang="x-default" href="${SITE_URL + route.alternates[LOCALES[0].hreflang]}" />`)
    const schema = route.page === 'job'
      ? { '@context': 'https://schema.org', '@type': 'CreativeWork', name: JOBS.find(j => j.slug === route.slug)!.i18n[l].name, description, url, inLanguage: loc.htmlLang, isPartOf: { '@type': 'WebSite', name: 'futurehuman.work', url: SITE_URL + '/' } }
      : { '@context': 'https://schema.org', '@type': 'WebSite', name: 'futurehuman.work', alternateName: ui(l).siteTitle, description, url, inLanguage: loc.htmlLang, about: origin(l).title, author: [{ '@type': 'Person', name: 'Che-Yu Wu' }, { '@type': 'Person', name: 'Jenny' }] }
    tags.push(`<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`)
  }
  tags.push(
    `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>`,
    `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}',{lang:'${l}'});</script>`,
  )
  return tags.join('\n    ')
}
