# CLAUDE.md：給在這個 repo 工作的 Claude

這個 repo 由兩個人共用：哲宇（`frank890417`）和 Jenny（`bugnimusic`）。你可能是其中任何一個人的 Claude。先讀 `README.md` 了解專案在做什麼。

## 最重要的一條

**推上 `main` 就是公開上線。** `.github/workflows/deploy.yml` 會把 `site/` 部署到 https://futurehuman.work，一兩分鐘內生效。所以：

- 改完先在本機預覽：`python3 -m http.server 8737 --directory site`，桌面寬度和手機寬度（約 390px）各看一次。
- 小改（錯字、加一個職業）可以直接 commit 到 `main` 再 push。
- 大改（改版面、改結構、新功能）開分支，push 分支後開 Pull Request，請另一個人看過再合進 `main`。
- push 完到 repo 的 Actions 頁看部署有沒有綠燈，再打開 https://futurehuman.work 確認。

## 結構

- `site/` 是網站本體，純 HTML／CSS／JS，沒有建置步驟、沒有套件。只有這個資料夾會公開。
- `docs/` 是協作說明，不會公開。
- 不要把其他檔案放進 `site/`（筆記、錄音、草稿），放進去就會被公開。

## 內容規則

- 語言：繁體中文（台灣用語）。
- 職業清單在 `site/index.html` 的 `<ol class="job-list">`。加一個職業＝複製一個 `<li class="job">`，填名字、一兩句它在做什麼、「提出：」誰。名字還沒定就加 `<span class="tbd">名稱待確認</span>`。
- 〈緣起〉是第三人稱的紀實文字。引號裡的話一定要是本人真的說過的，並標出處與日期。不要替哲宇或 Jenny 編台詞。
- 文字風格：不用分號、不用破折號（——），少用形容詞，多寫具體在做什麼。
- 寫到哲宇、Jenny 以外的真實人物或公司，先問過再寫。

## 不要做的事

- 不要 commit 任何密鑰、token、密碼、`.env`。
- 不要改 `.github/workflows/`、`wrangler.toml`，或 repo 的 secrets 設定，除非哲宇明確要求。
- 不要 force push `main`。
- 不要在網頁加入追蹤碼、第三方廣告或會收集訪客個資的表單，要加先兩個人討論。

## Commit

- 訊息用中文，一句話講改了什麼，例如「加入職業：機器人班長」「緣起第三段改字」。
