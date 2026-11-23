# CLAUDE.md：給在這個 repo 工作的 Claude

這個 repo 由兩個人共用：哲宇（`frank890417`）和 Jenny（`bugnimusic`）。你可能是其中任何一個人的 Claude。先讀 `README.md`（專案在做什麼、內容放哪、架構），再讀 `ROADMAP.md`（終極目標、現在在哪一階段、下一步做什麼）。

## 最重要的一條

**推上 `main` 就是公開上線。** GitHub Actions 會建置、跑部署前閘門、部署到 https://futurehuman.work ，大約兩分鐘生效。所以：

- 改完先跑 `npm run build`。它會檢查內容格式、型別、每一頁的 SEO 標記，綠了才推。
- 用 `npm run dev` 在本機看，桌面寬度和手機寬度（約 390px）各看一次，中文和 `/en/` 都看。
- 小改（錯字、加一個職業、改一句話）可以直接 commit 到 `main` 再 push。
- 大改（版面、結構、新頁面、新功能）開分支、開 Pull Request，CI 會先跑建置與閘門，請另一個人看過再合進 `main`。
- push 完到 repo 的 Actions 頁看綠燈，再打開網站確認。

## 內容規則

- 內容都在 `content/`（對照表在 README）。改內容不需要碰 `src/`。
- **每一份內容都要有中文（zh-TW）和英文（en）兩個版本。** 只寫一種語言，建置會失敗。英文要自然，不要逐字翻。
- 職業檔名只用小寫英文、數字、連字號，例如 `robot-class-leader.md`。名字還沒定就在 frontmatter 加 `namePending: true`。
- 〈緣起〉是第三人稱的紀實文字。引號裡的話一定要是本人真的說過的，並標出處與日期。不要替哲宇或 Jenny 編台詞。
- 中文用台灣用語，不用分號、不用破折號，少用形容詞，多寫具體在做什麼。
- 寫到哲宇、Jenny 以外的真實人物或公司，先問過再寫。
- 「工程師的未來圖譜」是推測實驗，頁面上已經講明。改它的時候維持這個說明，不要寫成預測或放統計數字。

- 外部投稿的收錄原則在 `CONTRIBUTING.md`：事實要有出處、想像要標明、不放個人資料、兩種語言、用 AI 協助要註明、引句要是真的。外部投稿者用職業檔的 `credit` 欄掛名。
- 用到外部資料一律附論文式腳註（報告寫 `[^研究摘錄id]`，其他頁用 `numberSources`），不要只放一個連結。改到國際勞工組織的曝露資料時，保留 `LICENSE-CONTENT.md` 要求的改作聲明。

- `content/openings.json` 由 Mac Studio 的職缺雷達每週四維護（新增職缺、標截止、補 logo）。要手動加職缺可以，每筆都要打開原始頁確認還開著，填 `domain`（公司官網網域）後跑 `node scripts/fetch-logos.mjs`。公司 logo 是商標，只用來標示公司。

## 程式規則

- React 19 + Vite 8 + TypeScript，建置時預渲染。頁面是靜態 HTML，互動元件在瀏覽器 hydrate。
- 只能在瀏覽器跑的東西（`window`、`document`、canvas、量尺寸）放進 `useEffect`，不然預渲染會壞或出現 hydration 錯誤。
- 加新頁面：在 `scripts/build-content.mjs` 的路由清單加，sitemap、hreflang、閘門會自動跟上。不要另外手寫路由。
- 加新語言：`LOCALES` 加一筆，`content/` 每份內容補上那個語言。
- 不要在前端轉語系（例如偵測瀏覽器語言自動跳轉），會讓 Google 讀錯 canonical。

## 不要做的事

- 不要 commit 任何密鑰、token、密碼、`.env`。
- 不要改 `.github/workflows/`、`wrangler.toml`、`src/config.ts` 的 GA 編號，或 repo 的 secrets，除非哲宇明確要求。
- 不要 force push `main`。
- 不要加新的追蹤碼、廣告，或會收集訪客個資的表單。要加先兩個人討論。

## Commit

- 訊息用中文，一句話講改了什麼，例如「加入職業：機器人班長」「緣起第三段改字」「圖譜加入新節點：系統考古學家」。
