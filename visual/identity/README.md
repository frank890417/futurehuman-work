# futurehuman.work 識別系統

這個資料夾放識別系統的工作檔：方向樣張、色票驗收、截圖。網站本體（`src/`、`public/`）還沒有改，選定方向之後才動。

- R1 方向樣張：[`2026-11-24-r1-directions.html`](2026-11-24-r1-directions.html)（直接用瀏覽器打開，`?still` 動畫畫完成狀態，`?only=A` 只看一個方向，`?theme=dark` 只看一個模式）
- 截圖：`shots/`（`r1-full.png` 整頁、`r1-A…D.png` 各方向、`r1-390-*.png` 手機寬、`current-*.png` 2026-11-24 線上現況）
- 色票來源：`r1/palettes.mjs` → `node visual/identity/r1/audit.mjs`（寫出 `tokens-r1-A…D.json` 並驗收）→ `node visual/identity/r1/build.mjs`（產生樣張頁）

## 現有識別資產清點（2026-11-24，commit c4318aa）

| 資產 | 在哪 | 現況 | 建議 |
|---|---|---|---|
| 頂欄標準字 | `src/components/Layout.tsx` `.brand` | 純文字 `futurehuman.work`，字體是 `--mono`（系統等寬字：Mac 上是 SF Mono 或 Menlo），13px | **改**。換成選定方向的標準字外框 SVG，配標誌 |
| 頁尾外框標準字 | `Layout.tsx` `.foot-mark`、`styles.css` | `futurehuman.work` 用 `--sans` 800、透明填色加 1px `--line-2` 描邊，字級到 132px，`aria-hidden` | **保留做法，換字**。大字外框是網站少數有記憶點的收尾，換成定案標準字的外框 SVG。描邊對底 1.96:1（深色）、1.78:1（淺色），它是裝飾，不算文字對比失敗 |
| favicon | `public/favicon.svg` | 一個 #c2410c 的空心圓（stroke 3），兩個模式都是淺色模式的赭紅 | **改**。用選定方向的 16 px 凍結版，SVG 內用 `prefers-color-scheme` 分深淺 |
| 色彩 token | `src/styles.css` `:root` 兩段 | 深色（預設）暖近黑 #121110 加橘 #f07a3c，淺色米白 #f4f1ea 加赭紅 #c2410c。元件一律讀變數，這個結構很好 | **保留結構，改值與角色**。見下方色彩驗收 |
| 字體 | `styles.css` `--serif`、`--sans`、`--mono` | 宣告 Noto Serif TC 為內文，但**建置結果沒有任何 `@font-face` 或 Google Fonts**，實際顯示的是系統字（Mac 宋體、Windows 新細明體） | **改**。選定後真的載入（自架子集或 Google Fonts），字體檔與 OFL 放 `visual/identity/fonts/` |
| Jenny 的紅色 glitch | `src/components/Field.tsx`（PR #1，commit 501c520） | 首頁線條場裡，線條隨機閃成紅色發光線並錯位。顏色 `--field-glitch` #ff2438（深）、#e81030（淺），只存在動畫裡 | **保留**。這是 Jenny 加進來的第一個視覺資產。四個方向各自寫了它的位置：A、B 留在首頁線條場，C 升為唯一的訊號色，D 變成印章紅 |
| 首頁線條場 | `Field.tsx` | 很多細線往右上流，6% 的線是橘色，偶爾分岔 | **保留**。改顏色跟著新色票走 |
| 族譜的視覺語言 | `src/pages/TreePage.tsx`、`styles.css` `.tree-*` | 放射狀：左半圈百種舊職業（九大類，大類弧加編號）、右半圈竄起與未來職業，血緣是穿過中心的三次貝茲曲線，滑過亮起祖先與後代。中心一層橘色放射漸層光暈 | **保留並升格**。網站最有自己樣子的圖，A 方向直接拿它當標誌。光暈建議拿掉（漸層） |
| 曝露程度色階 | `styles.css` `--lv-high/medium/low/minimal/none` | 四個色相（橘、金、青綠、藍灰）＋無資料。徽章上是寫死的白字 | **改**。換成單一色相四階，每階定字色，見下方 |
| 其他版面文法 | `styles.css` | 1px 細線格（`gap: 1px` 加線色底）、膠囊按鈕（999px 圓角）、等寬字編號 | 細線格**保留**（很乾淨）。膠囊依方向決定 |
| theme-color、og:image | `src/seo.ts` | `theme-color` 寫死淺色紙色 #f4f1ea（預設卻是深色），沒有 og:image | **改**。theme-color 分兩個模式，定案後做 og:image |

外部的 Drive 原檔、設計師稿：這個專案 2026-11-23 才開始，沒有設計師參與過，repo 以外沒有找（沒有可查的位置）。

## 現況色彩驗收

`tokens-current.json` 取 `src/styles.css` 的**宣告值**（沒有從畫面取樣驗證，`current-*.png` 只是參照）。`--lv-*` 依序 minimal→high 當序列色驗，`--lv-none` 是無資料，不在序列裡。`badge-text` 是 `.badge`、`.seg` 寫死的 #fff。

