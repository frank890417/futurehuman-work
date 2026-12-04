---
order: 102
kind: draft
theme: trust
proposer: draft
added: 2026-11-23
growsFrom: ["lawyer", "office-clerk", "accountant"]
signals: ["ai-bias-auditor", "ai-governance-specialist"]
zh-TW:
  name: "演算法申訴官"
  summary: "在政府與企業裡獨立受理民眾對自動化決策的申訴，有權要求系統暫停或修正。"
  day: "上午，她攤開一件社福補助被系統自動刪除的案子，一頁一頁審。下午，她約談承辦單位，要求他們公開系統的判斷規則。晚上，她把這件事寫進一份給議會的季報。"
  why: "規模越大的系統，出錯時傷到的人越多。需要一個不屬於系統本身、能說「停」的人。"
  illustration: "抱著一個有大暫停鈕的箱子走路的人"
  sceneIllustration: "拉上窗簾的會議室：申訴官站在長桌邊，把一張紙推過桌面，穿朱紅開襟衫的承辦員坐在筆電後面攤開雙手，投影幕上是幾個用線連起來的藍色方塊，桌尾放著一個有暫停鈕的黃盒子"
  dayIllustrations:
    - "站在檔案櫃旁、拉開抽屜，一頁一頁翻著厚卷宗的人"
    - "坐在桌邊、指著投影幕上的方塊圖，對面坐著穿朱紅開襟衫的人"
    - "晚上在檯燈下的桌前、在一本厚報告上寫字的人"
  situations:
    - "家裡每個月的補助突然停了，打電話去問，對方說是系統判斷的，他們也改不了。"
    - "應徵了二十家公司，每一家都在第一關就把你刷掉，你懷疑是同一套篩選系統。"
    - "社區裡好幾戶人家同一個月收到停發通知，大家都不知道該去找誰。"
  scene: "下午兩點，承辦單位的會議室拉上窗簾，投影幕上開著系統的後台。申訴官把一張電費單放在桌上，是一位獨居阿伯的。他家裡的製氧機二十四小時開著，電費是隔壁的三倍。系統看到電費這麼高，判斷他家裡有人在做生意，上個月自動停了他的補助。承辦員說，規則是廠商寫的，他們也看不到。申訴官把電費單推過去，請他們今天先把這條規則停下來。"
  dialogue:
    - { who: "承辦員", line: "規則是廠商寫的，我們這邊也看不到。" }
    - { who: "演算法申訴官", line: "那你們怎麼知道它刪對了？" }
    - { who: "承辦員", line: "它刪掉的人，大部分真的有收入。" }
    - { who: "演算法申訴官", line: "大部分。那這位阿伯呢？" }
    - { who: "承辦員", line: "他電費很高，系統以為他家在做生意。" }
    - { who: "演算法申訴官", line: "那是製氧機。這條規則今天先停，下週把廠商的規則拿來給我看。" }
    - { who: "承辦員", line: "停了，其他案子都要人工審，我們人不夠。" }
    - { who: "演算法申訴官", line: "我知道。人不夠這件事，我也會寫進季報。" }
  worries:
    - "她有權叫系統停下來。可是停一天，就有一整疊案子要退回人工審，承辦員要加班到半夜。"
    - "她查的是政府和公司的系統，薪水也是從那裡來的。她要讓兩邊都相信，她不是任何一邊的人。"
    - "規則公開以後，民眾看得懂了，想鑽漏洞的人也看得懂了，會照著規則把資料填得剛剛好。"
    - "季報送到議會，常常只有一兩位議員翻開。案子寫得再清楚，規則要不要改，還是別人決定。"
  timeline:
    now: "今天，國際勞工組織的研究把一般事務員列為最高的第 4 級曝露，打字校對、核對數字、寫例行報告，評分都很高。會計師是高曝露，律師的曝露度很低。評分最低的任務，會計師是查核帳目、調查舞弊，需要專業判斷和簽名負責，律師是擔任檢察官、上法庭為當事人辯護。也已經有人以獨立第三方的身分，檢查招募等決策用的 AI 工具是否對特定族群不公平，並出具稽核報告，也有人在組織裡盤點用了哪些 AI、評估風險。"
    emerging: "有議會接到很多民眾抱怨補助被刪，承辦員也說不出原因。議會從做過稽核和法律扶助的人裡找了一位，給她一間小辦公室和一支專線，專門收這種申訴。"
    established: "申訴官變成政府和大公司都要設的職位，任期固定，薪水由議會編列，不歸她查的單位管。她要求系統暫停，被查的單位要在幾天內給她書面回覆。"
    after: "等到每一套系統都附上公開的規則，申訴官的工作變成去找沒有人來申訴的地方。被刪掉的人越安靜，她越要去敲門。"
  roots:
    lawyer: "把一個人的遭遇整理成論點，站在他旁邊，說給有權改變的人聽。"
    office-clerk: "一張一張核對數字和單據，知道一份例行報告裡，哪一行最容易抄錯。"
    accountant: "查到帳和單據對不上的那一筆，在報告上簽自己的名字負責。"
  start:
    - "找一份家裡收過的公家通知，圈出它寫「依規定」的地方，去查那條規定到底寫什麼。"
    - "陪一位長輩打一次申訴專線，記下電話轉了幾次、最後是誰接的。"
    - "讀一段議會的質詢紀錄，看議員怎麼一句一句問出答案。"
    - "把一件複雜的事寫成一頁，拿給一個不知道這件事的人看，請他講回給你聽。"
