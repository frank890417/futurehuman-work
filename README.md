# futurehuman.work

未來世界的人類職業：AI 與機器接手大部分工作之後，人類還會長出哪些新的、有趣的工作。

吳哲宇（新媒體藝術家，GitHub `frank890417`）與 Jenny（音樂人，GitHub `bugnimusic`）一起做的藝術嘗試，2026 年 11 月 23 日開始。

- 網站：<https://futurehuman.work>
- 緣起：網站首頁的〈緣起〉，整理自 2026-11-23 晚上兩人的對談錄音。

## 想做的事

- 收集「未來的人類職業」：每一個都有名字、在做什麼、誰提出的。
- 近一點的目標：把過去一百種主要職業畫成類似技能樹或族譜的圖，看每一種工作怎麼演化成未來的工作。
- 遠一點的目標：如果很多人來這裡看未來的職業，公司也可能把自己正在出現的職位放上來，網站成為一個找尋未來的地方。
- 希望看完的人帶走的感覺（Jenny，2026-11-23）：「哦，原來我好像還可以往這個方向走耶。」
- 做法：先上線，高速迭代，走一步算一步。

## 結構

```
site/              網站本體（純 HTML／CSS／JS，沒有建置步驟），只有這個資料夾會公開
  index.html       首頁：標題、緣起、職業清單
  style.css
  field.js         首頁上方的線條動態
docs/              協作說明（不會公開）
wrangler.toml      Cloudflare 部署設定（只公開 site/）
.github/workflows/deploy.yml   推上 main 就部署
```

## 怎麼更新網站

1. 改 `site/` 裡的檔案。
2. 本機預覽：`python3 -m http.server 8737 --directory site`，打開 <http://localhost:8737>。
3. `git commit` 然後 `git push` 到 `main`，GitHub Actions 會在一兩分鐘內部署到 futurehuman.work。部署狀態看 repo 的 Actions 頁。

推上 `main` 就是公開上線，送出前先在本機看過一次。

## 部署

- Cloudflare Workers 靜態資源，Worker 名稱 `futurehuman-work`，網域 futurehuman.work 與 www（都寫在 `wrangler.toml`，部署時自動綁定）。
- GitHub Actions 用 repo secrets `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`，wrangler 版本釘在 workflow 裡。
- 部署 token「futurehuman-work GitHub Actions deploy」（2026-11-23 建）只有兩項權限：帳號的 Workers Scripts 寫入、futurehuman.work 的 Workers Routes 寫入。要換掉時在 Cloudflare 後台撤銷再重建，更新 repo secret。
- 網域：Cloudflare Registrar，2026-11-23 註冊，到 2027-11-23，自動續約開啟。
