import { EMERGING, FINDINGS, JOBS, OCCUPATIONS, OPENINGS, REPORT, localePath, origin, ui, type LocaleCode } from '../content'
import { Field } from '../components/Field'
import { JobCard } from '../components/JobCard'
import { EngineerMap } from '../components/EngineerMap'
import { JobSearch } from '../components/JobSearch'
import { Procession } from '../components/Procession'
import { Card, CardGrid, CardLink, SectionHead } from '../components/Card'
import { IlPic } from '../components/IlPic'
import { GuideCards } from './GuidePage'

// 首頁照職業頁的繪本標準排（content/JOB-SECTIONS.md「版面」、src/components/JobBook.tsx）：
// 頁首走路的隊伍不動；下面每一段換成一種繪本的形狀：說明書是手繪圈裡的編號，段落之間是手繪波浪，
// 「一個場景」是場景圖加場景文字的跨頁（圖只放在自己的職業旁邊並連過去），「繼續往下看」是蠟筆行李牌。
// 樣式在 styles.css 的「首頁的繪本版面」那一段，只在 main.home-book 底下生效，別頁不受影響。

// 「一個場景」：已經寫完、有場景圖的職業。對談長出來的排前面，其餘照編號；第一個攤開成跨頁，後面六個排成一列小圖
function Scenes({ l }: { l: LocaleCode }) {
  const u = ui(l)
  const jobs = JOBS.filter(j => j.sceneIl && !j.sectionsPending && j.i18n[l].scene)
    .sort((a, b) => (a.kind === b.kind ? a.order - b.order : a.kind === 'conversation' ? -1 : 1))
    .slice(0, 7)
  if (!jobs.length) return null
  return (
    <section className="hb-scenes" aria-labelledby="scene-title">
      <h2 id="scene-title">{u.pages.future.scene}</h2>
      <CardGrid className="hb-shelf">
        {jobs.map((j, i) => {
          const t = j.i18n[l]
          return (
            <Card key={j.slug} className={i === 0 ? 'hb-scene is-open' : 'hb-scene'}>
              <IlPic il={j.sceneIl!} alt={t.sceneIllustration || ''} wide className="hb-scene-pic"
                sizes={i === 0 ? '(max-width: 900px) 100vw, 760px' : '(max-width: 600px) 50vw, (max-width: 1000px) 33vw, 400px'} />
              <div className="hb-scene-page">
                <h3><CardLink href={localePath(l, `/jobs/${j.slug}/`)}>{t.name}<span aria-hidden="true"> →</span></CardLink></h3>
                {i === 0 && <>
                  <p className="hb-scene-text">{t.scene}</p>
                  <p className="hb-scene-note">{u.homeSceneNote}</p>
                </>}
              </div>
            </Card>
          )
        })}
      </CardGrid>
    </section>
  )
}

export function Home({ l }: { l: LocaleCode }) {
  const u = ui(l), o = origin(l)
  return (
    <>
      <header className="hero hero-walk">
        <Field />
        <div className="hero-head">
          <p className="eyebrow">futurehuman.work</p>
          <h1>{u.heroTitleLines.map((line, i) => <span key={i}>{line}<br /></span>)}</h1>
          <p className="lede">{u.heroLede}</p>
          <p className="byline">{u.byline}</p>
        </div>
        <div className="hero-tools">
          <JobSearch l={l} id="hero-search" />
          <nav className="hero-doors" aria-label={l === 'en' ? 'Where to start' : '從哪裡開始'}>
            <a href={localePath(l, '/tree/')}>{l === 'en' ? 'The family tree of work' : '看職業全圖譜'}<span aria-hidden="true">→</span></a>
            <a href={localePath(l, '/future/')}>{l === 'en' ? 'Future jobs' : '看未來職業'}<span aria-hidden="true">→</span></a>
            <a href={localePath(l, '/openings/')}>{l === 'en' ? 'Hiring now' : '正在徵人的新工作'}<span aria-hidden="true">→</span></a>
          </nav>
        </div>
        <Procession l={l} />
      </header>
      <main className="home-book">
        <GuideCards l={l} title={l === 'en' ? 'Who this is for' : '這裡是給誰的'} lede={l === 'en' ? 'A short guide for each kind of visitor: what you can find here and what you can do with it.' : '每一種來到這裡的人，各有一份說明書：這裡有什麼給你、你可以怎麼用。'} />
        <article className="essay" id="origin">
          <h2>{o.title}</h2>
          <div dangerouslySetInnerHTML={{ __html: o.html }} />
          {o.note && <p className="note">{o.note}</p>}
        </article>
        <EngineerMap l={l} />
        <section className="jobs" id="jobs">
          <SectionHead title={u.jobsTitle} lede={u.jobsLede} />
          <CardGrid ordered className="job-list">{JOBS.filter(j => j.kind === 'conversation').map(j => <JobCard key={j.slug} job={j} l={l} />)}</CardGrid>
        </section>
        <Scenes l={l} />
        <section className="hb-explore" aria-labelledby="explore-title">
          <h2 id="explore-title">{u.explore.title}</h2>
          <CardGrid className="hb-doors">
            {([['tree', JOBS.reduce((n, j) => n + j.growsFrom.length, 0) + EMERGING.reduce((n, e) => n + (e.fromOccupations || []).length, 0)], ['atlas', OCCUPATIONS.length], ['emerging', EMERGING.length], ['openings', OPENINGS.filter(o => o.status === 'open').length], ['future', JOBS.length], ['report', REPORT[l] ? FINDINGS.length : 0]] as const)
              .filter(([, n]) => n > 0)
              .map(([k, n]) => (
                <Card key={k} className="hb-door">
                  <p className="hb-n">{n}<small>{u.explore.unit[k]}</small></p>
                  <h3><CardLink href={localePath(l, `/${k}/`)}><span className="hb-tag">{u.nav[k]}</span></CardLink></h3>
                  <p>{u.explore[k]}</p>
                </Card>
              ))}
          </CardGrid>
        </section>
      </main>
    </>
  )
}
