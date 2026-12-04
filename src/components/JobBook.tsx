import { EMERGING, OCCUPATIONS, STAGES, localePath, occName, personName, ui, type IlSet, type Job, type LocaleCode } from '../content'
import { JobEvolution } from './EvolutionGraph'
import { JobIllustration } from './Illustration'

// 職業頁的繪本版面（樣張 2026-12-04，只給寫完必備區塊的職業；還沒寫完的照舊，見 JobPage）。
// 區塊與順序照 content/JOB-SECTIONS.md，每一段換成一種繪本的形狀：
// 封面 → 題詞（對談原句）→ 編號的情境 → 跨頁（場景圖＋場景文字）→ 對話泡泡 → 一天（有小插圖就排一排）→
// 煩惱便條 → 為什麼還需要人（大字＋筆刷底線）→ 時間小路 → 行李牌（從舊職業帶走什麼）→ 演化圖譜 → 筆記本（起步）。
// 筆刷、蠟筆的質感來自 public/illustrations/ui/ 的手繪零件（process.py --ui），用 CSS 遮罩上色，深淺模式共用。
// 文字一律是 HTML，不烤進圖裡。

function Pic({ il, alt, wide, className = '' }: { il: IlSet; alt: string; wide?: boolean; className?: string }) {
  const [w, h, small, big] = wide ? [1200, 800, 600, 1200] : [600, 600, 300, 600]
  const sizes = wide ? '(max-width: 900px) 100vw, 640px' : '(max-width: 700px) 30vw, 200px'
  const img = (theme: 'light' | 'dark') => (
    <img className={`il-${theme}`} src={theme === 'light' ? il.light : il.dark} alt={alt} width={w} height={h}
      srcSet={`${theme === 'light' ? il.lightSm : il.darkSm} ${small}w, ${theme === 'light' ? il.light : il.dark} ${big}w`} sizes={sizes}
      loading="lazy" decoding="async" />
  )
  return <span className={`il ${className}`}>{img('light')}{img('dark')}</span>
}

const COLORS = ['yellow', 'red', 'blue', 'green'] as const

// 「一天」切成幾拍：中文以。？為界，英文以句點、問號後的空白為界
export function dayBeats(s: string, l: LocaleCode): string[] {
  return s.split(l === 'en' ? /(?<=[.?!])\s+/ : /(?<=[。？])/).map(x => x.trim()).filter(Boolean)
}

