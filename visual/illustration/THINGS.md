# 41 個未來職業：人＋他的東西

> 每個職業一個人、一件東西。東西從那個職業自己的內容挑（優先 `day`，其次 `summary`，最後才是職稱的字面），縮圖時要彼此分得出來。
> 「依據」欄寫出處；只有職稱或沒有 `day` 的，標「職稱」或「隱喻」，代表是我們的解讀，不是內容裡寫的。
> 「顏色」欄是規劃時的預設；實際每一張的外套與東西用什麼色，以 [`prompts.json`](prompts.json) 的 `colors` 為準（量產時為了整頁的平衡重新分配過）。
> 2026-12-03：41 張全部完成（v1 筆刷手勢，Gemini 生圖）。

盤點（2026-12-03，`origin/main` 9da55aa）：未來職業 `content/jobs/` **41**（網站 `/future/` 列出的就是這 41 個，本次範圍）；正在出現的職業 `content/emerging.json` 37（`/emerging/`，本次不做）；百種職業 `content/atlas/occupations.json` 100（`/atlas/`，本次不做）。

| # | 代號 | 職業 | 主題 | 東西 | 依據 | 顏色 |
|---|---|---|---|---|---|---|
| 1 | algorithm-ombudsperson | 演算法申訴官 | trust | 腋下夾著一個大大的暫停鈕盒子 | summary：有權要求系統暫停或修正 | 紅 |
| 2 | decision-interpreter | 機器決策說明員 | trust | 一長條拖到地上的列印單，其中一格被圈起來 | day：調出判斷依據一項一項講、發現一筆資料登錯 | 黃 |
| 3 | field-ai-auditor | AI 現場稽核員 | trust | 肩上扛著三腳架，架頂是一個測試用的感測盒 | day：在長照中心觀察跌倒偵測系統一整天 | 綠 |
| 4 | in-person-witness | 在場證人 | trust | 一顆大印章，印面沾著印泥 | day：晚上在見證紀錄上簽名（台灣的見證用印） | 紅 |
| 5 | likeness-licensing-agent | 聲音與肖像授權經紀人 | trust | 手上舉著一張臉的面具 | summary：管理聲音、臉和風格被 AI 使用的授權 | 藍 |
| 6 | machine-apology-officer | 機器道歉員 | trust | 鞠躬，捧著一盒禮盒 | day：到阿嬤家客廳聽她講兩個小時 | 紅＋黃 |
| 7 | provenance-examiner | 真實性鑑定師 | trust | 一支大放大鏡，對著一張照片 | day：確認一段災區影片的拍攝地點與時間 | 藍 |
| 8 | animal-seat-delegate | 動物席代表 | care | 抱著一隻母雞 | day：在自動化蛋雞場住滿一週 | 黃＋紅 |
| 9 | attention-coach | 注意力教練 | care | 一個大沙漏 | day：放學後一小時不碰手機的練習 | 黃 |
| 10 | care-robot-coordinator | 照護機器人協調員 | care | 身邊跟著一台載著藥盒的圓形小機器人，人的手空著往前扶 | summary：讓照護者把時間留給說話、觸摸和陪伴 | 綠 |
| 11 | career-transition-navigator | 轉職領航員 | care | 扛著一支路標，兩塊箭頭指向不同方向 | summary：找到下一條路 | 藍 |
| 12 | digital-legacy-steward | 數位遺產管家 | care | 一大串鑰匙 | day：關掉社群帳號、決定什麼要留什麼要關（隱喻：帳號＝門） | 黃 |
| 13 | loneliness-prescriber | 孤獨處方師 | care | 拿著一個傳聲筒，線往畫面外延伸到另一個人 | summary：醫師開的處方是「人」（隱喻） | 紅 |
| 14 | room-tuner | 空間調音師 | care | 一支跟人差不多高的音叉 | day：把呼叫鈴調低一個全音 | 藍 |
| 15 | adaptive-soundscape-composer | 聲景作曲家 | culture | 長桿收音麥克風，前端是毛茸茸的防風罩 | day：在車站錄下早晚的人流聲 | 綠 |
| 16 | certified-handmade-maker | 手作認證匠人 | culture | 頭頂扛著一張自己做的木椅 | day：做完一張椅子 | 黃 |
| 17 | cross-field-connector | 跨領域架接師 | culture | 兩塊不同顏色的拼圖，正要拼起來 | summary：把不同領域接起來（隱喻，沒有 day） | 藍＋紅 |
| 18 | flaw-keeper | 瑕疵保留師 | culture | 抱著一張缺了一角的黑膠唱片 | day：留下第三首副歌破掉的高音 | 紅 |
| 19 | generative-world-director | 生成世界導演 | culture | 捧著一個玻璃罩，裡面有一座小小的世界 | summary：為會自己長大的 AI 世界定下規則 | 綠 |
| 20 | human-touch-editor | 人味編輯 | culture | 肩上扛著一支跟手臂一樣長的紅鉛筆 | day：把 AI 寫的品牌故事退回三次、用老闆的原話重寫 | 紅 |
| 21 | idea-miner | 點子挖礦師 | culture | 肩扛十字鎬，手提一桶發亮的石頭 | 職稱（沒有 day） | 黃＋藍 |
| 22 | live-presence-designer | 在場體驗設計師 | culture | 扛著一盞舞台聚光燈，光落在地上 | day：決定燈要在哪一刻全暗 | 黃 |
| 23 | ai-hardware-implanter | AI 硬體植入師 | physical | 肩上一捲電線，一頭接著一顆小馬達 | summary＋圖譜：電子、感測器與馬達，接上程式（沒有 day） | 紅 |
| 24 | circular-materials-detective | 循環材料偵探 | physical | 搬一箱拆下來的電路板與電池 | day：清點一批要汰換的 GPU | 綠 |
| 25 | community-energy-steward | 社區能源管家 | physical | 背著一片太陽能板 | summary：管理太陽能、儲能和用電排程 | 藍 |
| 26 | remote-skills-proxy | 遠端技藝師 | physical | 戴著頭戴顯示器，手上一支有天線的遙控器 | day：從台中操控東京大樓裡的機器人修管線 | 紅 |
| 27 | robot-fleet-mechanic | 機器人整備師 | physical | 扛著一個機器人的輪子，口袋插著扳手 | day：替補貨機器人換輪子 | 藍 |
| 28 | urban-sensor-gardener | 城市感測園丁 | physical | 肩扛長柄修枝剪，剪下的一段樹枝帶著葉子 | day：順手替三棵行道樹修枝 | 綠 |
| 29 | curiosity-coach | 好奇心教練 | learning | 手電筒照進一杯水，杯裡透出藍光 | day：用一杯水和手電筒驗證天空為什麼是藍的 | 藍 |
| 30 | growth-blueprint-teacher | 成長藍圖老師 | learning | 腋下夾著一卷攤開一角的藍圖 | summary：規劃自己的成長藍圖（沒有 day） | 藍 |
| 31 | hands-on-lab-host | 實作工坊主持人 | learning | 提著一個工具箱 | day：帶十個家庭做一台會發聲的小樂器 | 紅 |
| 32 | language-steward | 語言守護人 | learning | 舉著一塊手提小黑板，上面幾筆看不出是什麼字的筆畫 | day：在社區教上班族用台語點菜 | 綠 |
| 33 | robot-class-leader | 機器人班長 | learning | 走在前面，後面三台小機器人排成一排跟著 | summary：在一群機器人裡當小老師（沒有 day） | 黃 |
| 34 | tacit-knowledge-recorder | 手感記錄師 | learning | 抱著一隻木頭手模 | summary：把說不出口的手感記錄下來（隱喻） | 黃 |
| 35 | tech-bd | 科技 BD | learning | 提著公事包，包口拖出一條插頭線 | summary：幫人用科技升級生活與工作（沒有 day） | 藍 |
| 36 | work-redesigner | 工作重設計師 | learning | 抱著一疊重新堆過的積木 | day：把工作拆成四十件事，重組成三種新角色 | 紅＋黃 |
| 37 | civic-jury-member | 公民審議員 | community | 捧著一個票箱，正把選票投進去 | day：投票後寫下理由交給教育局 | 藍 |
| 38 | future-jobs-scout | 未來職業偵察員 | community | 舉著單筒望遠鏡往遠處看 | summary：追蹤正在出現和消失的工作 | 綠 |
| 39 | meaningful-work-designer | 意義設計師 | community | 放著一只風箏 | summary：找到讓自己覺得有意義的事（隱喻） | 紅 |
| 40 | neighbourhood-weaver | 鄰里織網人 | community | 一大團毛線球，線拖在身後 | 職稱「織網」＋day：牽線讓鄰居交換 | 紅 |
| 41 | ritual-designer | 儀式設計師 | community | 抱著一大捲要貼上牆的海報 | day：請老同事每人印一張最後的海報，貼滿整面牆 | 黃 |
| 42 | dream-maker | 造夢師 | culture | 舉著一根指揮棒，棒尖拖出五條彩帶（五種感官） | quote＋summary：統合所有不同的感官，打造一段體驗（隱喻） | 不上色外套＋五色彩帶 |

## 撞題檢查

- 機器人只出現兩次，畫法不同：一台跟在身邊（#10）、三台排成一排（#33）；其他跟機器有關的職業改用零件或工具（輪子、電線、遙控器、電路板）。
- 「文件」只有 #2 的長列印單；其他 trust 的職業各有自己的實物（暫停鈕、三腳架、印章、面具、放大鏡、禮盒）。
- 聲音三個：麥克風長桿（#15）、黑膠唱片（#18）、音叉（#14），輪廓不同。
- 光兩個：舞台聚光燈扛在肩上（#22）、手電筒照一杯水（#29）。
- 跟 moodboard 02 題材相近的只有椅子（#16），內容來自職業自己的 day，姿勢改成頂在頭上。
