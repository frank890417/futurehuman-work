---
order: 101
kind: draft
theme: trust
proposer: draft
added: 2026-11-23
growsFrom: ["paralegal", "customer-service-rep", "social-worker", "loan-officer"]
signals: ["human-escalation-support-agent"]
zh-TW:
  name: "機器決策說明員"
  summary: "當貸款、保險或醫療的決定由 AI 做出，負責用對方聽得懂的話說明為什麼，並幫他提出異議。"
  day: "下午，他接到一位被拒絕貸款的阿姨，把系統的判斷依據調出來，印成長長的一條。他拿著紅筆，一項一項講給她聽。講到一半，他發現一筆資料登錯了，替她把更正送出去。"
  why: "被機器決定的人有權知道理由。說明需要耐心、同理，也需要站在當事人那一邊。"
  illustration: "舉著一長條拖到地上的列印單、其中一行被圈起來的人"
  sceneIllustration: "市場旁的小辦公室：說明員站著，兩手舉起一條拖到地上的長列印紙，其中一行用紅筆圈起來，穿黃圍裙的阿姨坐在塑膠椅上，膝上放著紅色條紋塑膠袋，舉起一張小紙條給他看"
  dayIllustrations:
    - "站在印表機旁、兩手舉起一長條列印紙的人"
    - "和穿黃圍裙的人並肩坐著，用紅筆指著攤在兩人腿上的列印紙的人"
    - "坐在桌前把一張紙放進藍色信封，腳邊捲著一長條列印紙的人"
  situations:
    - "銀行說你的貸款沒過，是電腦決定的。你問櫃台為什麼，沒有人說得出來。"
    - "爸爸住院的理賠被系統退回，通知單上是三頁看不懂的代碼。"
    - "醫院的系統把媽媽的手術排到很後面，你想知道它看了哪些資料。"
  scene: "下午三點，市場旁的小辦公室開著電風扇，門外傳來剁魚的聲音。賣滷味的阿姨坐在塑膠椅上，膝上放著一個裝收據的紅白塑膠袋。說明員把系統的判斷依據印出來，長長一條拖到地上。他拿紅筆，一行一行念給她聽。念到第十二行，他停下來。三年前就繳清的機車貸款，上面還寫著沒繳。阿姨從塑膠袋裡翻出一張繳清證明，他把那一行圈起來。"
  dialogue:
    - { who: "賣滷味的阿姨", line: "銀行說是電腦決定的，問也問不出為什麼。" }
    - { who: "機器決策說明員", line: "我們一行一行看。這一行說，你有一筆貸款沒繳。" }
    - { who: "賣滷味的阿姨", line: "哪有，機車那筆我早就繳完了。" }
    - { who: "機器決策說明員", line: "你有繳清的單子嗎？" }
    - { who: "賣滷味的阿姨", line: "有啦，我什麼都留著。" }
    - { who: "機器決策說明員", line: "那就是資料登錯了。更正我來送，你不用再跑一趟。" }
    - { who: "賣滷味的阿姨", line: "改好了，電腦就會借我？" }
    - { who: "機器決策說明員", line: "不一定。可是它要用對的資料，重新算一次。" }
  worries:
    - "說明員的薪水，常常是做決定的那一方付的。替當事人爭得太用力，明年的合約不一定續得下去。"
    - "印出來的依據有幾十個項目，他每一項都看得懂，卻說不出系統最看重哪一項。"
    - "資料都對的時候，說明換不到改判。他要看著對方的眼睛，說這一次還是借不到。"
  timeline:
    now: "今天，國際勞工組織的研究把授信專員列為最高的第 4 級曝露，提出核准或拒絕的建議、在授權範圍內核貸，評分都很高。客服人員也是高曝露，法務助理是低度曝露，社工師沒有被列為曝露職業。評分最低的任務，授信專員是跟申貸人面談、評估還款能力（但仍然偏高），客服人員是把案件轉給其他單位，社工師是調查虐待與疏忽、保護高風險個案。也已經有人專門在 AI 客服後面，接手需要判斷、或客人要求找真人的案件。"
    emerging: "社區的法律扶助據點開始接這種案子。被系統拒絕貸款或理賠的人帶著通知單來，一位做過授信、也做過社工的志工，陪他把判斷依據一項一項看完。"
    established: "說明員變成一份有證照的工作。用 AI 做決定的銀行、保險公司和醫院，每一次拒絕都要附上印得出來的判斷依據。當事人可以帶著它找一位說明員，費用由做決定的那一方付。"
    after: "等到系統自己就會用白話講理由，說明員的工作變成坐在當事人旁邊，替他問系統沒問的那一句：這一行寫的，真的是你嗎？"
  roots:
    paralegal: "一頁一頁核對文件，把機器寫出來的內容再看一次，找出哪一個字寫錯了。"
    customer-service-rep: "接起一通生氣的電話，先把話聽完，再判斷這件事該轉給哪一個單位。"
    social-worker: "站在當事人那一邊，把他的處境寫成一份別人看得懂的紀錄。"
    loan-officer: "坐在申貸人對面，知道一份還款能力的評估是一欄一欄怎麼算出來的。"
  start:
    - "找一張家裡的帳單或保單，用三句話講給長輩聽，記下他在哪一句皺眉頭。"
    - "下次被一個 App 拒絕，去找它有沒有寫理由，把那段理由抄下來，看看自己讀不讀得懂。"
    - "到社區的社福據點當志工，看別人怎麼陪一個人讀完一份公文。"
    - "學會讀自己的一份信用報告，弄清楚每一欄的資料是從哪裡來的。"
