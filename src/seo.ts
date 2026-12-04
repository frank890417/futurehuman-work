// 每一頁的 <head>：標題、描述、canonical、hreflang、Open Graph、JSON-LD、GA4。只在預渲染時產生。
import { GA_ID, SITE_URL } from './config'
import { EMERGING, JOBS, LOCALES, guide, localePath, OCCUPATIONS, REPORT, fill, locale, occName, origin, pick, ui, type Route, type LocaleCode } from './content'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** 標題寬度：中日韓全形字算 2，其他算 1（搜尋結果大約顯示 60 個半形寬） */
export const titleWidth = (s: string) => [...s].reduce((a, c) => a + (/[⺀-鿿豈-﫿＀-￯　-〿]/.test(c) ? 2 : 1), 0)
export const TITLE_MAX = 60
/** 頁名｜站名｜網域；超過 TITLE_MAX 就拿掉中間的站名，只拿掉、不換字（英文舊職業名常常很長） */
export function pageTitle(name: string, l: LocaleCode) {
  const u = ui(l)
  const full = `${name}｜${u.siteTitle}｜${u.siteName}`
  return titleWidth(full) > TITLE_MAX ? `${name}｜${u.siteName}` : full
}

export function pageMeta(route: Route | null, l: LocaleCode) {
  const u = ui(l)
  if (!route) return { title: `${u.notFoundTitle}｜${u.siteName}`, description: u.notFoundBody }
  if (route.page === 'job') {
    const job = JOBS.find(j => j.slug === route.slug)!
    const t = job.i18n[l]
    return { title: pageTitle(t.name, l), description: fill(u.jobPageDescription, { name: t.name, summary: t.summary }) }
  }
  const pg = (t: string, d: string) => ({ title: pageTitle(t, l), description: d })
  if (route.page === 'future') return pg(u.pages.future.title, u.pages.future.lede)
  if (route.page === 'atlas') return pg(u.pages.atlas.title, u.pages.atlas.lede)
  if (route.page === 'emerging') return pg(u.pages.emerging.title, u.pages.emerging.lede)
  if (route.page === 'openings') return pg(u.pages.openings.title, u.pages.openings.lede)
  if (route.page === 'tree') return pg(l === 'en' ? 'The family tree of work' : '職業全圖譜', l === 'en' ? 'Nine occupational groups, a hundred common jobs, the roles already emerging and the future jobs they might grow into, drawn as one family tree.' : '九個職業大類、一百種常見職業、已經在出現的新職業，和它們可能長成的未來工作，畫成一張族譜。')
  if (route.page === 'emergingJob') { const e = EMERGING.find(x => x.id === route.slug)!; return pg(l === 'en' ? e.en : e.zh, pick(e, 'what', l)) }
  if (route.page === 'guide') { const g = guide(route.slug!, l); return pg(g.title, g.lede) }
  if (route.page === 'report') return pg(REPORT[l]?.title ?? u.pages.report.title, REPORT[l]?.subtitle || u.pages.report.lede)
  if (route.page === 'search') return pg(u.search.title, u.search.lede)
  if (route.page === 'occupation') {
    const o = OCCUPATIONS.find(x => x.id === route.slug)!
    return pg(occName(o, l), `${pick(o, 'changing', l)} ${pick(o, 'staying', l)}`.trim())
  }
  return { title: `${u.siteTitle}｜${u.siteName}`, description: u.siteDescription }
}

/** 分享圖路徑：/ → /og/index.png、/jobs/x/ → /og/jobs/x.png（建置時由 scripts/og-images.mjs 產生） */
export const ogImagePath = (path: string) => `/og${path === '/' ? '/index' : path.replace(/\/$/, '')}.png`

/**
 * 分享圖網址：檔案路徑加 ?v=<圖檔內容雜湊>。圖一改網址就跟著換，各平台才會重抓圖；舊網址照樣可以讀（檔案路徑不變）。
 * 雜湊由 scripts/og-images.mjs 算好、scripts/prerender.mjs 放進 globalThis（跟 __FH_LASTMOD 同一種做法）
 */
export const ogImageUrl = (path: string) => {
  const v = (globalThis as { __FH_OG?: Record<string, string> }).__FH_OG?.[path]
  return ogImagePath(path) + (v ? `?v=${v}` : '')
}

const jobName = (slug: string, l: LocaleCode) => JOBS.find(j => j.slug === slug)?.i18n[l].name ?? slug
const hasIl = (slug: string) => !!JOBS.find(j => j.slug === slug)?.illustration

