# 職業插圖規範（v1）

> 每個未來職業一張插圖：**一個人＋他的東西**，粗墨筆刷的手勢線條加上溢出線外的蠟筆色塊。
> v1＝2026-12-03 哲宇定的「筆刷手勢」畫風（他看完三種方向後說「照筆刷手勢量產」）。
> 41 個職業各畫什麼見 [`THINGS.md`](THINGS.md)；每一張實際送出的 prompt 在 [`prompts.json`](prompts.json)；參考圖與「學什麼、不學什麼」見 [`../../refs/README.md`](../../refs/README.md)。

## 一句話

幾筆又粗又快的黑色墨筆畫出一個人（側面、走著或做著那件事），帶著一件說出這份工作的東西；外套和東西是幾塊大膽、溢出線條的蠟筆色。不可愛、不幼稚，有自信。

## 怎麼做出來的（流程）

1. **想東西**：從職業自己的內容挑（下面「東西」一節），寫進 `THINGS.md` 一列。
2. **寫 prompt**：照 `prompts.json` 的 `next` 範本填 `person`（誰：年紀、髮型、穿什麼）、`action`（拿著什麼、怎麼拿）、`colors`（哪一塊上什麼色），寫進 `prompts.json` 的 `jobs`。
3. **生圖**：在 Gemini 網頁版（gemini.google.com）**同一個對話**裡接續生成。同一個對話會沿用前面每一張的筆刷、蠟筆、配色與比例，系列才會像一套；開新對話要先送 `first` 再接。原圖是 2048×2048 的 JPEG，下載原尺寸。
4. **挑圖**：照下面「驗收」一節自己看過；不合格就在同一個對話裡補一句修正重生，不在後製修圖。
5. **處理**：`python3 visual/illustration/process.py <原圖.jpg> <代號>`，產出網站用的四張 WebP 與分享圖用的 PNG（下面「處理」一節）。
6. **替代文字**：`content/jobs/<代號>.md` 兩種語言都加 `illustration`，拿掉 `illustrationPending`。
7. **檢查**：`npm test`（含插圖驗收）與 `npm run build`。

## 畫風（prompt 裡要有的）

- **線**：thick, fast, confident black ink brush strokes，幾乎一筆到底的手勢線，有能量和節奏。
- **色**：loose crayon color blocks that overflow the lines。外套一塊、東西一塊，最多再一塊點綴（例如雞冠、緞帶）。
- **色票**：只用黑、鈷藍（cobalt blue）、暖黃（warm yellow）、朱紅（vermilion）、深綠（deep green）。對應網站的處理見下面「深淺模式」。
- **底**：pure white background，四周大量留白，nothing touches the edges。
- **不准**：五官（no facial features）、文字、字母、數字、商標、地面線、影子、漸層、真實人物、moodboard 裡任何一張的具體人物或構圖。

## 人

- 一張圖只有一個人（照護機器人、小機器人這類「東西」可以是第二個形體）。
- 側面為主，走路為主；朝左朝右混著，整頁看起來要有來有往。
- **多元**：年紀（年輕到年長）、性別、髮型（短捲、馬尾、包頭、光頭、長直髮、白髮、毛帽……）、身形都要分散。整頁不要連續三個同髮型或同外套色。
- 外套色在藍、紅、黃、綠、不上色（白）之間輪流，跟東西的顏色錯開。

## 東西

- **從職業自己的內容挑**：先讀 `day`，找這個人一天裡手上真的拿著、身邊真的帶著的東西；沒有 `day` 才用 `summary`；都沒有才用職稱的字面或隱喻，並在 `THINGS.md` 標出來。
- **要大**：跟上半身差不多大，200px 的卡片縮圖裡一眼認得出來。
- **要分得開**：新增前先看 `THINGS.md`，不跟現有的東西撞輪廓。
- 東西上面也不寫字（黑板、列印單上只畫看不出是什麼字的筆畫）。

## 處理（`process.py`）