```
node /Users/cheyuwu/Projects/muse-bot/tools/brand-color/tokens-audit.mjs visual/identity/tokens-current.json --pairs all
```

結果：exit 1，14 項 FAIL。分成三類：

**1. 真的文字對比不足（6 項）**

| 模式 | 配對 | 對比 | 門檻 |
|---|---|---|---|
| 深色 | 白字 on `--lv-high` #f07a3c | 2.78:1 | 4.5 |
| 深色 | 白字 on `--lv-medium` #d6a84a | 2.20:1 | 4.5 |
| 深色 | 白字 on `--lv-low` #6fa59a | 2.79:1 | 4.5 |
| 深色 | 白字 on `--lv-minimal` #5f7d8f | 4.36:1 | 4.5 |
| 淺色 | 白字 on `--lv-medium` #b7791f | 3.64:1 | 4.5 |
| 淺色 | `--lv-low` #3f7f73 當字色（`.op-status.open`、`.st-growing`） | 4.14:1 | 4.5 |

**2. 結構問題：曝露程度沒有排成序列色（每個模式 3 項，共 6 項）**

| 模式 | 單一色相 | 明度順序 | 相鄰明度差 |
|---|---|---|---|
| 深色 | 色相跨 171°（FAIL） | L＝0.573, 0.681, 0.756, 0.705，最高那階反而變暗（FAIL） | 中→高 ΔL 0.051（FAIL） |
| 淺色 | 色相跨 163°（FAIL） | L＝0.512, 0.55, 0.626, 0.553（FAIL） | 極低→低 ΔL 0.038（FAIL） |

淺端對底兩個模式都過（4.33:1、3.23:1）。

**3. 裝飾線（2 項）**：`--line-2` on 底（1.96:1、1.78:1），這是頁尾外框標準字的描邊，`aria-hidden` 的裝飾，記下來但不算文字失敗。

**其他通過的**：主文、次要字、橘色在兩種底上都過 4.5:1（淺色模式赭紅 4.59:1，剛好過）。

**角色衝突（腳本驗不出來，讀 CSS 看到的）**

- 橘 #f07a3c 同時是：品牌色 `--accent`（連結底線、眉標、編號、按鈕外框）、曝露最高 `--lv-high`、族譜與演化圖的未來職業節點、竄起職業頁的「正在消失」（`.st-fading`）。
- 青綠 #6fa59a 同時是：曝露低 `--lv-low`、竄起職業節點與曲線、「正在成長」（`.st-growing`）、職缺「開放中」（`.op-status.open`）。
- 所以族譜上一個橘點可能是「曝露高的舊職業」也可能是「未來職業」，只能靠左右半圈分。

## R1 四個方向的色彩驗收

每個方向兩個模式各一組 token（surface×2、ink×3、rule×2、brand、signal、曝露四階＋每階字色、無資料），`node visual/identity/r1/audit.mjs` 跑 `tokens-audit --pairs all`：

| 方向 | 結果 | 通過項 | 曝露四階 |
|---|---|---|---|
| A 血緣 | PASS，exit 0 | 36 | 藍灰單一色相 |
| B 五線 | PASS，exit 0 | 30 | 鈷藍單一色相 |
| C 干擾 | PASS，exit 0 | 32 | 灰階（帶一點暖色相） |
| D 工作單 | PASS，exit 0 | 34 | 複寫紙藍單一色相 |

驗了：每個墨色對兩種底、每階曝露色上的字色、品牌或訊號色當字時的對比、曝露四階的單一色相、明度順序、相鄰 ΔL ≥ 0.06、淺端對底 ≥ 2:1。節點種類（舊、竄起、未來、選中）用形狀加顏色分，沒有當類別色跑。

## R1 首選

A 血緣（理由寫在樣張頁最上面）。決定留給哲宇和 Jenny。

## 怎麼驗的

- 截圖全部用 headless Chrome（`--virtual-time-budget`、`?still`）。390 寬的截圖是把頁面放進 390px 的 iframe 再截（headless 視窗本身不會窄到 390），有截 A 深色、B 深色、C 深色、D 淺色、頁首與首選區。
- 字體：在頁面上跑 `document.fonts.check()`，十個字體（含 Noto Sans TC 300／900、Noto Serif TC 600、霞鶩文楷 TC 700）都回 true，確定沒有退回系統字。
- 動畫：A 的曲線生長與 C 的線條場在不加 `?still` 時有跑，C 的 glitch 閃爍沒有剛好截到一幀。

## 還沒做的

- Obsidian 紀錄（muse-identity §0 要求決定與截圖寫 Obsidian）：這一輪只准寫 `visual/identity/`，沒有寫。
- 字體只用 Google Fonts CSS 試聽，沒有下載字體檔，沒有轉外框。
- 色票值是 token 宣告值。樣張頁的渲染結果只用眼睛看過截圖，沒有逐色取樣核對。
- 頁首樣張的數字（100／37／41／180）抄自 2026-11-24 線上族譜頁，之後內容變動要更新。
- 「Windows 會顯示新細明體」是照 `--serif` 的 fallback 順序推的，沒有在 Windows 上看過。
