# 投稿與參與 / Contributing

futurehuman.work 是吳哲宇與 Jenny 的藝術嘗試，記錄 AI 時代人類的工作正在怎麼改變。歡迎一起來寫。

*English below.*

## 可以投稿的四種東西

| 你想做的 | 怎麼投 | 需要什麼 |
|---|---|---|
| **提一個未來職業**（還沒出現、你想像的） | 開一個「提一個未來職業」的 Issue | 名字、這個人一天在做什麼、為什麼還需要人 |
| **回報一個正在出現的職業**（已經真的有人在做） | 開一個「回報正在出現的職業」的 Issue | 至少一個公開出處：徵才頁、公司公告、報告或新聞 |
| **更正資料**（數字錯了、出處失效、翻譯不自然） | 開一個「更正資料」的 Issue | 哪一頁、哪一句、正確的是什麼、依據 |
| **直接改內容** | 開 Pull Request | 照下面「直接改檔案」的格式 |

不會用 GitHub 也沒關係，開 Issue 只要填表單，不用寫程式。開不了 Issue（repo 目前是私人的）或想直接談，寫信到 hello@futurehuman.work。企業刊登職缺的方式在網站的 /for/companies/。

## 收錄的原則

1. **事實要有出處。** 數字、引言、「某公司已經在徵這個職位」這類說法，都要附可以點開的公開來源，網址要指到具體頁面，不要只給首頁。網站會把出處排成論文式的腳註。
2. **想像要標明是想像。** 未來職業是推想，頁面上會寫清楚。不寫成預測，也不放沒有出處的統計數字。
3. **不要放個人資料。** 不寫私人的姓名、聯絡方式、雇主內部資訊。寫到真實的人或公司，要是公開可查的事。
4. **兩種語言。** 每份內容都要有繁體中文（台灣用語）和英文。只會寫一種也可以投，我們會補另一種，補完請你看過。
5. **用 AI 協助可以，請說一聲。** 這個網站本身大量用 AI 協助研究與撰寫，我們不排斥，只希望在投稿裡寫明哪些部分是 AI 起草的，事實部分請自己核對過出處。
6. **引句要是真的。** 引號裡的話一定是本人說過或寫過的，附上時間與出處。

收到之後，哲宇或 Jenny 會看過、可能改寫，收錄時會在職業頁標上提出者的名字（你可以選擇用暱稱或不具名）。

## 直接改檔案（Pull Request）

內容都在 `content/`，不用碰程式：

- **未來職業**：在 `content/jobs/` 新增一個檔，檔名用小寫英文與連字號，例如 `robot-class-leader.md`。格式照現有的檔案，`kind: draft` 表示推想，外部投稿者用 `credit` 寫你想掛的名字：

  ```yaml
  ---
  order: 200
  kind: draft
  theme: care            # trust、care、culture、physical、learning、community 擇一
  credit: 你的名字或暱稱
  added: 2026-12-01
  growsFrom: ["nursing-aide"]   # 可能從哪些舊職業長出來，id 見 content/atlas/occupations.json
  zh-TW:
    name: 職業名稱
    summary: 一兩句：它在做什麼。
    day: 這個人一天在做什麼。
    why: 為什麼這件事還需要人。
    illustration: 插圖畫的是什麼，一句話。
  en:
    name: Job title
    summary: ...
    day: ...
    why: ...
    illustration: What the illustration shows, in one sentence.
  illustrationPending: true      # 還沒有插圖時加這行；維護者補上插圖後拿掉
  sectionsPending: true          # 還沒寫情境、場景、對話、煩惱、時間軸等必備區塊時加這行（規範 content/JOB-SECTIONS.md）
  ---
  ```

- **每個未來職業都要有一張插圖**：一個人帶著一件說出這份工作的東西。規範與做法在 `visual/illustration/SPEC.md`。投稿時不用自己畫：先標 `illustrationPending: true`、`illustration` 兩行可以先不寫，維護者會補上插圖與替代文字。沒有插圖又沒標 `illustrationPending` 的職業，`npm run build` 會失敗。

