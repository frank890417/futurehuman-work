---
order: 116
kind: draft
theme: physical
proposer: draft
added: 2026-11-23
growsFrom: ["plumber", "electrician", "welder", "forklift-operator"]
signals: ["robot-training-data-collector"]
zh-TW:
  name: "遠端技藝師"
  summary: "有經驗的水電、焊接、修繕師傅，透過遠端機器人到另一座城市甚至另一個國家工作。"
  day: "早上，他在台中戴上頭戴顯示器，操控東京一棟大樓裡的機器人修管線。中午，他把畫面切到花蓮一間學校，指導那裡的機器人焊接。傍晚，他摘下頭戴顯示器，揉一揉眼睛，回家接小孩。"
  why: "機器人有手但缺經驗。老師傅的判斷可以穿過網路，到需要他的地方。"
  illustration: "戴著頭戴顯示器、雙手拿著遙控器的人"
  situations:
    - "大樓半夜漏水，附近找不到師傅，管理員只能拿水桶接著，等天亮。"
    - "山邊的學校只有一位老師會焊接，他退休以後，焊接課就沒有人教了。"
    - "爸爸做了三十年水電，膝蓋不好，爬不了梯子了，可是他一聽水聲就知道哪裡在漏。"
  scene: "早上八點，台中一間公寓的小房間，樓下早餐店的鐵板滋滋地響。遠端技藝師戴著頭戴顯示器，雙手握著遙控器，站在一張摺疊桌前。他眼前是東京一棟大樓的地下室，一根滴水的管子，一盞昏黃的燈。他讓機器人的手指沿著管子摸過去，在第三個接頭停下來。他把遙控器往左轉了半圈，耳機裡的滴水聲停了。"
  dialogue:
    - { who: "工科老師", line: "師傅，機器人焊出來這條，看起來很平啊。" }
    - { who: "遠端技藝師", line: "平是平。你看它的尾巴，顏色有點發藍。" }
    - { who: "工科老師", line: "發藍有關係嗎？" }
    - { who: "遠端技藝師", line: "走太慢，熱給太多，過幾天就會從這裡裂開。" }
    - { who: "工科老師", line: "那機器人的速度，要調快多少？" }
    - { who: "遠端技藝師", line: "先不要調數字。叫學生站旁邊，看我的手再走一遍。" }
    - { who: "工科老師", line: "你在台中，他們看得到你的手？" }
    - { who: "遠端技藝師", line: "看機器人的手。那就是我的手。" }
  worries:
    - "隔著鏡頭聞不到味道。電線燒焦、瓦斯外洩，以前一進門就知道，現在要等感測器跳警告。"
    - "機器人的手出了事，責任算誰的？算遠在台中的他，還是做機器人的公司，還是大樓的管理員。"
    - "一天接三座城市的工作，晚飯常常吃到一半，又被叫回去戴上顯示器。"
    - "學校的孩子跟著機器人學焊接，手上沒有拿過一次焊槍。他擔心他們以後只會看，不會做。"
  timeline:
    now: "今天，國際勞工組織的研究沒有把水管師傅、電工、焊接工和堆高機司機列為生成式 AI 曝露職業，四種工作裡最難交給 AI 的，分別是安裝熱水器和鋪設排水管、剪線和接線、實際用氣焊或電焊接合金屬、操作堆高機裝卸堆疊。已經有人戴著 VR 頭盔遙控機器人，把摺衣服、搬箱子這些動作一次一次示範，產生訓練資料。"
    emerging: "有一家水電行讓膝蓋不好的老師傅坐在店裡，戴上頭戴顯示器，操控另一座城市的機器人修管線。客人一開始不放心，後來打電話來，指定要那位老師傅。"
    established: "遠端技藝師變成一種要考證照的工作。機器人每接一次遠端維修，都要記下是哪一位師傅在操控，按時計費，出了事照證照追責任。"
    after: "等到機器人自己學會大部分的修法，技藝師改去教它們最後那一點。他一年只接幾次，都是別人修不好、只有老師傅聽得出毛病的那種。"
  roots:
    plumber: "一聽水聲就知道管子哪裡塞住，鋪排水管的時候，手記得要留多少斜度。"
    electrician: "接過幾千條線的手，隔著機器人的手指，也感覺得到接頭有沒有咬緊。"
    welder: "握著焊槍的手知道要走多快，看焊道的顏色，就知道熱給得夠不夠。"
    forklift-operator: "開著堆高機在窄窄的走道裡裝卸，隔著一段距離，也抓得準貨叉離貨架還有多遠。"
  start:
    - "跟附近的水電師傅出一天工，幫他遞工具，記下他每次蹲下來先看哪裡。"
    - "用手機錄下你修一樣東西的過程，關掉聲音再看一次，找出哪一步光看是看不懂的。"
    - "報名一堂基礎焊接或水電課，先讓自己的手真的做過一次。"
