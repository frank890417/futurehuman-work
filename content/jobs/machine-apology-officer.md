---
order: 132
kind: draft
theme: trust
proposer: jenny-claude
added: 2026-11-23
growsFrom: ["customer-service-rep", "social-worker", "insurance-agent"]
signals: ["human-escalation-support-agent"]
zh-TW:
  name: "機器道歉員"
  summary: "AI 出錯傷到人的時候，親自到對方面前聽對方說完，並把補救做到底。"
  day: "上午，他搭車去找一位保險理賠被系統誤刪的阿嬤，在她家客廳坐下來，聽她講了兩個小時。回到公司，他一筆一筆往上追，追到補發的款項送出去。一個月後，他再打電話問阿嬤，錢收到了沒。"
  why: "機器說對不起，沒有人會覺得自己真的被道歉了。"
  illustration: "捧著一盒禮盒深深鞠躬的人"
  situations:
    - "爸爸的理賠被系統弄丟了，客服只回一句很抱歉，案子就結了。"
    - "導航把阿公帶進一條封起來的山路，車子卡了一整晚，公司只寄來一張折價券。"
    - "學校的系統把孩子誤判成作弊，後來改回來了，孩子到現在還不敢交作業。"
  scene: "上午十點，阿嬤家的客廳開著電風扇，神明桌上的紅色小燈亮著。機器道歉員把一盒水果放在茶几上，在塑膠椅坐下，雙手放在膝蓋上。阿嬤從她摔斷腿那天講起，講到住院、開刀，講到理賠的錢一直沒來，只好跟兒子借。系統寄來的簡訊只有一行：造成不便，敬請見諒。她把手機推到他面前。他沒有解釋，打開筆記本，把她借錢的日期寫下來。"
  dialogue:
    - { who: "阿嬤", line: "電腦寄一封簡訊說歹勢，就沒了。" }
    - { who: "機器道歉員", line: "我今天來聽你講，從頭講沒關係。" }
    - { who: "阿嬤", line: "講了，錢就會來嗎？" }
    - { who: "機器道歉員", line: "我回去會一筆一筆追，追到錢出來為止。" }
    - { who: "阿嬤", line: "上次那個也這樣說。" }
    - { who: "機器道歉員", line: "所以我把電話留給你。一個月後，換我打給你。" }
    - { who: "阿嬤", line: "那你要記得喔。" }
    - { who: "機器道歉員", line: "我寫在這裡了，你看。" }
  worries:
    - "他每天替一個自己沒寫過的系統道歉。寫那個系統的人，他一個也沒見過。"
    - "公司要他道歉，法務卻提醒他不能承認錯。哪一句話會被拿去打官司，他要先想好。"
    - "一天聽兩三個人各講兩個小時，回到家什麼話都不想說。別人的委屈裝滿了，自己的就沒地方放。"
    - "補救做到底，有時候要拖一年。公司覺得賠了錢就能結案，他覺得還沒有。"
  timeline:
    now: "今天，國際勞工組織的研究把客服人員和保險業務員都列為高曝露，處理帳單與付款、解說保單條款，評分都很高，沒有把社工師列為曝露職業。評分最低的任務，社工師是調查虐待與疏忽、保護高風險個案，需要人親自到場與承擔責任，客服人員是把案件轉給其他單位，保險業務員是為大型或特殊案件協商保險合約。也已經有人專門在 AI 客服後面，接手需要判斷、或客人要求找真人的案件。"
    emerging: "有保險公司的系統一次誤刪了一整批理賠，客服電話整天響不停。公司找來一位做過社工的資深客服，請他一戶一戶上門，先聽，再追。"
    established: "道歉員變成公司裡獨立的職位，直接向董事會報告，不歸寫系統的部門管。他上門帶著一張補救進度單，每一格都要有負責的人簽名，跑完最後一格才能結案。"
    after: "等到系統出錯會自己補發、自己發通知，道歉員的工作變成去找沒收到通知的人。不會用手機的、搬了家的、氣到不想再接電話的，他帶著一盒水果去按門鈴。"
  roots:
    customer-service-rep: "電話那頭的人罵完，先說一聲我在聽，再把案子轉到真的能處理的單位。"
    social-worker: "親自走進一個人的家坐下來，把這件事的責任扛到自己身上。"
    insurance-agent: "遇到特殊的案子，知道怎麼跟公司一條一條談，把該賠的錢談出來。"
  start:
    - "下次跟人道歉，先不解釋，把對方的話聽完，再說你會怎麼補。"
    - "打一次客服專線，記下你從哪一句話開始覺得被敷衍。"
    - "陪家裡長輩辦一次理賠或退費，從頭跟到錢入帳。"
    - "找一封公司寄來的道歉信，改寫成你自己願意收到的樣子。"
