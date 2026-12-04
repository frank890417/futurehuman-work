---
order: 104
kind: draft
theme: trust
proposer: draft
added: 2026-11-23
growsFrom: ["accountant", "production-supervisor", "management-consultant"]
signals: ["ai-assurance-evaluator", "ai-evaluation-engineer"]
zh-TW:
  name: "AI 現場稽核員"
  summary: "到醫院、學校、工廠，在真實環境裡測試 AI 系統會不會出錯、偏誤，或讓某些人被排除。"
  day: "一大早，她在一間長照中心的交誼廳架好三腳架，看跌倒偵測系統一整天。警報每響一次，她就跑過去，記下它又把坐輪椅的阿嬤當成跌倒。傍晚，她回頭找廠商的工程師，一起把測試規格改掉。"
  why: "實驗室的分數擋不住真實世界的意外。要有人到現場，用眼睛和常識看系統怎麼對待人。"
  illustration: "肩扛三腳架、架頂裝著感測盒走路的人"
  situations:
    - "醫院裝了會自己判讀的監視器，夜班護理師說它半夜一直亂叫，大家開始把它調成靜音。"
    - "學校的人臉點名系統，常常點不到同一個膚色比較深的孩子。"
    - "工廠的機器手臂會在有人靠近時停下來，可是穿反光背心的工人，它好像看不見。"
  scene: "下午三點，長照中心的交誼廳，電視在唱歌仔戲。坐輪椅的阿嬤彎下腰，想撿掉在地上的拖鞋。天花板的鏡頭閃了一下，護理站的警報跟著響起來，兩個照服員從走廊跑過來。稽核員坐在角落的板凳上，三腳架上的感測盒對著同一個方向。她看平板上的畫面，阿嬤彎腰的樣子，跟一個人往前倒下去幾乎一樣。她在筆記本的「正」字上，又多畫了一筆。"
  dialogue:
    - { who: "廠商工程師", line: "我們在實驗室測了很多次，都很準。" }
    - { who: "AI 現場稽核員", line: "實驗室裡，有人坐輪椅測嗎？" }
    - { who: "廠商工程師", line: "有，我們同事坐上去示範過。" }
    - { who: "AI 現場稽核員", line: "他們有彎腰撿拖鞋嗎？" }
    - { who: "廠商工程師", line: "這個倒是沒有。" }
    - { who: "AI 現場稽核員", line: "今天它叫了十一次，有十次是阿嬤在撿東西。" }
    - { who: "廠商工程師", line: "那把輪椅那一區調鈍一點就好。" }
    - { who: "AI 現場稽核員", line: "調鈍了，阿嬤真的跌倒，它也不叫。先改測試規格，我們一起寫。" }
  worries:
    - "請她來的是廠商，報告要寫的卻是廠商的系統哪裡不好。寫得太客氣對不起阿嬤，寫得太直，下一間就不找她了。"
    - "她架起三腳架，照服員就變得特別小心。她要看的是平常的樣子，可是她一到，就不是平常了。"
    - "她只待一天，系統要用好幾年。今天沒發生的事，不代表明天不會發生。"
    - "誤報太多，照服員乾脆把警報關小聲。她要分清楚，哪些是系統的錯，哪些是大家習慣以後的錯。"
  timeline:
    now: "今天，國際勞工組織的研究把會計師列為高曝露，管理顧問是中度曝露，生產線領班的曝露度很低。三種工作裡評分最低的，分別是查核帳目、調查舞弊，跟各層級員工訪談、到現場觀察制度怎麼運作，以及發現人力短缺、確保工人安全。也已經有人專門依安全、公平、隱私等面向檢測 AI 產品並給出驗證結果，或是建立測試題庫，在上線前判斷改版後是變好還是變壞。"
    emerging: "有長照中心買了跌倒偵測系統，半年後照服員都把警報調成靜音。院長找來一位做過工廠品管的人，請她在院裡待三天，把每一次警報記下來。"
    established: "現場稽核變成採購的一部分。醫院、學校、工廠買 AI 系統，合約上要寫一段現場試用，由不屬於廠商的稽核員簽名，才付尾款。"
    after: "等到系統出廠前就在模擬的病房和教室裡測過，稽核員的工作變成找模擬不出來的人。左撇子、坐輪椅的、講話很小聲的，她帶著三腳架去找他們。"
  roots:
    accountant: "抽一疊單據一張一張對，知道錯的那一筆常常藏在最平常的地方，查完在報告上簽名負責。"
    production-supervisor: "在產線上走來走去，最先發現哪個工人站的位置不安全。"
    management-consultant: "到現場看事情實際上怎麼做，再回頭跟寫在手冊上的做法對照。"
  start:
    - "找一個家裡會自動開關的東西，像感應燈或自動門，試試看它在什麼時候會認錯人。"
    - "陪一位坐輪椅或拄拐杖的親友出門一趟，記下哪些感應器對他不靈。"
    - "到醫院或長照中心當志工，問照服員哪一台機器最常亂叫。"
    - "讀一份產品說明書，找出它寫「適用所有人」的地方，想想誰會被漏掉。"