en:
  name: "Remote skills proxy"
  summary: "Experienced plumbers, welders and repair workers who work in another city or country through remote robots."
  day: "In the morning, he puts on his headset in Taichung and steers a robot fixing pipes in a building in Tokyo. At noon, he switches over to a school in Hualien and guides the robot there through a weld. In the evening, he takes off the headset, rubs his eyes and heads home to pick up the kids."
  why: "Robots have hands but no experience. A master's judgement can travel down the network to wherever it's needed."
  illustration: "A person in a VR headset holding a remote controller"
  situations:
    - "Water starts leaking in your building in the middle of the night. There's no plumber nearby, so the caretaker sets out a bucket and waits for morning."
    - "Only one teacher at a school out by the mountains knows how to weld. When he retires, nobody is left to teach welding."
    - "Your father did plumbing and wiring for thirty years. His knees can't take a ladder any more, but he can still tell where a leak is just by listening."
  scene: "Eight in the morning, a small room in a Taichung flat, with the hotplate at the breakfast shop downstairs sizzling. The remote skills proxy stands at a folding table in a headset, a remote controller in both hands. In front of his eyes is the basement of a building in Tokyo: a dripping pipe, one dim yellow lamp. He runs the robot's fingers along the pipe and stops at the third joint. He gives the controller half a turn to the left, and the dripping in his earphones stops."
  dialogue:
    - { who: "Metalwork teacher", line: "That weld the robot just did looks nice and smooth." }
    - { who: "Remote skills proxy", line: "Smooth, yes. But look at the end of it. It's gone a bit blue." }
    - { who: "Metalwork teacher", line: "Does blue matter?" }
    - { who: "Remote skills proxy", line: "Too slow, too much heat. In a few days it'll crack right there." }
    - { who: "Metalwork teacher", line: "So how much faster should the robot go?" }
    - { who: "Remote skills proxy", line: "Forget the numbers for now. Get the students to stand beside it and watch my hand do it again." }
    - { who: "Metalwork teacher", line: "You're in Taichung. How can they see your hand?" }
    - { who: "Remote skills proxy", line: "They watch the robot's hand. That's my hand." }
  worries:
    - "You can't smell through a camera. Burning wire, leaking gas, he used to know the moment he walked in. Now he waits for a sensor to raise the alarm."
    - "If the robot's hand causes damage, whose fault is it? His, far away in Taichung, the company that built the robot, or the building's caretaker?"
    - "Taking jobs in three cities a day, he is often called back to his headset halfway through dinner."
    - "Children at the school learn welding from a robot and never hold a torch themselves. He worries they'll only ever watch, never do."
  timeline:
    now: "Today, the International Labour Organization's research does not class plumbers, building electricians, welders or lifting truck operators as exposed to generative AI, and the tasks hardest to hand to AI in each are installing water heaters and laying drains, cutting and connecting wire, joining metal with gas or electric arc, and operating the truck to load and stack goods. People already put on VR headsets to operate robots remotely, demonstrating tasks like folding clothes and moving boxes over and over to produce training data."
    emerging: "A plumbing and electrical shop sits a master with bad knees in the shop wearing a headset, steering a robot to fix pipes in another city. Customers are wary at first, then start ringing up and asking for him by name."
    established: "Remote skills proxy becomes a licensed trade. Every remote repair a robot takes on records which master was at the controls, the work is billed by the hour, and if something goes wrong, responsibility follows the licence."
    after: "Once robots have learned most repairs by themselves, the proxy turns to teaching them the last little bit. He takes on only a few jobs a year, the ones nobody else can fix, where only an old hand can hear what's wrong."
  roots:
    plumber: "Hearing from the sound of water where a pipe is blocked, and hands that remember how much slope to give a drain."
    electrician: "Hands that have connected thousands of wires, and can feel through the robot's fingers whether a joint is tight."
    welder: "A torch hand that knows how fast to move, and eyes that judge from the colour of the bead whether the heat was right."
    forklift-operator: "Loading and unloading in narrow aisles, and judging from a distance exactly how far the forks are from the rack."
  start:
    - "Spend a day out on jobs with a local plumber or electrician, pass the tools, and note where they look first each time they crouch down."
    - "Film yourself fixing something on your phone, watch it again with the sound off, and find the step that can't be understood just by watching."
    - "Sign up for a basic welding or plumbing class, so your own hands have done it at least once."
---