en:
  name: "Algorithm ombudsperson"
  summary: "Independently handles public complaints about automated decisions inside government and companies, with the power to pause or correct a system."
  day: "In the morning, she opens the file on a welfare payment that a system cut automatically and reviews it page by page. In the afternoon, she interviews the agency and requires them to disclose the system's rules. In the evening, she writes it up in a quarterly report to parliament."
  why: "The larger the system, the more people one error hurts. Someone outside the system needs the authority to say stop."
  illustration: "A person walking with a box with a big pause button in their arms"
  sceneIllustration: "A meeting room with the curtains drawn: the ombudsperson stands at the long table and slides a sheet of paper across it, while the caseworker in a vermilion cardigan sits behind a laptop with both hands open; the projector screen shows a few blue boxes joined by lines, and a yellow box with a pause button sits at the end of the table"
  dayIllustrations:
    - "A person standing at a filing cabinet with a drawer pulled out, turning the pages of a thick file"
    - "A person at a table pointing at a diagram of boxes on a projector screen, someone in a vermilion cardigan sitting across the table"
    - "A person at a desk under a lamp in the evening, writing in a thick report"
  situations:
    - "Your family's monthly benefit suddenly stops, and when you call, they say the system decided and they can't change it."
    - "You apply to twenty companies and every one rejects you at the first round, and you suspect they all use the same screening system."
    - "Several households in your neighbourhood get stop notices in the same month, and nobody knows who to turn to."
  scene: "Two in the afternoon, a meeting room at the agency, curtains drawn, the back end of the system up on the projector screen. The ombudsperson lays an electricity bill on the table. It belongs to an old man who lives alone. His oxygen machine runs day and night, and his bill is three times his neighbour's. Seeing a bill that high, the system decided someone in his home was running a business, and last month it stopped his payment. The caseworker says the rules were written by the vendor and they can't see them either. The ombudsperson slides the bill across and asks them to switch that rule off today."
  dialogue:
    - { who: "Caseworker", line: "The vendor wrote the rules. We can't see them either." }
    - { who: "Algorithm ombudsperson", line: "Then how do you know it cut the right people?" }
    - { who: "Caseworker", line: "Most of the people it cuts really do have income." }
    - { who: "Algorithm ombudsperson", line: "Most. What about this man?" }
    - { who: "Caseworker", line: "His electricity bill is high. The system thought he was running a business from home." }
    - { who: "Algorithm ombudsperson", line: "It's an oxygen machine. Switch that rule off today, and bring me the vendor's rules next week." }
    - { who: "Caseworker", line: "If we switch it off, every other case has to be checked by hand. We don't have the staff." }
    - { who: "Algorithm ombudsperson", line: "I know. That goes in the quarterly report too." }
  worries:
    - "She has the power to stop a system. But one day stopped means a stack of cases goes back to be checked by hand, and the caseworkers stay until midnight."
    - "The systems she investigates belong to government and companies, and so does the money that pays her. She has to make both sides believe she belongs to neither."
    - "Once the rules are public, people can understand them, and so can the ones looking for loopholes, who fill in their forms to fit the rules exactly."
    - "The quarterly report reaches parliament, and often only one or two members open it. However clearly she writes a case up, someone else decides whether the rule changes."
  timeline:
    now: "Today, the International Labour Organization's research puts general office clerks in its highest exposure level, with typing and proofreading, checking figures and routine reports all scoring high. Accountants are highly exposed and lawyers minimally exposed. The lowest-scoring tasks are auditing accounts and investigating fraud for accountants, which need professional judgement and a signature, and acting as prosecutor and pleading cases in court for lawyers. Some people already act as independent third parties, testing AI tools used in hiring and similar decisions for unfair impact on particular groups and issuing audit reports, and others inventory an organisation's AI use and assess the risks."
    emerging: "A parliament receives complaint after complaint about cut benefits, and the caseworkers can't explain them. It picks someone who has worked in auditing and legal aid, gives her a small office and a phone line, and sends her every complaint of this kind."
    established: "Ombudspeople become a post every government body and large company must have, with a fixed term and a salary set by parliament, outside the control of the bodies they investigate. When she asks for a system to be paused, the body under review has a few days to reply in writing."
    after: "Once every system comes with public rules, the ombudsperson's job becomes finding the places where nobody complains. The quieter the people who were cut, the more she knocks on doors."
  roots:
    lawyer: "Turning what happened to someone into an argument, and standing beside them to make it to the people who can change things."
    office-clerk: "Checking figures and receipts one by one, and knowing which line of a routine report is most often copied wrong."
    accountant: "Finding the entry where the books and the receipts don't match, and signing the report in her own name."
  start:
    - "Find an official letter your family has received, circle where it says according to regulations, and look up what that regulation actually says."
    - "Help an older relative call a complaints line once, and note how many times you're transferred and who finally picks up."
    - "Read a transcript of a council or parliament question session and watch how the questions draw out an answer."
    - "Write something complicated up on one page, give it to someone who knows nothing about it, and ask them to explain it back to you."
---