export function JobBook({ l, job }: { l: LocaleCode; job: Job }) {
  const u = ui(l), p = u.pages.future
  const t = job.i18n[l]
  const signals = job.signals.map(id => EMERGING.find(e => e.id === id)!).filter(Boolean)
  const sep = l === 'en' ? ', ' : '、'
  const colon = l === 'en' ? ': ' : '：'
  return (
    <div className="book">
      <header className="bk-cover">
        <JobIllustration job={job} l={l} className="il-page bk-cover-il" />
        <div className="bk-cover-text">
          <h1>{t.name}{job.namePending && <span className="tbd">{u.namePending}</span>}</h1>
          <p className="job-summary">{t.summary}</p>
        </div>
      </header>

      {job.quote && <figure className="bk-epigraph">
        <figcaption className="bk-label">{p.quote}</figcaption>
        <blockquote lang={l === 'en' ? 'en' : 'zh-Hant'}><p>{job.quote[l]}</p></blockquote>
        <p className="bk-epigraph-who">{personName(job.quote.who, l)}{l === 'en' ? `, conversation recorded ${job.quote.date} (at ${job.quote.at}), translated from Mandarin` : `，${job.quote.date} 對談錄音 ${job.quote.at}`}</p>
      </figure>}

      <p className="job-imagined">{job.kind === 'conversation' ? p.imaginedConversation : p.imagined}</p>

      {t.situations && <section className="bk-when">
        <h2 className="bk-label">{p.situations}</h2>
        <ol>{t.situations.map((x, i) => <li key={i} style={{ ['--c' as string]: `var(--cr-${COLORS[i % 4]})` }}><span className="bk-num" aria-hidden="true">{i + 1}</span><p>{x}</p></li>)}</ol>
      </section>}

      {t.scene && <section className={`bk-spread${job.sceneIl ? ' has-pic' : ''}`}>
        {job.sceneIl && <Pic il={job.sceneIl} alt={t.sceneIllustration || ''} wide className="bk-scene-pic" />}
        <div className="bk-page">
          <h2 className="bk-label">{p.scene}</h2>
          <p className="bk-scene-text">{t.scene}</p>
        </div>
      </section>}

      {t.dialogue && <section className="bk-talk">
        <h2 className="bk-label">{p.dialogue}</h2>
        <ol>{t.dialogue.map((d, i) => {
          const me = d.who === t.name
          return <li key={i} className={me ? 'me' : 'them'}>
            <span className="bk-who">{d.who}</span>
            <p className="bk-bubble">{d.line}<svg className="bk-tail" viewBox="0 0 28 22" aria-hidden="true"><path d="M2 1 C 8 8, 10 14, 6 21 C 13 15, 20 9, 26 1" /></svg></p>
          </li>
        })}</ol>
      </section>}

      {t.day && <section className={`bk-day${job.dayIls.length ? ' has-pics' : ''}`}>
        <h2 className="bk-label">{p.day}</h2>
        {(() => {
          // 句數等於小插圖張數：一句放在一張圖下面（繪本的「三張小插圖下面的字」，WRITING.md）；對不上就照舊排一段
          const steps = dayBeats(t.day, l)
          if (job.dayIls.length > 1 && steps.length === job.dayIls.length) return <ol className="bk-strip bk-steps">{job.dayIls.map((il, i) => <li key={i}><Pic il={il} alt={t.dayIllustrations?.[i] || ''} className="bk-spot" /><p>{steps[i]}</p></li>)}</ol>
          return <>{job.dayIls.length > 0 && <div className="bk-strip">{job.dayIls.map((il, i) => <Pic key={i} il={il} alt={t.dayIllustrations?.[i] || ''} className="bk-spot" />)}</div>}
            <p>{t.day}</p></>
        })()}
      </section>}

      {t.worries && <section className="bk-worries">
        <h2 className="bk-label">{p.worries}</h2>
        <ul>{t.worries.map((x, i) => <li key={i} style={{ ['--c' as string]: `var(--cr-${COLORS[(i + 1) % 4]})`, ['--r' as string]: `${[-1.6, 1.2, -0.8, 1.8][i % 4]}deg` }}>{x}</li>)}</ul>
      </section>}

      {t.why && <section className="bk-why">
        <h2 className="bk-label">{p.why}</h2>
        <p>{t.why}</p>
      </section>}

      {t.timeline && <section className="bk-path">
        <h2 className="bk-label">{p.timeline}</h2>
        <ol>
          {STAGES.map((s, i) => <li key={s} className={`st-${s}`} style={{ ['--c' as string]: i === 0 ? 'var(--accent)' : `var(--cr-${COLORS[i % 4]})` }}>
            <span className="bk-stop" aria-hidden="true" />
            <p className="bk-stage">{p.stages[s]}</p>
            <p>{t.timeline![s]}</p>
            {s === 'now' && signals.length > 0 && <p className="jt-signals">{p.signals}{colon}{signals.map((e, k) => <span key={e.id}>{k > 0 && sep}<a href={localePath(l, `/emerging/${e.id}/`)}>{l === 'en' ? e.en : e.zh}</a></span>)}</p>}
          </li>)}
        </ol>
      </section>}

      {t.roots && job.growsFrom.length > 0 && <section className="bk-roots">
        <h2 className="bk-label">{p.roots}</h2>
        <ul>{job.growsFrom.map((id, i) => {
          const o = OCCUPATIONS.find(x => x.id === id)!
          return <li key={id} style={{ ['--c' as string]: `var(--cr-${COLORS[(i + 3) % 4]})` }}><a className="bk-tag" href={localePath(l, `/atlas/${id}/`)}>{occName(o, l)}</a><span>{t.roots![id]}</span></li>
        })}</ul>
      </section>}
      <JobEvolution l={l} slug={job.slug} />

      {t.start && <section className="bk-start">
        <h2 className="bk-label">{p.start}</h2>
        <ul className="bk-notebook">{t.start.map((x, i) => <li key={i}><span className="bk-check" aria-hidden="true" />{x}</li>)}</ul>
      </section>}
    </div>
  )
}
