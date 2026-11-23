---
title: 被碰到，和被取代之間
subtitle: 整理 2023 到 2026 年的公開研究，看 AI 時代的工作正在怎麼改變
---

## 為什麼寫這份報告

2026 年 11 月 23 日晚上，吳哲宇和 Jenny 用十四分鐘聊這個網站為什麼要做。兩個人都說自己的工作「被 AI 碰到了」，一個是用程式畫畫，一個是做音樂。這份報告想把「被碰到」這件事放回數字裡看：被碰到的有多少人、是哪些人、碰到之後發生了什麼，又有哪些事情還沒有人知道。

資料來自國際勞工組織、世界經濟論壇、史丹佛、耶魯、Anthropic、OpenAI、微軟研究院、國際貨幣基金組織、Indeed、CISAC、英國作家協會，以及台灣的 104 人力銀行與數位發展部，共 40 筆摘錄，每一筆都附出處與限制。研究與初稿由 AI 協助完成，數字逐筆對過原始文件，仍歡迎指正。

## 一、曝露很廣，但很淺

國際勞工組織 2025 年更新的指數估計，全球每四個工作者就有一個（24%），做的工作有一部分落在生成式 AI 做得到的範圍。落在最高曝露等級的只有 3.3%[^ilo-global-exposure-one-in-four]。OpenAI 與賓州大學的研究也得到相似的形狀：美國約八成工作者至少有一成任務會受影響，一半以上任務受影響的約一成九[^eloundou-gpts-task-exposure]。Indeed 分析了兩千九百項職缺技能，能被「完全取代」的只有 1%[^indeed-skills-transformation]。

{{chart:exposure-100}}

這些數字描述的是技術上的可能，沒有一個是失業預測。一份工作由很多件事組成，AI 拿走其中幾件，剩下的還在，工作的樣子會變。國際勞工組織的說法是，最可能發生的是工作內容轉型[^ilo-global-exposure-one-in-four]。

不同機構的數字不能直接相比。國際貨幣基金組織說全球近四成就業曝露於 AI，它的 AI 定義比國際勞工組織的生成式 AI 寬[^imf-ai-exposure-40-percent]。兩邊同意的是，越富裕的國家曝露越多：高所得國家 34%，低所得國家 11%[^ilo-exposure-by-income]。

{{chart:exposure-income}}

{{findings:exposure}}

## 二、最先感覺到的，是剛要踏進職場的人

整體看，勞動市場還很平靜。耶魯預算實驗室發現，ChatGPT 推出近三年後，美國職業結構的變動只比網際網路普及初期快大約一個百分點，曝露程度和失業之間看不出關聯[^yale-occupational-mix-modest]。

壓力集中在梯子的第一階。史丹佛的研究用 ADP 薪資資料追到 2026 年 6 月：在曝露最高的職業裡，22 到 25 歲工作者的就業比同齡、曝露較低者的成長軌跡低了 19%，資深工作者沒有這個落差[^canaries-young-workers-19pct-gap]。美國 22 到 25 歲的軟體開發人員，比 2022 年高峰少了將近兩成[^aiindex-young-software-developers]。Anthropic 也發現，年輕人進入高曝露職業的求職成功率比 2022 年低約 14%[^anthropic-job-finding-rate-young]。

{{chart:young-workers}}

這個落差來自「少找新人」，不是「多裁舊人」[^canaries-substitution-vs-complement]。研究者自己也提醒，這是描述性結果，控制教育程度後差距會縮小，有一部分在生成式 AI 出現前就開始了[^canaries-young-workers-19pct-gap]。

{{findings:young-workers}}

## 三、怎麼用，比曝露多少更重要

史丹佛的同一份研究把職業分成兩種：AI 主要拿來替代人做事的，和主要拿來幫人做事的。年輕人就業下滑集中在前者，後者的就業持平甚至上升[^canaries-substitution-vs-complement]。

人們怎麼用 AI，本身還在擺盪。Anthropic 的資料顯示，2025 年 8 月使用者把整件事交給 AI 的對話一度多過一起做的對話[^anthropic-automation-exceeds-augmentation-2025]，到 11 月又反過來，增強型回到 52%[^anthropic-augmentation-rebound-nov-2025]。

{{chart:aug-auto}}

在 OpenAI 的 GDPval 評測裡，專家認為最好的模型有將近一半的成果比得上資深專業人士，可是把審查和重做的時間算進去，速度只快了約 1.4 倍[^gdpval-expert-parity]。一份美國全國調查則顯示，生成式 AI 平均替所有工作者省下總工時的 1.4%[^stlfed-time-savings]。

{{chart:capability-gap}}

能力很強，省下來的時間卻還不多。中間那段距離，是人在檢查、修改、決定要不要相信。

{{chart:task-split}}

{{findings:augmentation}}

## 四、被碰到最多的，是辦公室裡的工作

國際勞工組織的指數裡，文書工作的曝露最高[^ilo-clerical-highest-professional-rising]。全球女性就業有 4.7% 落在最高曝露等級，男性是 2.4%，高所得國家的差距更大，因為女性在文書工作中的比例較高[^ilo-gender-gap-gradient4]。Anthropic 的美國資料也顯示，曝露最高的四分之一工作者，女性比例高 16 個百分點，平均收入高 47%[^anthropic-exposed-workers-profile]。

{{chart:gender}}

世界經濟論壇調查的雇主預期，到 2030 年減少最多的是收銀員、售票員、行政助理這類文書與秘書工作，郵務人員、銀行櫃員與資料輸入人員衰退最快[^wef-fastest-declining-clerical]。四成雇主預期在 AI 能接手的地方縮減人力[^wef-employers-reduce-workforce-ai]。這些都是雇主的預期，不是已經發生的結果。