en:
  name: "Machine apology officer"
  summary: "When an AI hurts someone, goes to them in person, hears them out and sees the fix through to the end."
  day: "In the morning, he takes the train to visit an elderly woman whose insurance claim a system wrongly deleted, sits down in her living room and listens to her for two hours. Back at the office, he chases it up step by step until the payment goes out again. A month later, he calls her to check it arrived."
  why: "When a machine says sorry, nobody feels apologised to."
  illustration: "A person bowing deeply, holding a gift box"
  situations:
    - "Your father's insurance claim was lost by a system, customer service replied with one line of sorry, and the case was closed."
    - "The satnav sent your grandfather up a closed mountain road, the car was stuck all night, and the company sent a discount voucher."
    - "The school's system wrongly flagged your child for cheating. It was put right, but the child is still afraid to hand in homework."
  scene: "Ten in the morning, Grandma's living room, the fan turning and the little red lamp glowing on the family altar. The machine apology officer sets a box of fruit on the coffee table, sits down on a plastic chair and rests his hands on his knees. Grandma starts from the day she broke her leg. The hospital, the operation, the claim money that never came, the loan she had to ask her son for. The text from the system is one line long: sorry for any inconvenience. She pushes her phone towards him. He doesn't explain. He opens his notebook and writes down the date she borrowed the money."
  dialogue:
    - { who: "Grandma", line: "The computer sent a text saying sorry, and that was that." }
    - { who: "Machine apology officer", line: "I'm here today to listen. Start from the beginning if you like." }
    - { who: "Grandma", line: "And if I talk, the money comes?" }
    - { who: "Machine apology officer", line: "I'll go back and chase every step until the money goes out." }
    - { who: "Grandma", line: "The last one said that too." }
    - { who: "Machine apology officer", line: "That's why I'm leaving you my number. In a month, I'll be the one who calls." }
    - { who: "Grandma", line: "Mind you remember." }
    - { who: "Machine apology officer", line: "I've written it here. Look." }
  worries:
    - "Every day he apologises for a system he didn't build. He has never met a single person who wrote it."
    - "The company wants him to apologise, and the legal team reminds him not to admit fault. He has to think ahead about which words could end up in a lawsuit."
    - "He listens to two or three people a day for two hours each, and at home he doesn't want to say a word. Once he is full of other people's grievances, there's no room left for his own."
    - "Seeing a fix through can drag on for a year. The company thinks paying out closes the case. He doesn't."
  timeline:
    now: "Today, the International Labour Organization's research rates contact centre clerks and insurance representatives as highly exposed, with handling payments and explaining policy terms scoring high, and does not class social workers as exposed. The lowest-scoring tasks are investigating abuse and protecting people at risk for social workers, which need someone present and accountable, dispatching cases to other units for contact centre clerks, and negotiating contracts for large or unusual risks for insurance representatives. Some people already work behind AI support, taking over the cases that need judgement or where the customer asks for a person."
    emerging: "An insurer's system wrongly deletes a whole batch of claims at once, and the customer service phones ring all day. The company brings in a senior agent who used to be a social worker and asks him to visit each household, listen first, then chase."
    established: "Apology officers become a separate post inside companies, reporting straight to the board and outside the department that builds the systems. He arrives with a repair checklist, every box needs the signature of someone responsible, and the case closes only when the last box is signed."
    after: "Once systems pay back and send notices by themselves when they go wrong, the apology officer's job becomes finding the people who never got the notice. People without smartphones, people who moved, people too angry to pick up the phone again. He takes a box of fruit and rings their doorbell."
  roots:
    customer-service-rep: "Letting the caller finish shouting, saying I'm listening, then passing the case to the unit that can actually deal with it."
    social-worker: "Going into someone's home in person, sitting down, and taking the responsibility on himself."
    insurance-agent: "Knowing how to go through an unusual case with the company clause by clause and negotiate out the money that's owed."
  start:
    - "Next time you apologise to someone, don't explain first. Hear them out, then say how you'll put it right."
    - "Call a customer service line once and note the sentence where you started feeling brushed off."
    - "Help an older relative with an insurance claim or refund and follow it all the way until the money arrives."
    - "Take an apology letter a company sent you and rewrite it as one you'd actually want to receive."
---