en:
  name: "Machine decision interpreter"
  summary: "When AI makes a call on a loan, insurance claim or treatment, explains the reasons in words the person understands and helps them contest it."
  day: "In the afternoon, he meets a woman whose loan was refused, pulls up the system's reasons and prints them out on one long strip of paper. Red pen in hand, he walks her through them one by one. Halfway down, he finds a data entry error and files a correction for her."
  why: "People decided upon by machines are entitled to reasons. Explaining takes patience and empathy, and someone on the person's side."
  illustration: "A person holding up a long printout that reaches the floor, one line circled"
  sceneIllustration: "A small office beside a market: the interpreter stands holding up a long printout that trails to the floor, one line circled in red, while a woman in a yellow apron sits on a plastic chair with a red striped plastic bag on her lap, holding up a small slip of paper for him to see"
  dayIllustrations:
    - "A person standing by a printer, holding up a long strip of printout with both hands"
    - "A person sitting beside someone in a yellow apron, pointing a red pen at a printout spread across both their laps"
    - "A person at a desk slipping a sheet of paper into a blue envelope, a long printout curled on the floor by their feet"
  situations:
    - "The bank turns down your loan and says the computer decided. Nobody at the counter can tell you why."
    - "Your father's hospital claim comes back rejected, and the letter is three pages of codes."
    - "The hospital's system puts your mother's operation at the back of the queue, and you want to know what it looked at."
  scene: "Three in the afternoon, a small office beside the market, the fan turning and the thud of a cleaver on fish outside. The woman who sells braised snacks sits on a plastic chair with a red-and-white striped bag of receipts on her lap. The interpreter prints out the reasons behind the system's decision, a strip of paper long enough to reach the floor. Red pen in hand, he reads it to her line by line. At line twelve he stops. A scooter loan she paid off three years ago is still listed as unpaid. She digs a paid-in-full slip out of the bag, and he circles the line."
  dialogue:
    - { who: "Braised-snack seller", line: "The bank says the computer decided. Nobody can tell me why." }
    - { who: "Machine decision interpreter", line: "Let's go through it line by line. This one says you have a loan you never paid." }
    - { who: "Braised-snack seller", line: "What? I finished paying off the scooter ages ago." }
    - { who: "Machine decision interpreter", line: "Do you have the slip that says so?" }
    - { who: "Braised-snack seller", line: "Of course. I keep everything." }
    - { who: "Machine decision interpreter", line: "Then the record's wrong. I'll send the correction. You don't need to come back." }
    - { who: "Braised-snack seller", line: "Once it's fixed, the computer will lend me the money?" }
    - { who: "Machine decision interpreter", line: "Not necessarily. But it has to do the sums again with the right numbers." }
  worries:
    - "The interpreter's pay often comes from the side that made the decision. Push too hard for the person in front of you and next year's contract may not be renewed."
    - "The printout lists dozens of factors. He understands every one of them and still can't say which one the system cared about most."
    - "When the data is all correct, explaining doesn't change the answer. He has to look the person in the eye and tell them the loan is still a no."
  timeline:
    now: "Today, the International Labour Organization's research puts credit and loans officers in its highest exposure level, with approval recommendations and approving loans within limits scoring high. Contact centre clerks are highly exposed too, legal associate professionals are low, and social workers are not classed as exposed. The lowest-scoring tasks are interviewing applicants and assessing their ability to repay for loan officers (though still fairly high), dispatching cases to other units for contact centre clerks, and investigating abuse and protecting people at risk for social workers. Some people already work behind AI support, taking over the cases that need judgement or where the customer asks for a person."
    emerging: "Neighbourhood legal aid desks start taking these cases. People turned down for a loan or a claim by a system bring in their letters, and a volunteer who once worked in lending and in social work goes through the reasons with them, item by item."
    established: "Interpreters become a licensed job. Banks, insurers and hospitals that let AI decide must attach printable reasons to every refusal. The person can take them to an interpreter, and the side that made the decision pays the fee."
    after: "Once systems explain themselves in plain words, the interpreter's job becomes sitting beside the person and asking the question the system never asks: is this line really you?"
  roots:
    paralegal: "Checking documents page by page, reading what a machine wrote one more time, and finding the word that's wrong."
    customer-service-rep: "Picking up an angry call, hearing it out first, then judging which department it belongs to."
    social-worker: "Standing on the person's side and writing their situation into a record that others can follow."
    loan-officer: "Sitting across from an applicant and knowing how an assessment of their ability to repay is worked out, column by column."
  start:
    - "Take a bill or insurance policy from home, explain it to an older relative in three sentences, and note where they frown."
    - "Next time an app turns you down, look for the reason it gives, copy it out, and see whether you can follow it."
    - "Volunteer at a community welfare centre and watch how people help someone read an official letter."
    - "Learn to read your own credit report and find out where each line of data comes from."
---
