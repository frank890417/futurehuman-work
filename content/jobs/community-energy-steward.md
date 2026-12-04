---
order: 119
kind: draft
theme: physical
proposer: draft
added: 2026-11-23
growsFrom: ["electrician", "civil-engineer", "electronics-engineer"]
signals: ["data-center-power-cooling-tech"]
zh-TW:
  name: "社區能源管家"
  summary: "在資料中心大量用電的年代，替一個社區管理太陽能、儲能和用電排程，讓電夠用也公平。"
  day: "早上，她看完明天的天氣預報，站在社區的儲能櫃前，決定今晚要不要先充滿。上午，她拿著一張用電曲線圖，說服一間工廠把耗電的工序挪到中午。下午，她再到小學，舉起一顆燈泡，講一堂用電課。"
  why: "電網的取捨會影響每一戶人家，需要一個大家信得過、能當面溝通的人。"
  illustration: "背著一片太陽能板走路的人"
  situations:
    - "颱風前一天，里民群組有人問，停電的話，社區的電還撐得住幾個小時。"
    - "社區屋頂裝了太陽能板，中午多出來的電該先給誰用，鄰居吵了好幾次。"
    - "附近蓋了一座資料中心，大家開始擔心，夏天最熱的那幾天，家裡的電夠不夠用。"
  scene: "晚上十點，社區停車場角落的儲能櫃亮著一排綠燈，草叢裡的蟲叫個不停。社區能源管家打開手機，再看一次明天的天氣預報。颱風外圍環流，整天下雨，屋頂的太陽能板大概發不了多少電。她拉開儲能櫃的鐵門，把開關往上推到底。剛從夜市騎機車回來的阿伯停下來，問她怎麼半夜在充電。她指了指天上，那裡一顆星星也沒有。"
  dialogue:
    - { who: "製冰廠老闆", line: "我們做冰一直都是半夜做，半夜電便宜啊。" }
    - { who: "社區能源管家", line: "現在中午屋頂的太陽能發最多，中午做，電反而最便宜。" }
    - { who: "製冰廠老闆", line: "中午做好，冰塊放得住嗎？" }
    - { who: "社區能源管家", line: "你本來就有冷凍庫。中午做好，冰著等晚上的貨車。" }
    - { who: "製冰廠老闆", line: "那半夜的電呢？" }
    - { who: "社區能源管家", line: "留給社區的儲能。颱風天，大家都要用。" }
    - { who: "製冰廠老闆", line: "你這樣講，我很難說不要欸。" }
    - { who: "社區能源管家", line: "先試一個禮拜。不行，我來跟你的夜班師傅道歉。" }
  worries:
    - "颱風夜，儲能只夠撐一個晚上。先給家裡有製氧機的人，還是先給整條街的路燈，順序要她來排。"
    - "工廠的工序挪到中午，工人就得改班。省下的電費大家分，改班的辛苦卻落在那幾個人身上。"
    - "電網的規則一年改好幾次。她才跟鄰居解釋完一遍，下個月又得重講。"
    - "鄰居信得過她，電出了問題就打給她，半夜家裡跳電也打。"
  timeline:
    now: "今天，國際勞工組織的研究沒有把電工和土木工程師列為曝露職業，把電子工程師列為中度曝露，三種工作裡最難交給 AI 的，分別是剪線和接線、監督既有結構的維修和安全、建立安全標準並督導電子系統的維修。AI 資料中心已經需要專門的技師，配置高密度的電力系統。"
    emerging: "有社區在活動中心的屋頂裝了太陽能板，請一位做過電工的住戶，幫忙排誰家什麼時候用電。颱風那一晚，整條街只有這個社區的路燈亮著，隔壁的里長隔天就來敲門。"
    established: "社區能源管家變成管委會和里辦公處的固定職位，跟社區的管理員一樣領薪水。電力公司要調整一個社區的供電，先找她開會，她再把結果貼到公布欄上。"
    after: "等到每一棟房子都會自己買電、賣電，管家的工作變成調解。誰家的電先用、颱風夜先顧誰，機器算得出來，還是要有人出面跟大家講清楚。"
  roots:
    electrician: "動手以前一定先確認電關了沒，再告訴旁邊的人，現在哪裡可以碰。"
    civil-engineer: "看得出屋頂撐不撐得住一排太陽能板，颱風來以前，先去檢查固定板子的螺栓。"
    electronics-engineer: "懂儲能櫃裡的電路怎麼走，先把安全標準訂好，再讓大家靠近。"
  start:
    - "找出家裡的電費單，看看哪一個月用電最多，猜猜是哪一台電器。"
    - "連續一週，每天中午和晚上各看一次電表，記下兩個時段跑得多快。"
    - "問一位住在附近的長輩，停電的時候，他最擔心家裡的哪一樣東西。"
    - "到裝了太陽能板的學校或活動中心，問管理的人，晴天和雨天發的電差多少。"
