---
order: 115
kind: draft
theme: physical
proposer: draft
added: 2026-11-23
growsFrom: ["vehicle-mechanic", "electrician", "machinery-mechanic"]
signals: ["data-center-technician", "robot-training-data-collector"]
zh-TW:
  name: "機器人整備師"
  summary: "像今天的機車行一樣，替家裡、店裡和工地的機器人換零件、校正感測器、更新韌體。"
  day: "上午，她巡三家便利商店，蹲在貨架之間替補貨機器人換輪子。下午，她跪在一戶人家的洗衣機前，修好卡住的洗衣機器手臂。傍晚回到店裡，她把一台摔壞的送貨機器人拆開，零件一個一個排在報紙上。"
  why: "機器人越多，壞掉的也越多。手上的感覺、到現場才做得出的判斷、跟客人說清楚壞在哪裡，還是要人來。"
  illustration: "肩扛一個機器人大輪子走路的人"
  situations:
    - "家裡的掃地機器人每天下午都卡在同一張椅子下面，原廠客服叫你寄回去等三個禮拜。"
    - "便利商店的補貨機器人有一個輪子會晃，店長怕它半夜撞倒飲料櫃。"
    - "工地的搬運機器人淋了一場午後雷陣雨，隔天早上就開不動了。"
  scene: "晚上七點，整備行的鐵捲門拉下一半，隔壁的機車行還在打氣，嘶嘶響。整備師坐在小板凳上，面前是一台翻過來的送貨機器人，輪子朝天。她用手轉左前輪，轉到一半就卡住。送貨站的站長蹲在旁邊等，明天一早還要用。她從後口袋抽出扳手，把輪子拆下來，對著燈看。輪軸上纏著一圈細細的釣魚線。"
  dialogue:
    - { who: "送貨站站長", line: "系統說輪子沒問題啊，你幫我重開機就好。" }
    - { who: "機器人整備師", line: "你聽，轉到這裡會喀一下。系統聽不到這一聲。" }
    - { who: "送貨站站長", line: "那要換整顆輪子嗎？很貴耶。" }
    - { who: "機器人整備師", line: "不用。輪軸纏到釣魚線，清掉就好。" }
    - { who: "送貨站站長", line: "釣魚線？它又不會去釣魚。" }
    - { who: "機器人整備師", line: "它每天走河堤那條路吧。下次叫它繞過去。" }
    - { who: "送貨站站長", line: "好啦。那你順便幫我看一下它的眼睛，最近常常撞到門。" }
    - { who: "機器人整備師", line: "那是前面的感測器髒了。擦乾淨，再幫你校正一次。" }
  worries:
    - "原廠不給維修手冊，也不賣零件。她修好一台，還要擔心客人的保固就這樣沒了。"
    - "韌體一更新，昨天校好的感測器又要重來。客人以為是她沒修好。"
    - "客人問的第一句常常是：修比較便宜，還是買新的比較便宜。她常常只能說買新的。"
    - "機器人越做越小、越封越死，以前鎖螺絲的地方，現在都用膠黏。"
  timeline:
    now: "今天，國際勞工組織的研究沒有把汽機車修理技師、電工和機械維修技師列為曝露職業。更換零件、拆裝引擎、剪線接線、拆機修理和上油保養，都是評分最低的任務，靠的是師傅的手。"
    emerging: "便利商店和社區裡的機器人變多，原廠的維修排不過來。巷口的機車行開始收機器人，換輪子、清感測器，按件收費。"
    established: "機器人整備師要考證照，跟修機車一樣。整備行門口掛著一塊牌子，寫著修得了哪幾種機器人，原廠也開始把零件賣給他們。"
    after: "等到機器人會自己回報哪裡壞，整備師改做原廠不做的事：把舊機器人改成新的用途，讓它再多用幾年。"
  roots:
    vehicle-mechanic: "換零件、拆開引擎再裝回去，記得每一顆螺絲是從哪裡拆下來的。"
    electrician: "看得懂配線圖，量得出哪一條線斷了，剪線接線手都很穩。"
    machinery-mechanic: "拆機修理、上油保養，每修一台都記下修了什麼。"
  start:
    - "把家裡壞掉的小電器拆開，每拆一步拍一張照片，再照著照片裝回去。"
    - "到巷口的機車行看師傅修一台車，記下他怎麼用耳朵找毛病。"
    - "學會用三用電錶量電池和線路，先從家裡的手電筒開始。"
    - "替家裡的掃地機器人做一本保養簿，每次清刷子、清輪子都寫下來。"
