import { GUIDE_IDS, guide, localePath, ui, type GuideId, type LocaleCode } from '../content'
import { PageHead } from '../components/Bits'
import { JobSearch } from '../components/JobSearch'
import { SectionHead } from '../components/Card'
import { track } from '../analytics'
import { ContributeLinks } from '../components/ContributeLinks'

export const CONTACT = 'hello@futurehuman.work'

// 說明書：給人、給企業、給 AI 代理。正文在 content/for/，這裡只加每一種讀者最需要的那個動作。
export function GuidePage({ l, id }: { l: LocaleCode; id: string }) {
  const u = ui(l), g = guide(id, l)
  return (
    <main className="job-page guide-page">
      <p className="crumbs"><a href={localePath(l, '/')}>{u.nav.home}</a>　/　{l === 'en' ? 'Guides' : '說明書'}</p>
      <PageHead eyebrow={g.eyebrow} title={g.title} lede={g.lede} />
      {id === 'people' && <JobSearch l={l} id="guide-search" />}
      {id === 'companies' && <ListJob l={l} />}
      {id === 'contributors' && <ContributeLinks l={l} />}
      <div className="guide-body" dangerouslySetInnerHTML={{ __html: g.html }} />
      <GuideCards l={l} exclude={id as GuideId} title={l === 'en' ? 'Other guides' : '其他說明書'} />
    </main>
  )
}

/** 企業頁最上面：一鍵開信，主旨與要附的欄位都先填好 */
function ListJob({ l }: { l: LocaleCode }) {
  const subject = l === 'en' ? 'Job listing: <company> / <job title>' : '刊登職缺：<公司>／<職稱>'
  const body = l === 'en'
    ? 'Company and website:\nJob title (as on the posting):\nLocation / remote:\nURL of the company\'s own posting:\nWhat the role does, and why it is an AI-era job:\nSalary range, if public (optional):\n'
    : '公司名稱與官網：\n職稱（照徵才頁原文）：\n工作地點／是否可遠端：\n公司自己的徵才頁網址：\n這個職位在做什麼、為什麼是 AI 時代的新工作：\n公開的薪資範圍（選填）：\n'
  const href = `mailto:${CONTACT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  return (
    <div className="contact-box">
      <a className="contact-btn" href={href} onClick={() => track('contact_click', { widget: 'guide_companies', job: 'list_job' })}>
        {l === 'en' ? 'Email us a job to list' : '寫信刊登職缺'}
      </a>
      <p>{l === 'en' ? <>or write to <a href={`mailto:${CONTACT}`}>{CONTACT}</a>. Listing is free.</> : <>或直接寫到 <a href={`mailto:${CONTACT}`}>{CONTACT}</a>。刊登免費。</>}</p>
    </div>
  )
}

/** 三張說明書卡片：首頁的「這裡是給誰的」與每一頁底下的「其他說明書」共用 */
export function GuideCards({ l, exclude, title, lede }: { l: LocaleCode; exclude?: GuideId; title: string; lede?: string }) {
  return (
    <section className="guides" aria-labelledby={`guides-${exclude ?? 'all'}`}>
      <SectionHead id={`guides-${exclude ?? 'all'}`} title={title} lede={lede} />
      <ul>
        {GUIDE_IDS.filter(x => x !== exclude).map(id => {
          const g = guide(id, l)
          return (
            <li key={id} className={`guide-card g-${id}`}>
              <a href={localePath(l, `/for/${id}/`)}>
                <span className="guide-who">{g.eyebrow.split(/[・·]/).pop()?.trim()}</span>
                <strong>{g.title}</strong>
                <span className="guide-card-text">{g.card}</span>
                <span className="guide-cta">{g.cta} →</span>
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
