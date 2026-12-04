import type { LocaleCode } from '../content'
import './contribute.css'

/**
 * true＝投稿頁顯示 GitHub 表單與 CONTRIBUTING.md 的連結，寫信一直都在。
 * repo 在 2026-12-04 改成公開後打開。repo 若又改回私人，這裡要改回 false，訪客點這些連結只會看到 GitHub 的 404。
 */
export const REPO_PUBLIC = true
export const REPO = 'https://github.com/frank890417/futurehuman-work'
const CONTACT = 'hello@futurehuman.work'

/** 檔名對應 .github/ISSUE_TEMPLATE/，前面的數字決定 GitHub 表單選單的順序 */
const FORMS = [
  { file: '1-future-job.yml', zh: '提一個未來職業', en: 'Propose a future job' },
  { file: '2-emerging-job.yml', zh: '回報正在出現的職業', en: 'Report an emerging job' },
  { file: '3-correction.yml', zh: '更正或補來源', en: 'Correct something or add a source' },
  { file: '4-feedback.yml', zh: '一般回饋', en: 'General feedback' },
]

/** 投稿頁最上面：怎麼交給我們。不加追蹤，也不在網站上收資料：表單在 GitHub，信寄到既有的信箱。 */
export function ContributeLinks({ l }: { l: LocaleCode }) {
  const en = l === 'en'
  const subject = en ? 'Future job: <name>' : '投稿未來職業：<職業名稱>'
  const body = en
    ? 'Job title:\nWhat it does (one or two sentences):\nA day in the job:\nWhy people are still needed:\nName to credit (blank to stay anonymous):\nDid you use AI assistance? Which parts:\n'
    : '職業名稱：\n它在做什麼（一兩句）：\n這個人一天在做什麼：\n為什麼這件事還需要人：\n收錄時掛的名字（可留白不具名）：\n有沒有用 AI 協助、哪些部分：\n'
  const mail = `mailto:${CONTACT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  return (
    <section className="contribute" aria-label={en ? 'How to send it' : '怎麼交給我們'}>
      {REPO_PUBLIC && (
        <>
          <ul className="contribute-forms">
            {FORMS.map(f => (
              <li key={f.file}>
                <a className="contact-btn" href={`${REPO}/issues/new?template=${f.file}`}>{en ? f.en : f.zh}</a>
              </li>
            ))}
          </ul>
          <p className="contribute-note">
            {en
              ? <>The forms are on GitHub and need a free account. What you write there is public, so leave out phone numbers, emails and other personal details. To edit the files directly, see <a href={`${REPO}/blob/main/CONTRIBUTING.md`}>CONTRIBUTING.md</a>.</>
              : <>表單在 GitHub 上，要一個免費帳號。填的內容是公開的，電話、信箱這類個人資料不要寫進去。想直接改檔案，看 <a href={`${REPO}/blob/main/CONTRIBUTING.md`}>CONTRIBUTING.md</a>。</>}
          </p>
        </>
      )}
      <div className="contact-box">
        <a className={REPO_PUBLIC ? 'contribute-mail' : 'contact-btn'} href={mail}>
          {en ? 'Email us a future job' : '寫信提一個未來職業'}
        </a>
        <p>
          {en
            ? <>Or write to <a href={`mailto:${CONTACT}`}>{CONTACT}</a> about anything on this page.</>
            : <>其他三種也可以直接寫到 <a href={`mailto:${CONTACT}`}>{CONTACT}</a>。</>}
        </p>
      </div>
    </section>
  )
}
