// 搜尋結果的類型：先驗權重與顯示順序。建置、測試、瀏覽器共用；顯示的名字在 content/ui.json 的 search.kinds。
// 未來職業是這個網站的主角，權重最高；研究摘錄的標題是整句主張，字多、容易命中，權重最低。
export const KINDS = ['future', 'emerging', 'atlas', 'opening', 'finding', 'page']
export const KIND_WEIGHT = { future: 3.0, emerging: 2.2, atlas: 2.2, page: 1.6, opening: 1.3, finding: 1.0 }