en:
  name: "Community energy steward"
  summary: "In an era of power-hungry data centres, manages a neighbourhood's solar, storage and usage schedules so there is enough power, shared fairly."
  day: "Early in the morning, she reads tomorrow's forecast, stands in front of the community battery and decides whether to fill it tonight. Later in the morning, she takes a chart of power use and persuades a factory to move its power-heavy process to midday. In the afternoon, she goes on to the primary school, holds up a light bulb and teaches an energy class."
  why: "Grid trade-offs affect every household. They need someone people trust and can talk to face to face."
  illustration: "A person walking with a solar panel on their back"
  situations:
    - "The day before a typhoon, someone in the neighbourhood group chat asks how many hours the community's power will last if the grid goes down."
    - "Solar panels go up on the roofs of your neighbourhood, and the neighbours keep arguing over who gets the spare power at midday."
    - "A data centre is built nearby, and people start to worry whether their homes will have enough power on the hottest days of summer."
  scene: "Ten at night. In the corner of the neighbourhood car park, the battery cabinet shows a row of green lights, and insects keep up their noise in the grass. The community energy steward opens her phone and checks tomorrow's forecast once more: the edge of a typhoon, rain all day, and the solar panels on the roofs will barely make any power. She pulls open the cabinet's metal door and pushes the switch all the way up. An old man riding home from the night market on his scooter stops and asks why she's charging in the middle of the night. She points at the sky. There isn't a single star."
  dialogue:
    - { who: "Ice factory owner", line: "We've always made ice at night. Power's cheap at night." }
    - { who: "Community energy steward", line: "These days the panels on the roofs make the most at midday. Make it then and the power's cheapest." }
    - { who: "Ice factory owner", line: "If we make it at noon, will the ice keep?" }
    - { who: "Community energy steward", line: "You've already got a freezer room. Make it at noon and keep it cold for the evening lorry." }
    - { who: "Ice factory owner", line: "And the power at night?" }
    - { who: "Community energy steward", line: "That goes into the neighbourhood battery. When a typhoon comes, everyone needs it." }
    - { who: "Ice factory owner", line: "Put like that, it's hard to say no." }
    - { who: "Community energy steward", line: "Try it for a week. If it doesn't work, I'll come and apologise to your night-shift crew myself." }
  worries:
    - "On a typhoon night, the battery lasts one night. Does it go first to the household with an oxygen machine, or to the streetlights along the whole road? She has to decide the order."
    - "When the factory moves its process to midday, the workers have to change shifts. Everyone shares the savings on the bill, but the trouble of the new shifts falls on a few people."
    - "The grid rules change several times a year. She has only just finished explaining them to the neighbours when next month she has to start again."
    - "The neighbours trust her, so whenever the power plays up they ring her, even when a fuse trips at home in the middle of the night."
  timeline:
    now: "Today, the International Labour Organization's research does not class building electricians or civil engineers as exposed, and places electronics engineers at a moderate level, and the tasks hardest to hand to AI in each are cutting and connecting wire, directing the maintenance and safety of existing structures, and setting safety standards and directing maintenance of electronic systems. AI data centres already need specialist technicians to wire high-density power systems."
    emerging: "A neighbourhood puts solar panels on the roof of its community hall and asks a resident who used to be an electrician to help schedule which households use power when. On the night of a typhoon, theirs are the only streetlights still on along the road, and the next morning the chief of the neighbourhood next door comes knocking."
    established: "Community energy steward becomes a permanent post for residents' committees and neighbourhood offices, salaried like the building caretaker. When the power company wants to change a neighbourhood's supply, it meets her first, and she pins the outcome up on the noticeboard."
    after: "Once every building buys and sells its own power, the steward's job becomes mediation. Machines can work out whose power gets used first and who is looked after first on a typhoon night, but someone still has to stand up and explain it to everyone."
  roots:
    electrician: "Always checking the power is off before touching anything, then telling the people nearby what is safe to touch."
    civil-engineer: "Seeing whether a roof can carry a row of solar panels, and checking the bolts that hold them before a typhoon arrives."
    electronics-engineer: "Understanding how the circuits in the battery cabinet run, and setting safety standards before letting anyone near."
  start:
    - "Find your home's electricity bills, see which month used the most, and guess which appliance it was."
    - "For a week, read the meter at midday and again at night, and note how fast it turns in each."
    - "Ask an older neighbour which thing in their home they worry about most when the power goes out."
    - "Visit a school or community hall with solar panels and ask whoever looks after them how different the output is on sunny and rainy days."
---