/**
 * 分享圖上的字與圖：小標（哪一層，加上這一頁自己的一筆資料，小尺寸也分得出是哪一種頁）、標題、一句描述，
 * figures＝右邊放哪幾個未來職業的插圖（代號），空的就畫族譜弧。舊職業只放它自己「可能長成」的未來職業（growsInto），
 * 沒有去向的不借別人的（演化圖譜 b8bc0ed 的原則）。字都取自站上已有的介面文字。
 */
export function ogCard(route: Route, l: LocaleCode) {
  const u = ui(l)
  const m = pageMeta(route, l)
  const dot = '　·　'
  const title = route.page === 'home' ? u.siteTitle : m.title.split('｜')[0]
  const description = route.page === 'home' ? u.heroLede : route.page === 'job' ? JOBS.find(j => j.slug === route.slug)!.i18n[l].summary : m.description
  let eyebrow: string = u.siteTitle, figures: string[] = [], caption = ''
  if (route.page === 'home') { eyebrow = u.byline; figures = JOBS.filter(j => j.kind === 'conversation' && j.illustration).map(j => j.slug).slice(0, 5) }
  else if (route.page === 'future') figures = JOBS.filter(j => j.kind === 'draft' && j.illustration).map(j => j.slug).slice(0, 5)
  else if (route.page === 'job') { eyebrow = u.nav.future; figures = hasIl(route.slug!) ? [route.slug!] : [] }
  else if (route.page === 'guide') eyebrow = guide(route.slug!, l).eyebrow
  else if (route.page === 'occupation') {
    const o = OCCUPATIONS.find(x => x.id === route.slug)!
    eyebrow = `${u.nav.atlas}${dot}${u.exposure.label}${l === 'en' ? ': ' : '：'}${u.exposure[o.exposure?.level ?? 'none']}`
    figures = o.growsInto.filter(hasIl).slice(0, 2)
    if (figures.length) caption = `${u.pages.atlas.growsInto}　${figures.map(s => jobName(s, l)).join(l === 'en' ? ', ' : '、')}`
  } else if (route.page === 'emergingJob') {
    const e = EMERGING.find(x => x.id === route.slug)!
    eyebrow = `${u.nav.emerging}${dot}${u.pages.emerging.since} ${e.since}${dot}${u.status[e.status as keyof typeof u.status]}`
  }
  return { eyebrow, title, description, path: route.path, figures, caption }
}

/** 頁面的主圖（JSON-LD primaryImageOfPage）：職業頁是那張沒有字的插圖，其他頁是分享圖（技能反模式 29：搜尋縮圖偏好頁面上看得到、不帶字的圖） */
function primaryImage(route: Route, l: LocaleCode) {
  const job = route.page === 'job' ? JOBS.find(j => j.slug === route.slug) : undefined
  if (job?.illustration) return { '@type': 'ImageObject', url: SITE_URL + job.illustration.light, width: 800, height: 800, caption: job.i18n[l].illustration }
  return { '@type': 'ImageObject', url: SITE_URL + ogImageUrl(route.path), width: 1200, height: 630 }
}


/** 每頁的 Markdown 版位置：/ → /ai/pages/index.md、/jobs/x/ → /ai/pages/jobs/x.md */
export const mdPath = (path: string) => `/ai/pages${path === '/' ? '/index' : path.replace(/\/$/, '')}.md`

/** description 太長會被截斷：在句尾切，切不到才硬切加刪節號 */
function clip(s: string, max: number) {
  if (s.length <= max) return s
  const cut = s.slice(0, max)
  const end = Math.max(...['。', '．', '. ', '！', '？'].map(p => cut.lastIndexOf(p)))
  return end > max * 0.5 ? cut.slice(0, end + 1).trim() : cut.replace(/[，、,\s]+[^，、,\s]*$/, '').trim() + '…'
}

// 結構化資料：用 @graph 與 @id 串起網站、兩位作者、這一頁與麵包屑。
// 哲宇的 @id 跟 cheyuwu.com 同一個（他的完整資料宣告在那邊，這裡只引用並補名字），Jenny 的作品集是 bugni.cc。
const SITE_ID = `${SITE_URL}/#website`
const CHEYU = { '@id': 'https://cheyuwu.com/#person' }
const JENNY = { '@id': `${SITE_URL}/#jenny` }
const LICENSE = 'https://creativecommons.org/licenses/by/4.0/'
const ILO_WP140 = 'https://www.ilo.org/publications/generative-ai-and-jobs-refined-global-index-occupational-exposure'
/** 預渲染時由 scripts/prerender.mjs 放進來：{ 路徑 → 內容真實修改時間 }（scripts/content-lastmod.mjs） */
const lastmod = (path: string): string | undefined => (globalThis as { __FH_LASTMOD?: Record<string, string> }).__FH_LASTMOD?.[path]