1. **置中**：找出畫的範圍，等比縮放進畫布中央 86% 的方框。每張圖的大小與留白一致，不管 Gemini 畫得多大多小。
2. **透明**：對背景色做 unmix（同 GIMP 的 color-to-alpha），白底變透明，蠟筆的顆粒與半透明都保留。
3. **淺色版**：unmix 的結果直接輸出（放在淺底上就是原圖的樣子）。
4. **深色版**：中性的墨（用**飽和度**判斷，不是用亮度：深綠疊色很暗但飽和，不是墨）換成淺墨 `#e3ebe7`（＝網站深色模式的 `--ink`）；有彩度的蠟筆保留顏色、提亮 12%、不透明度 ×1.35，在深底上不發灰。
5. **輸出**：
   - `public/illustrations/jobs/<代號>.light.webp`、`.dark.webp`（800×800）
   - `public/illustrations/jobs/<代號>.light.400.webp`、`.dark.400.webp`（400×400）
   - `visual/illustration/og/<代號>.png`（480×480 深色版，分享圖用；resvg 讀不了 WebP）
   - `visual/illustration/source/<代號>.jpg`（原圖縮成 1024 存檔，`process.py --all` 可以全部重做）
   - WebP 品質 80、透明品質 90。

## 深淺模式與網站上的用法

- `src/components/Illustration.tsx` 放兩張 `<img>`（淺、深），CSS 依 `data-theme` 隱藏另一張。兩張一律 `loading="lazy"`：被 `display:none` 藏起來的那張瀏覽器不會下載（設成 eager 兩張都會下載）。
- `srcset` 給 400w 與 800w，卡片顯示約 200px、職業頁約 340px。
- 用到的地方：職業卡（首頁、`/future/`）、職業頁、分享圖（`scripts/og-images.mjs`）、職業頁的結構化資料（`src/seo.ts` 的 `image`）、`/ai/data/future-jobs.json`（`scripts/ai-layer.mjs`）。

## 驗收

**自動（`npm test`／`npm run build` 會擋）**
- `scripts/check-illustrations.mjs`：每個代號四張齊全、檔名對、尺寸對、有透明通道、大小在上限內（800：250 KB；400：80 KB）、沒有孤兒檔。
- `scripts/build-content.mjs`：每個未來職業都要有插圖，或標 `illustrationPending: true`；有插圖就兩種語言都要有 `illustration` 替代文字；有圖又標 pending 也會擋。

**人眼（每一張都要看過）**
- 沒有五官、沒有字、沒有被裁到的手腳或東西、東西認得出來、只有一個人。
- 深色版在深底上墨線清楚、蠟筆不發灰；淺色版邊緣沒有白邊。
- 放進整頁（`/future/`）看：大小、方向、顏色分布平均，沒有哪一張特別跳。

## 可及性

- `content/jobs/<代號>.md` 兩種語言都要有 `illustration`：一句話寫「畫的是什麼」，例如「抱著一隻大母雞走路的人」。網站拿它當 `alt`。

## 檔案

| 檔案 | 是什麼 |
|---|---|
| `visual/illustration/SPEC.md` | 這份 |
| `visual/illustration/THINGS.md` | 41 個職業各畫什麼、依據、顏色 |
| `visual/illustration/prompts.json` | 範本與每一張實際送出的 prompt |
| `visual/illustration/process.py` | 原圖 → 透明淺深兩版 WebP＋分享圖 PNG |
| `visual/illustration/source/` | 原圖（1024，JPEG），重做用 |
| `visual/illustration/og/` | 分享圖用的深色 PNG（不上網站） |
| `visual/illustration/shoot.mjs` | 截圖工具（1440／390、深淺模式；截之前等所有圖解碼完） |
| `public/illustrations/jobs/` | 網站用的 WebP（產物，不要手改） |
| `public/illustrations/scenes/`、`ui/` | 繪本版面的場景圖、小插圖與手繪零件（草案，見上） |
| `visual/illustration/source/scenes/` | 場景圖與小插圖的原圖 |
| `visual/illustration/source/ui/ornaments.png` | 手繪零件圖的原圖（`process.py --ui` 重做零件用） |
| `scripts/check-illustrations.mjs` | 驗收；測試在 `check-illustrations.test.mjs` |

