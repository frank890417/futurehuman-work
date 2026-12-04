import type { AnchorHTMLAttributes, ReactNode } from 'react'
import type { LocaleCode, Opening } from '../content'

// 全站共用的卡片零件：未來職業、竄起職業、職缺、「現在正在徵人」都用這一組。
//
// 整張卡可點：一張卡只有一個主連結（CardLink，通常是標題），它的 ::after 撐滿整張卡，
// 所以點圖、點摘要都會進到那一頁，鍵盤上也只多一個 Tab 停靠點。
// 卡裡的其他連結（相關舊職業、出處、看原始職缺）會自動浮在撐滿的那一層上面，照樣點得到。
// 樣式在 styles.css 的「卡片：整張可點」那一段。

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/** 一張卡：列表裡的一個 li。className 照舊傳各自的樣式名（job、em、op…），這裡只多加 card。 */
export function Card({ className, id, children }: { className?: string; id?: string; children: ReactNode }) {
  return <li className={cx('card', className)} id={id}>{children}</li>
}

/** 卡的主連結。external＝連到別的網站（職缺原始頁），開新分頁。 */
export function CardLink({ href, external, children, className, ...rest }: { href: string; external?: boolean; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={cx('card-link', className)} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
      {children}
    </a>
  )
}

/** 卡片格：ol（有編號的，例如未來職業 01、02…）或 ul。 */
export function CardGrid({ ordered, className, children }: { ordered?: boolean; className: string; children: ReactNode }) {
  return ordered ? <ol className={className}>{children}</ol> : <ul className={className}>{children}</ul>
}

/** 區段標題：標題＋右邊的數量（例如「信任與驗證 7」），下面可選一行說明。 */
export function SectionHead({ title, count, lede, id, className }: { title: ReactNode; count?: number; lede?: ReactNode; id?: string; className?: string }) {
  return (
    <>
      <h2 className={className} id={id}>{title}{count !== undefined && <span className="count">{count}</span>}</h2>
      {lede && <p className="section-lede">{lede}</p>}
    </>
  )
}

/** 公司標誌：有圖用圖，沒有就用公司名的前兩個字母或字。職缺版和「現在正在徵人」共用。 */
export function CompanyLogo({ o }: { o: Opening }) {
  return o.logo
    ? <img className="op-logo" src={o.logo} alt="" width={28} height={28} loading="lazy" decoding="async" />
    : <span className="op-logo op-initial" aria-hidden="true">{o.company.replace(/[^A-Za-z0-9一-鿿]/g, '').slice(0, 2).toUpperCase()}</span>
}

/** 公司名：中文頁有中文名就用中文名。 */
export const companyName = (o: Opening, l: LocaleCode) => (l === 'en' ? o.company : (o.company_zh || o.company))