{{findings:gender,displacement}}

## 五、創作者：語言和影像先感覺到

微軟研究院分析二十萬筆 Copilot 對話，口譯與翻譯人員是 AI 適用度最高的職業[^msr-translators-top-applicability]。英國作家協會 2024 年的調查裡，36% 的翻譯者和 26% 的插畫家說已經因為生成式 AI 失去工作[^soa-translators-illustrators-lost-work]。一個大型接案平台在 ChatGPT 推出後，受影響最大的自由工作者月收入少了 5.2%，影像工具推出後，設計類接案者也出現類似的變化[^hui-freelancers-earnings]。

{{chart:creators-lost-work}}

音樂受到的影響還多半停在推估。CISAC 委託的研究估計，到 2028 年音樂創作者有 24% 的收入面臨風險，配音與字幕的翻譯者高達 56%[^cisac-music-av-revenue-risk]。這是產業團體委託、以「沒有生成式 AI」為比較基準的推估，可以當成警訊，還不是量到的結果。

{{chart:creators-at-risk}}

這一節和網站的兩位作者最近。Jenny 在上一份工作被要求用 Suno 產音樂，吳哲宇覺得用程式畫畫已經不難了。數字還在路上，他們的經驗先到了。

{{findings:creative}}

## 六、歷史說新工作會出現，只是很慢

麻省理工學院的 Autor 等人發現，2018 年美國約六成的就業，屬於 1940 年還不存在的職稱[^autor-new-work-60pct]。新工作會長出來，而且數量可觀，只是那是七十八年累積出來的。網際網路浪潮期間，美國六年內的職業結構變動最多約 7%[^yale-internet-era-7pp]。

{{chart:new-work-history}}

世界經濟論壇推估 2025 到 2030 年會創造 1 億 7000 萬個工作、取代 9200 萬個[^wef-170m-created-net-78m]，但這涵蓋科技、綠色轉型與人口變化，只算 AI 的話是創造 1100 萬、取代 900 萬[^wef-ai-jobs-11m-created-9m-displaced]。成長最多的絕對數量，反而是農場工人和外送司機這類第一線工作。Autor 的研究也提醒，幫人做得更多的技術會帶來新工作，替代人的技術會讓新工作出現得更慢[^autor-new-work-60pct]。

{{findings:history,creation,skills}}

## 七、台灣：用得多、找人多，但還沒有人在量衝擊

104 人力銀行 2025 年的調查裡，53% 的在職者用過生成式 AI，八年級後高達八成，四、五年級只有兩成二[^tw-104-genai-usage-generations]。2025 年 11 月，台灣 AI 相關的工作機會有 9.9 萬個，一年成長 38%，業務銷售成為第二大職類[^tw-104-ai-job-openings]。數位發展部推估資訊服務業 2026 年要新增約 3750 名 AI 人才，也注意到企業越來越常用培訓現有員工取代增聘[^tw-moda-ai-talent-demand]。

{{chart:taiwan-generations}}

這次沒有找到國發會、勞動部或主計總處對各職業 AI 曝露程度或就業衝擊的官方估計[^tw-ai-diffusion-28pct]。台灣的資料描述的是誰在用、誰在找人，還沒有回答誰的工作正在改變。

{{findings:taiwan}}

## 八、對照這裡的一百種職業

這個網站收錄了一百種過去最常見的職業，依國際勞工組織 2025 年的職業層級資料標上曝露程度[^ilo-global-exposure-one-in-four]。一百種裡有 19 種落在高曝露，7 種中度，8 種低度，66 種極低或沒有曝露。高曝露的 19 種幾乎都在辦公桌前：九種事務支援人員裡有八種，像資料輸入員、銀行櫃員、秘書與客服人員，專業人員裡則是軟體與網頁工程師、會計師、金融分析師、翻譯、記者、作家與行銷企劃。農林漁牧、技藝、機械操作與基層勞力這四大類的三十六種職業，沒有一種是高曝露。

{{chart:exposure-by-group}}

有兩種職業的曝露程度，和第五節的市場感受對不上。國際勞工組織沒有把插畫家和音樂人列為曝露職業，英國的調查卻有約四分之一的插畫家說已經失去工作[^soa-translators-illustrators-lost-work]，CISAC 也推估音樂創作者有 24% 的收入面臨風險[^cisac-music-av-revenue-risk]。任務評分量的是 AI 做得到什麼，市場量的是有沒有人願意付錢請人來做，兩把尺量的是不同的東西。

選一個職業，看它正在改變的部分和仍然需要人的部分。每一種職業也有自己的頁面，連到它可能長成的未來工作。

{{lookup}}

## 九、這對我們代表什麼

把這些研究放在一起，可以先說五件事。被碰到不等於被取代，工作會變成另一個樣子。最先受影響的是新人進門的那扇門。AI 在一份工作裡是替人做事還是幫人做事，比曝露多少更重要。辦公室裡的語言與文書工作、翻譯與插畫，是最早感覺到的地方。新工作一定會長出來，速度可能比人需要的慢。

還不知道的事更多：年輕人的落差有多少是 AI 造成的、創作者的收入會掉多少、台灣的工作正在怎麼變。這個網站接下來要做的，就是把正在出現的工作一個一個記下來，在「百種職業」裡看舊工作怎麼長出新工作，在「未來職業」裡推想還沒出現的那些。

錄音的最後，Jenny 說希望看完的人會想：「哦，原來我好像還可以往這個方向走耶。」這份報告的數字，是為了讓那個方向看得清楚一點。