## 揭露與授權

- 插圖由 Google Gemini 生成，構想、prompt、挑選與後製是我們做的；網站的 `/ai/data/future-jobs.json` 與這份規範都寫明。
- 插圖**不在** `LICENSE-CONTENT.md`（CC BY 4.0）或 `LICENSE`（MIT）的涵蓋範圍內，等哲宇與 Jenny 決定。

## 繪本版面的圖（2026-12-04 起量產）

由來：哲宇 2026-12-04「視覺化的東西太少了，我想要 ui ux 版面都像是繪本的感覺，要很好融入情境」。職業頁寫完必備區塊（`content/JOB-SECTIONS.md`）以後改用繪本版面（`src/components/JobBook.tsx`），多三種圖。哲宇看過樣張後說「每個跨頁都有圖」（2026-12-04），寫完必備區塊的職業都要補齊場景圖與一天的小插圖。

| 種類 | 畫什麼 | 尺寸 | 檔名 | 欄位（替代文字） |
|---|---|---|---|---|
| 場景圖 | 「一個場景」那一刻：做這份工作的人在左、對方在右，場所只用三到五樣東西暗示 | 3:2，1200 與 600 寬 | `scenes/<代號>.{light,dark}[.600].webp` | `sceneIllustration` |
| 一天的小插圖 | 「一天在做什麼」的幾個段落，一張一個動作，最多四張 | 方圖，600 與 300 寬 | `scenes/<代號>.day<n>.{light,dark}[.300].webp` | `dayIllustrations`（張數要等於圖數） |
| 手繪零件 | 蠟筆色塊、外框、波浪線、圓圈，全站共用一套 | 原尺寸 | `ui/{crayon,wave,circle}.webp`、`ui/frame.{light,dark}.webp` | 裝飾，不需要 |

- **人物要跟封面同一個人**：prompt 寫清楚髮型、衣服每一塊的顏色（照 `THINGS.md` 與封面原圖）。沒寫就會換顏色（空間調音師第一版褲子畫成藍色，封面是深綠）。對話與場景文字的「他／她」也要跟封面一致。
- **兩個人以上可以**（封面的「只有一個人」只管封面）。第二個人的衣服用封面沒用到的顏色，分得開。
- **沒有五官、沒有字**照舊。門牌、招牌、螢幕、紙上都只畫看不出是什麼字的筆畫。
- **prompt**：`prompts.json` 的 `picturebook`（`scene_head`＋場景＋`scene_tail`；小插圖 `spot`；零件 `ornaments`）。Gemini 網頁版選 Landscape 3:2 會出 1264×848。接在同一個系列對話裡送，筆刷才一致。
- **處理**：`process.py --scene <原圖> <名字>`（寬圖留白 6%，方圖照職業插圖的 86%），`process.py --ui <零件圖>`（四格切開，色塊、線、圈存成黑色遮罩，CSS 用 `mask-image` 上蠟筆四色 `--cr-*`；外框給 `border-image` 用，出深淺兩張）。原圖留在 `source/scenes/`，`--scene-all` 全部重做。
- **建置**：`scripts/build-content.mjs` 讀 `public/illustrations/scenes/`：四張不齊、有圖沒寫替代文字、小插圖張數跟 `dayIllustrations` 對不上，都會擋。
- **人眼**：場景圖跟封面並排看是不是同一個人；放進整頁（1440 與 390、深淺兩種）看跨頁的圖與文字平衡。

## 演進

- 畫風要改：先在同一個對話（或新對話先送 `first`）做三張樣張，給哲宇看，點頭後改 `first`／`next` 範本、升版本號，再用 `process.py --all` 或整批重生。
- 處理要改（例如深色版的墨色）：改 `process.py`，跑 `--all` 重做全部，`npm test` 綠了再交。
- 每次做完一批，把學到的（哪種 prompt 會出字、哪種東西容易畫錯）寫進 muse-bot 的 `skills/futurehuman-illustration/references/lessons.md`。