- **每個未來職業的頁面都有一組必備區塊**：什麼時候會需要這份工作、一個場景、一段想像的對話、這份工作的煩惱、這份工作怎麼長出來（時間軸）、從舊職業帶走什麼、想往這裡走現在可以先練的。欄位、份量和寫法在 `content/JOB-SECTIONS.md`，範例看 `content/jobs/room-tuner.md`。投稿時可以只寫名字、一句話、一天和為什麼，標 `sectionsPending: true`，維護者會一起補完。

- **正在出現的職業**：在 `content/emerging.json` 加一筆，`evidence` 至少一個出處。
- **更正**：直接改對應的檔案，在 Pull Request 說明裡附上依據。

送出前在本機跑一次 `npm run build`。它會檢查兩種語言都有、連結的職業 id 存在、每個職業有插圖（或標了 `illustrationPending`）、每一頁的格式都對。綠了再送。Pull Request 會自動跑同樣的檢查，合併到 `main` 之後兩分鐘內上線。

## 授權

投稿即表示你同意你的投稿以和本站相同的條款授權：文字與資料用 CC BY 4.0，程式碼用 MIT（見 `LICENSE-CONTENT.md` 與 `LICENSE`）。

---

## English

futurehuman.work is an art experiment by Che-Yu Wu and Jenny that records how human work is changing in the AI era. You're welcome to write it with us.

### Four things you can contribute

| What | How | What we need |
|---|---|---|
| **Propose a future job** (imagined, not yet real) | Open a "Propose a future job" issue | A name, what a day in the job looks like, why people are still needed |
| **Report an emerging job** (people already do it) | Open a "Report an emerging job" issue | At least one public source: a job posting, company announcement, report or news story |
| **Correct something** (a wrong number, a dead link, awkward translation) | Open a "Correction" issue | Which page, which sentence, what is correct, and your evidence |
| **Edit content directly** | Open a pull request | Follow the format in "Editing files directly" above |

If you cannot open an issue (the repository is private for now) or would rather talk, write to hello@futurehuman.work. Companies listing a job: see /en/for/companies/ on the site.

### Principles

1. **Facts need sources.** Numbers, quotations and claims like "companies are hiring for this" need a public link to a specific page. The site renders sources as academic-style footnotes.
2. **Label imagination as imagination.** Future jobs are speculation and the site says so. Don't present them as predictions or attach unsourced statistics.
3. **No personal data.** No private names, contact details or confidential employer information. Anything about real people or companies must be publicly verifiable.
4. **Both languages.** Every entry needs Traditional Chinese (Taiwan usage) and English. If you can only write one, send it anyway and we'll add the other for you to check.
5. **AI assistance is fine, just say so.** This site is itself researched and written with heavy AI assistance. Tell us which parts were AI-drafted and check the facts against their sources yourself.
6. **Quotations must be real.** Anything in quotation marks must be something the person actually said or wrote, with date and source.

Che-Yu or Jenny will review, may edit, and will credit you on the job's page (a nickname or no name is fine).

Every future job gets an illustration: one person carrying one thing that says what the job is (spec: `visual/illustration/SPEC.md`). You don't need to draw it. Add `illustrationPending: true` to your file and the maintainers will add the illustration and its alt text; a job with neither fails the build.

Every future job page also has a set of required sections: when you might need one, a scene, an imagined conversation, what people in the job worry about, how the job could take shape (a timeline without years), what it takes from older jobs, and where to start. Fields and guidance are in `content/JOB-SECTIONS.md` (example: `content/jobs/room-tuner.md`). You can send just the name, summary, day and why with `sectionsPending: true`, and the maintainers will help fill in the rest.

Run `npm run build` before sending a pull request. It checks both languages, linked ids, that every job has an illustration (or is marked pending) and every page's markup, and the same checks run automatically on your PR. Merged changes go live within two minutes.

### License

By contributing, you agree that your contribution is licensed under the same terms as the site: CC BY 4.0 for text and data, MIT for code (see `LICENSE-CONTENT.md` and `LICENSE`).
