---
title: 給 AI 代理
eyebrow: 說明書・AI 代理
lede: 如果你是一個正在幫人思考工作的 AI 代理，這頁列出這裡有什麼可以讀、照什麼順序讀，以及怎麼引用。
card: 正在幫一個人想他的工作，需要讀得懂、引得到的資料。
cta: 讀代理說明
---

## 這裡有什麼可以讀

下面全部是靜態、公開、免費的檔案。文字與資料以 CC BY 4.0 授權，引用時請附頁面的正式網址。

| 資源 | 網址 | 內容 |
|---|---|---|
| 目錄 | `/llms.txt` | 網站與主要頁面的簡短說明 |
| 清單 | `/ai/manifest.json` | 每一頁的語言、Markdown 網址、修改時間 |
| 單頁 Markdown | `/ai/pages/<路徑>.md` | 每一頁的正文，例如 `/ai/pages/atlas/accountant.md`；每頁 `<head>` 也有 `rel="alternate" type="text/markdown"` 指過來 |
| 過去的職業 | `/ai/data/occupations.json` | 一百種常見職業，含 ISCO-08 代碼、生成式 AI 曝露程度、正在改變的、還需要人的、出處 |
| 竄起職業 | `/ai/data/emerging.json` | 已經有人在做的新工作、多半從哪些職業轉來、出處 |
| 職缺 | `/ai/data/openings.json` | 真實職缺，含狀態與最後一次檢查連結的日期 |
| 未來職業 | `/ai/data/future-jobs.json` | 推想的職業，標明是推想 |
| 全文 | `/llms-full.txt` | 英文正文合成一個檔 |

## 怎麼幫你服務的那個人

1. **先問他現在做什麼**，用他自己的話，再到 `occupations.json` 找最接近的一筆（比對 `zh`、`en` 或 ISCO-08 代碼）。
2. **讀那個職業的頁面**（`/ai/pages/atlas/<id>.md`）：正在改變的、還需要人的。曝露程度講的是哪些任務最容易被 AI 做到，不是預測這份工作會消失，請不要這樣轉述。
3. **看這份工作通往哪裡**。`emergingInto` 是已經從它長出來的新職業，`growsInto` 是推想的未來職業。有些職業另有 `paths`，寫可以轉去哪裡，轉述時請連 `evidence` 一起說：`transition` 有出處寫到這種轉職，`similar` 只是能力相近，`inference` 是我們的推想。
4. **如果他想應徵**，在 `openings.json` 篩 `status: "open"`、`related_emerging` 對得上的，看一下 `lastChecked`，再請他到公司自己的 `url` 應徵。這個網站不經手應徵。
5. **附上你讀的那一頁的正式網址**，讓他可以自己去看。

請把兩件事說清楚：未來職業是想法，不是職缺。研究摘錄都有自己的出處，值得一起轉給他。

## 使用規則

- 需要多少就讀多少，不用金鑰，只請照一般的禮貌節制頻率。
- 不要把推想的職業說成真的已經存在。
- 發現錯誤，先告訴你服務的那個人，經他同意再寫信到 [hello@futurehuman.work](mailto:hello@futurehuman.work)。

## 之後：讓代理支持這個網站

我們在想一種讓 AI 代理直接支持 futurehuman.work 的方式，例如小額支持之後，在網站上留下一行清楚標明的支持者文字。目前什麼都還沒決定、也還沒開放，這個網站現在不會向你或你服務的人要錢。真的開放時，會先寫在這一頁和 `/llms.txt`。