en:
  name: "Robot fleet mechanic"
  summary: "Like today's motorbike repair shop, replaces parts, recalibrates sensors and updates firmware for robots in homes, shops and building sites."
  day: "In the morning, she does the rounds of three convenience stores, crouching between the shelves to replace the wheels on the restocking robots. In the afternoon, she kneels by the washing machine in someone's home and frees a stuck laundry arm. Back at the shop towards evening, she takes apart a crashed delivery robot and lays the parts out one by one on newspaper."
  why: "More robots means more broken robots. A feel for the machine, the judgement you only make on site and explaining to the customer what went wrong still take a person."
  illustration: "A person walking with a big robot wheel on one shoulder"
  situations:
    - "Your robot vacuum gets stuck under the same chair every afternoon, and the manufacturer's helpline tells you to post it back and wait three weeks."
    - "One wheel on a convenience store's restocking robot wobbles, and the manager worries it will knock over the drinks fridge in the night."
    - "A carrier robot on a building site gets caught in an afternoon thunderstorm and won't move the next morning."
  scene: "Seven in the evening. The rolling shutter of the repair shop is half down, and next door the motorbike shop is still pumping tyres with a hiss. The mechanic sits on a low stool in front of a delivery robot turned on its back, wheels in the air. She spins the front left wheel by hand. It catches halfway round. The manager of the delivery depot squats beside her, waiting. He needs it first thing tomorrow. She pulls the spanner from her back pocket, takes the wheel off and holds it up to the light. Wound round the axle is a thin loop of fishing line."
  dialogue:
    - { who: "Delivery depot manager", line: "The system says the wheel's fine. Just restart it for me." }
    - { who: "Robot fleet mechanic", line: "Listen. It clicks right here. The system can't hear that." }
    - { who: "Delivery depot manager", line: "Do I need a whole new wheel? Those cost a fortune." }
    - { who: "Robot fleet mechanic", line: "No. There's fishing line round the axle. I'll clear it." }
    - { who: "Delivery depot manager", line: "Fishing line? It doesn't go fishing." }
    - { who: "Robot fleet mechanic", line: "It takes the riverbank path every day, right? Send it the other way next time." }
    - { who: "Delivery depot manager", line: "Fine. While you're at it, check its eyes. It keeps bumping into doors." }
    - { who: "Robot fleet mechanic", line: "The front sensor's dirty. I'll clean it and recalibrate it." }
  worries:
    - "The manufacturer won't share repair manuals or sell parts. Each time she fixes a robot, she worries the customer's warranty has just gone."
    - "One firmware update and the sensor she calibrated yesterday needs doing again. The customer thinks she didn't fix it."
    - "The first question is usually whether a repair is cheaper than a new one. Often she has to say buy new."
    - "Robots keep getting smaller and more sealed. Where there used to be screws, there is glue."
  timeline:
    now: "Today the ILO does not class motor vehicle mechanics, building electricians or industrial machinery mechanics as exposed. Replacing components, reassembling engines, cutting and connecting wire, dismantling machinery for repair and oiling and greasing score lowest and rely on a mechanic's hands."
    emerging: "Robots multiply in convenience stores and neighbourhoods, and the manufacturers can't keep up with repairs. Motorbike shops on the corner start taking robots in, changing wheels and cleaning sensors, charging by the job."
    established: "Robot fleet mechanics sit a licensing exam, just like motorbike mechanics. A sign by the shop door lists which robots they can fix, and manufacturers start selling them parts."
    after: "Once robots can report their own faults, the mechanic takes on what the manufacturers won't: giving old robots a new purpose so they last a few more years."
  roots:
    vehicle-mechanic: "Replacing parts and taking an engine apart and back together, remembering where every screw came from."
    electrician: "Reading wiring diagrams, finding the broken wire with a meter, and cutting and joining wire with a steady hand."
    machinery-mechanic: "Dismantling machines for repair, oiling and greasing them, and writing down what was done each time."
  start:
    - "Take apart a broken small appliance at home, photograph every step, and put it back together from the photos."
    - "Watch a mechanic at the motorbike shop on your corner fix a bike, and note how they find faults by ear."
    - "Learn to test batteries and wiring with a multimeter, starting with the torch at home."
    - "Keep a service log for your robot vacuum and write down every time you clean its brushes and wheels."
---