en:
  name: "Field AI auditor"
  summary: "Goes into hospitals, schools and factories to test whether AI systems fail, discriminate or shut certain people out in real conditions."
  day: "Early in the morning, she sets up her tripod in a care home lounge and watches the fall-detection system for the whole day. Each time the alarm goes off, she hurries over and logs another false alarm for a resident in a wheelchair. In the evening, she goes back to the vendor's engineers and rewrites the test spec with them."
  why: "Lab scores don't catch real-world surprises. Someone has to be on site, using eyes and common sense to see how a system treats people."
  illustration: "A person walking with a tripod on one shoulder, a sensor box on top"
  situations:
    - "A hospital installs cameras that read the wards by themselves, the night nurses say they go off for nothing, and people start muting them."
    - "The school's face-recognition register keeps missing the same darker-skinned child."
    - "The factory robot arm stops when someone comes close, but it doesn't seem to see workers in high-visibility vests."
  scene: "Three in the afternoon, the lounge of a care home, Taiwanese opera singing on the TV. A grandmother in a wheelchair bends down to pick up a slipper from the floor. The camera on the ceiling blinks, the alarm at the nurses' station goes off, and two aides come running down the corridor. The auditor sits on a stool in the corner, the sensor box on her tripod pointing the same way. On her tablet, the grandmother bending over looks almost exactly like someone falling forward. She adds another stroke to the tally in her notebook."
  dialogue:
    - { who: "Vendor's engineer", line: "We tested it in the lab loads of times. It's very accurate." }
    - { who: "Field AI auditor", line: "In the lab, did anyone test it in a wheelchair?" }
    - { who: "Vendor's engineer", line: "Yes, a colleague sat in one to show how it works." }
    - { who: "Field AI auditor", line: "Did they bend down to pick up a slipper?" }
    - { who: "Vendor's engineer", line: "Well, no." }
    - { who: "Field AI auditor", line: "It's gone off eleven times today. Ten of those were Grandma picking something up." }
    - { who: "Vendor's engineer", line: "Then we'll make it less sensitive around the wheelchairs." }
    - { who: "Field AI auditor", line: "Then if she really falls, it stays quiet. Let's fix the test spec first. We'll write it together." }
  worries:
    - "The vendor hires her, yet her report is about what's wrong with the vendor's system. Too polite and she lets the residents down. Too blunt and the next care home won't call."
    - "The moment her tripod goes up, the aides become extra careful. She needs to see the ordinary day, and her being there means it isn't one."
    - "She stays for a day, and the system stays for years. What didn't happen today may still happen tomorrow."
    - "After too many false alarms, the aides turn the volume down. She has to tell which faults are the system's, and which come from everyone getting used to it."
  timeline:
    now: "Today, the International Labour Organization's research rates accountants as highly exposed, management analysts as moderately exposed and manufacturing supervisors as minimally exposed. The lowest-scoring tasks are auditing accounts and investigating fraud, talking with staff and observing how systems work on the ground, and spotting staff shortages and keeping workers safe. Some people already test AI products for safety, fairness and privacy and issue assurance results, or build test sets that show before release whether a new version got better or worse."
    emerging: "A care home buys a fall-detection system, and six months later the aides have muted every alarm. The director brings in someone who used to do quality control in a factory and asks her to spend three days in the home, logging every alarm."
    established: "Field audits become part of buying a system. When a hospital, school or factory buys AI, the contract includes an on-site trial, and the final payment waits for the signature of an auditor who doesn't work for the vendor."
    after: "Once systems are tested in simulated wards and classrooms before they leave the factory, the auditor's job becomes finding the people a simulation can't make up. Left-handers, wheelchair users, people who speak very quietly. She takes her tripod and goes to find them."
  roots:
    accountant: "Checking a stack of receipts one at a time, knowing the wrong one often hides in the most ordinary place, and signing the report when it's done."
    production-supervisor: "Walking up and down the line and being the first to notice which worker is standing somewhere unsafe."
    management-consultant: "Watching how work is really done on site, then comparing it with what the manual says."
  start:
    - "Find something at home that switches itself on and off, like a sensor light or an automatic door, and see when it mistakes who you are."
    - "Go out with a friend or relative who uses a wheelchair or a cane, and note which sensors don't respond to them."
    - "Volunteer at a hospital or care home and ask the aides which machine sounds off for no reason most often."
    - "Read a product manual, find where it says suitable for everyone, and think about who gets left out."
---