function jsonLd(route: Route, l: LocaleCode, title: string, description: string) {
  const u = ui(l), loc = locale(l)
  const url = SITE_URL + route.path
  const name = title.split('｜')[0]
  const modified = lastmod(route.path)
  const crumbs = (list: { name: string; path: string }[]) => ({
    '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
    itemListElement: list.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: SITE_URL + c.path })),
  })
  const home = { name: u.siteTitle, path: localePath(l, '/') }
  const page: Record<string, unknown> = {
    '@type': 'WebPage', '@id': `${url}#webpage`, url, name, description, inLanguage: loc.htmlLang, isPartOf: { '@id': SITE_ID },
    primaryImageOfPage: primaryImage(route, l),
    ...(modified ? { dateModified: modified } : {}),
  }
  const graph: Record<string, unknown>[] = [page]
  const list = (key: 'atlas' | 'emerging' | 'future', p: string) => ({ name: u.nav[key], path: localePath(l, p) })
  if (route.page === 'home') {
    graph.push(
      { '@type': 'WebSite', '@id': SITE_ID, url: SITE_URL + '/', name: 'futurehuman.work', alternateName: [ui('zh-TW').siteTitle, ui('en').siteTitle],
        description, inLanguage: LOCALES.map(x => x.htmlLang), creator: [CHEYU, JENNY], license: LICENSE,
        // 站內搜尋（/search/?q=）：給搜尋引擎與 AI 代理知道這個站可以怎麼查
        potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}${localePath(l, '/search/')}?q={search_term_string}` }, 'query-input': 'required name=search_term_string' } },
      { '@type': 'Person', ...CHEYU, name: 'Che-Yu Wu', alternateName: '吳哲宇', url: 'https://cheyuwu.com/', sameAs: ['https://www.wikidata.org/wiki/Q138836579', 'https://github.com/frank890417'] },
      { '@type': 'Person', ...JENNY, name: 'Jenny', url: 'https://bugni.cc/', sameAs: ['https://github.com/bugnimusic'] },
    )
    page.about = origin(l).title
  } else if (route.page === 'job') {
    const job = JOBS.find(j => j.slug === route.slug)!
    page['@type'] = ['WebPage', 'CreativeWork']
    // 對談職業：名字、一句話、原句是兩人的。必備區塊寫好之後頁面大半是 AI 協助起草的想像（頁面上有標），就不再把整頁標成兩人寫的
    page.author = job.kind === 'conversation' && job.sectionsPending ? [CHEYU, JENNY] : undefined
    page.genre = l === 'en' ? 'Speculative future job' : '推想的未來職業'
    if (job.illustration) page.image = { '@type': 'ImageObject', url: SITE_URL + job.illustration.light, width: 800, height: 800, caption: job.i18n[l].illustration }
    page.breadcrumb = { '@id': `${url}#breadcrumb` }
    graph.push(crumbs([home, list('future', '/future/'), { name, path: route.path }]))
  } else if (route.page === 'occupation') {
    const o = OCCUPATIONS.find(x => x.id === route.slug)!
    page.mainEntity = { '@type': 'Occupation', name: occName(o, l), alternateName: l === 'en' ? o.zh : o.en, description,
      occupationalCategory: { '@type': 'CategoryCode', codeValue: String(o.isco08), inCodeSet: 'ISCO-08' } }
    page.isBasedOn = ILO_WP140
    page.breadcrumb = { '@id': `${url}#breadcrumb` }
    graph.push(crumbs([home, list('atlas', '/atlas/'), { name, path: route.path }]))
  } else if (route.page === 'emergingJob') {
    const e = EMERGING.find(x => x.id === route.slug)!
    page.mainEntity = { '@type': 'Occupation', name: l === 'en' ? e.en : e.zh, alternateName: l === 'en' ? e.zh : e.en, description }
    // 這一頁列出的出處（徵才、企業公告、勞動市場報告），讓引用的人找得到原始來源
    page.citation = e.evidence.map(x => x.url)
    page.breadcrumb = { '@id': `${url}#breadcrumb` }
    graph.push(crumbs([home, list('emerging', '/emerging/'), { name, path: route.path }]))
  } else if (route.page === 'guide') {
    page.breadcrumb = { '@id': `${url}#breadcrumb` }
    graph.push(crumbs([home, { name, path: route.path }]))
  } else if (route.page === 'atlas') {
    page['@type'] = 'CollectionPage'
    graph.push({ '@type': 'Dataset', '@id': `${url}#dataset`, name, description, url, inLanguage: loc.htmlLang, license: LICENSE,
      creator: [CHEYU, JENNY], isBasedOn: ILO_WP140, keywords: ['ISCO-08', 'generative AI exposure', 'occupations'],
      variableMeasured: l === 'en' ? 'Generative AI exposure level (ILO 2025)' : '生成式 AI 曝露程度（國際勞工組織 2025）',
      // 同一份資料的機器可讀版（/for/agents/ 有說明），Google 資料集搜尋看 distribution
      distribution: [{ '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `${SITE_URL}/ai/data/occupations.json` }],
      ...(modified ? { dateModified: modified } : {}) })
    page.mainEntity = { '@id': `${url}#dataset` }
  } else if (route.page === 'report') {
    page['@type'] = ['WebPage', 'Report']
    page.headline = REPORT[l]?.title ?? name
    page.author = [CHEYU, JENNY]
  } else if (route.page === 'search') {
    page['@type'] = 'SearchResultsPage'
    page.breadcrumb = { '@id': `${url}#breadcrumb` }
    graph.push(crumbs([home, { name, path: route.path }]))
  } else {
    page['@type'] = 'CollectionPage'
  }
  return { '@context': 'https://schema.org', '@graph': graph }
}

export function buildHead(route: Route | null, l: LocaleCode): string {
  const { title, description: fullDescription } = pageMeta(route, l)
  const description = clip(fullDescription, l === 'en' ? 160 : 110)
  const loc = locale(l)
  // 分享卡的標題：網域各平台會另外顯示（og:site_name），這裡只放頁名＋中文站名，首頁只放站名
  const ogTitle = !route ? title : route.page === 'home' ? ui(l).siteTitle : `${title.split('｜')[0]}｜${ui(l).siteTitle}`
  const other = LOCALES.find(x => x.code !== l)
  const tags: string[] = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta property="og:site_name" content="futurehuman.work" />`,
    `<meta property="og:title" content="${esc(ogTitle)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:locale" content="${loc.ogLocale}" />`,
    ...(other ? [`<meta property="og:locale:alternate" content="${other.ogLocale}" />`] : []),
    `<meta name="twitter:card" content="${route ? 'summary_large_image' : 'summary'}" />`,
    `<meta name="theme-color" content="#0e1312" />`,
  ]
  if (!route) {
    tags.push(`<meta name="robots" content="noindex, follow" />`)
  } else {
    const url = SITE_URL + route.path
    const img = SITE_URL + ogImageUrl(route.path)
    tags.push(`<meta name="robots" content="index, follow, max-image-preview:large" />`)
    tags.push(`<meta property="og:image" content="${img}" />`, `<meta property="og:image:width" content="1200" />`, `<meta property="og:image:height" content="630" />`, `<meta property="og:image:type" content="image/png" />`, `<meta property="og:image:alt" content="${esc(title)}" />`, `<meta name="twitter:image" content="${img}" />`, `<meta name="twitter:image:alt" content="${esc(title)}" />`)
    tags.push(`<link rel="canonical" href="${url}" />`, `<meta property="og:url" content="${url}" />`,
      `<meta property="og:type" content="${route.page === 'job' || route.page === 'report' ? 'article' : 'website'}" />`)
    for (const [hl, p] of Object.entries(route.alternates)) tags.push(`<link rel="alternate" hreflang="${hl}" href="${SITE_URL + p}" />`)
    tags.push(`<link rel="alternate" hreflang="x-default" href="${SITE_URL + route.alternates[LOCALES[0].hreflang]}" />`)
    // 給 AI 代理：站的說明（llms.txt）與這一頁的 Markdown 版（建置時由已渲染的正文轉出，scripts/ai-pages.mjs）
    tags.push(`<link rel="describedby" type="text/markdown" href="/llms.txt" />`, `<link rel="alternate" type="text/markdown" href="${mdPath(route.path)}" />`)
    tags.push(`<script type="application/ld+json">${JSON.stringify(jsonLd(route, l, title, description)).replace(/</g, '\\u003c')}</script>`)
  }
  // GA4 只在正式網域送資料（照 openaudiovisual 的做法），本機預覽、wrangler dev、fork 都不會回報
  tags.push(`<script>if(/(^|\\.)futurehuman\\.work$/.test(location.hostname)){window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${GA_ID}',{lang:'${l}'});var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${GA_ID}';document.head.appendChild(s)}</script>`)
  return tags.join('\n    ')
}
