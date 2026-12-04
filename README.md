# futurehuman.work

未來世界的人類職業：AI 與機器接手大部分工作之後，人類還會長出哪些新的、有趣的工作。

吳哲宇（新媒體藝術家，GitHub `frank890417`）與 Jenny（音樂人，GitHub `bugnimusic`）一起做的藝術嘗試，2026 年 11 月 23 日開始。

- 網站：<https://futurehuman.work>（中文）、<https://futurehuman.work/en/>（English）
- 緣起：首頁的〈緣起〉，整理自 2026-11-23 晚上兩人的對談錄音。

## 想做的事

- 收集「未來的人類職業」：每一個都有名字、在做什麼、誰提出的。
- 近一點的目標：把過去一百種主要職業畫成類似技能樹或族譜的圖，看每一種工作怎麼演化成未來的工作。首頁的「工程師的未來圖譜」是第一個實驗。
- 遠一點的目標：如果很多人來這裡看未來的職業，公司也可能把自己正在出現的職位放上來，網站成為一個找尋未來的地方。
- 希望看完的人帶走的感覺（Jenny，2026-11-23）：「哦，原來我好像還可以往這個方向走耶。」
- 做法：先上線，高速迭代，走一步算一步。

## 改內容（最常做的事）

內容都在 `content/`，不用碰程式：

| 要改什麼 | 改哪裡 |
|---|---|
| 一個職業 | `content/jobs/<英文代號>.md`，一個職業一個檔，中英文都在 frontmatter |
| 加一個職業 | 複製任一個 `content/jobs/*.md`，改檔名（小寫英文、數字、連字號）和內容 |
| 〈緣起〉 | `content/origin.zh-TW.md`、`content/origin.en.md` |
| 介面文字（標題、按鈕、頁尾） | `content/ui.json`，`zh-TW` 和 `en` 兩段要對齊 |
| 工程師的未來圖譜 | `content/engineer-map.json` |
| 人名（提出者） | `content/ui.json` 的 `people` |
| 職缺版 | `content/openings.json`（多半由職缺雷達每週維護，見下方） |

每個職業頁會自動產生在 `/jobs/<代號>/` 與 `/en/jobs/<代號>/`，sitemap 也會自動更新。

## 開發

需要 Node.js 22.12 以上。

```bash
npm install        # 第一次
npm run dev        # 本機預覽 http://localhost:5173 ，改 content/ 或 src/ 存檔就會更新
npm run build      # 完整建置＋部署前閘門，跟 CI 跑的一樣
npm run preview    # 用 Cloudflare 的本機伺服器看建置好的 dist/（含 404、/en/）
```

推上 `main` 就是公開上線，送出前先跑一次 `npm run build`，綠了再推。

## 架構

- **React 19 + Vite 8 + TypeScript**，建置時用 React 的 `renderToString` 把每條路由預渲染成靜態 HTML（搜尋引擎讀得到全文），瀏覽器載入後 hydrate，互動才接上。
- **多語系**：語系設定在 `scripts/build-content.mjs` 的 `LOCALES`。中文在根目錄，英文在 `/en/`，不在前端轉語系。每頁有 canonical、只指向真的存在的頁的 hreflang、x-default、JSON-LD、Open Graph。加一個語言＝`LOCALES` 加一筆＋每份內容補該語言。
- **路由清單只有一份**：`scripts/build-content.mjs` 產生 `src/generated/routes.json`，預渲染、sitemap、部署前閘門都讀它。
- **部署前閘門** `scripts/verify-dist.mjs`：每頁的 lang、單一 h1、canonical、hreflang、JSON-LD、GA4、sitemap 守恆、404 noindex。任一條不過就不部署。
- **分析**：GA4 `G-K1QJH2R9DX`（`src/config.ts`）；自訂事件 `map_select`、`switch_language`，自訂維度 `lang`、`job`、`widget`。Search Console 是網域資源 `sc-domain:futurehuman.work`。

```
content/                內容（中英文）
scripts/
  build-content.mjs     content/ → src/generated/（內容＋路由清單）
  prerender.mjs         每條路由 → dist/**/index.html、404.html、sitemap.xml
  verify-dist.mjs       部署前閘門
src/
  entry-client.tsx      瀏覽器端（hydrate）
  entry-server.tsx      預渲染用
  App.tsx               路由 → 頁面
  content.ts            內容型別與路由解析
  seo.ts                每頁的 <head>
  pages/                Home、JobPage、NotFound
  components/           Layout、Field（首頁線條）、JobCard、EngineerMap（未來圖譜）
  styles.css
public/                 favicon、robots.txt
wrangler.toml           Cloudflare 設定：只公開 dist/，網域 futurehuman.work 與 www
```

## 職缺雷達

Mac Studio 每週四 03:30 自動跑一次（routine `futurehuman-jobradar-weekly`，定義在 muse-bot 的 `memory/system/routines/`）：
1. 建置、用 `scripts/check-openings.mjs` 逐一檢查職缺還開著沒（只有明確截止才標截止，連不上的連續 3 次才請人看）。
2. 找 3 到 8 個新的、真實、現在還開著的職缺，用 `scripts/fetch-logos.mjs` 補新公司的 logo。
3. 資料更新建置綠了直接推 main；網站的改進一週最多開一個 PR，不會自己合併。
4. 週報寫在哲宇的 Obsidian。

手動跑：`npm run check:openings`（只看）、`node scripts/check-openings.mjs --apply`（寫回）、`node scripts/fetch-logos.mjs`（補 logo）。

## 部署

- Cloudflare Workers 靜態資源，Worker 名稱 `futurehuman-work`，網域 futurehuman.work 與 www（寫在 `wrangler.toml`，部署時自動綁定）。找不到的網址回對應語系的 404 頁。
- GitHub Actions（`.github/workflows/deploy.yml`）：推上 `main` → 建置＋閘門 → 部署 → 比對線上 `/` 與 `/en/` 是不是這一版。Pull Request 只跑建置與閘門。
- 部署 token「futurehuman-work GitHub Actions deploy」（2026-11-23 建）只有兩項權限：帳號的 Workers Scripts 寫入、futurehuman.work 的 Workers Routes 寫入。要換掉時在 Cloudflare 後台撤銷再重建，更新 repo secret。
- 網域：Cloudflare Registrar，2026-11-23 註冊，到 2027-11-23，自動續約開啟。

## 投稿與授權

- 歡迎投稿未來職業、回報正在出現的職業、更正或補來源、一般回饋，見 [CONTRIBUTING.md](CONTRIBUTING.md)。GitHub 上有四張投稿表單（`.github/ISSUE_TEMPLATE/`），不用寫程式。網站上的說明在 `/for/contributors/`。
- 程式碼與設定檔：MIT（[LICENSE](LICENSE) 列出資料夾）。文字與資料（`content/`）、插圖（`public/illustrations/`、`visual/illustration/`，由 Google Gemini 生成，構想、prompt、挑選與後製是我們做的）、文件：CC BY 4.0（[LICENSE-CONTENT.md](LICENSE-CONTENT.md)）。公司 logo（`public/logos/`）是各公司的商標，不在授權範圍內。網站名稱與識別保留所有權利。第三方資料依各自條款：國際勞工組織的曝露資料（CC BY 4.0，改作聲明見 LICENSE-CONTENT）、微軟研究院的適用度分數（CC BY 4.0）、美國勞工統計局的就業人數（公共領域）。
