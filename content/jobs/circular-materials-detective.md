---
order: 118
kind: draft
theme: physical
proposer: draft
added: 2026-11-23
growsFrom: ["garbage-collector", "hand-packer", "electronics-assembler"]
signals: ["data-center-technician"]
zh-TW:
  name: "循環材料偵探"
  summary: "追蹤淘汰的伺服器、電池和機器人裡的稀有材料，找出拆解、回收和再利用的路線。"
  day: "上午，他蹲在一座資料中心的機櫃前，清點一批要汰換的 GPU。下午，他一張一張判斷，能整新轉賣給學校的放左邊，要拆出金屬的放右邊。傍晚，他打三通電話，安排三家回收廠接手。"
  why: "AI 的硬體換得很快，換下來的廢棄物也很多。什麼值得救、要怎麼救，得有一個懂材料、也懂市場的人來判斷。"
  illustration: "搬著一箱舊電路板走路的人"
  sceneIllustration: "午後大雨，回收場的鐵皮屋簷下，戴白帽的偵探彎腰把一顆鼓起來的電池放進沙桶；穿綠圍裙的老闆娘站在一堆舊電扇和電鍋旁邊看著"
  dayIllustrations:
    - "蹲在機櫃前、拿著夾板清點電路板的人"
    - "把電路板分成左右兩疊的人"
    - "一手講電話、一手扶著一箱電路板的人"
  situations:
    - "公司的機房換了一批新機器，舊的那幾櫃伺服器堆在走廊，沒有人知道該送去哪裡。"
    - "資源回收場收到一台壞掉的掃地機器人，大家不確定裡面的電池可不可以直接壓扁。"
    - "學校的電腦教室想用整新過的舊機器上課，老師想知道它們還撐得了幾年。"
  scene: "下午四點，雷陣雨打在回收場的鐵皮屋頂上，講話要用喊的。老闆娘從一堆舊電扇和電鍋裡拉出一台掃地機器人，說它前幾天自己冒煙。循環材料偵探把它翻過來，用十字螺絲起子轉開底板的六顆螺絲。裡面的鋰電池鼓起來，把外殼撐出一條縫。他戴上手套，兩手把電池整塊捧起來，慢慢放進牆角那桶乾沙裡。"
  dialogue:
    - { who: "回收場老闆娘", line: "這台拆一拆，鐵跟塑膠分一分，可以賣多少？" }
    - { who: "循環材料偵探", line: "先不要算錢。電池鼓起來了，今天不能壓。" }
    - { who: "回收場老闆娘", line: "以前我們都直接丟進壓縮機啊。" }
    - { who: "循環材料偵探", line: "這種電池被壓到，可能會起火。先放在沙裡，明天請電池廠來載。" }
    - { who: "回收場老闆娘", line: "那剩下的都是廢鐵了。" }
    - { who: "循環材料偵探", line: "電路板裡有一點金，馬達裡有銅，我拆給你看。" }
    - { who: "回收場老闆娘", line: "有金喔。等我一下，我去拿手套。" }
  worries:
    - "最值錢的材料藏在最難拆的地方。拆一片電路板要半小時，賣出去的錢付不起那半小時。"
    - "客戶只想知道機房明天能不能清空。一張一張測過再分，時間不夠，不測就分，又怕分錯。"
    - "他判給學校的那批舊機器，用一年就壞了。學校回頭來問，當初是誰說它們還能用。"
    - "拆機器的粉塵和電池的氣味，回家洗過澡還留在頭髮上。他不確定這些年吸進去的是什麼。"
  timeline:
    now: "今天，國際勞工組織的研究沒有把清潔隊員和包裝工列為生成式 AI 曝露職業，評估電子組裝作業員的曝露度也很低。資料中心裡已經有技術員專門安裝和維護伺服器，處理故障並更換零件。"
    emerging: "有回收場請了一位做過電子組裝的人，把收進來的舊伺服器和電池先拆開分類，再決定哪些送去整新。附近的資料中心聽說了，打電話來問汰換的機器能不能整批交給他。"
    established: "資料中心汰換機器以前，要先請循環材料偵探開一張去向單，每一片電路板、每一顆電池要去哪裡，都寫在上面。他按批收費，回收廠照這張單子收貨。"
    after: "等到機器出廠時就附上拆解說明，偵探改去追說明書上沒寫的東西。被改過、修過、混在一起的舊機器，都要他一台一台打開來看。"
  roots:
    garbage-collector: "跳下車打開回收袋，看一眼就知道哪一樣要另外拿出來。"
    hand-packer: "一樣一樣秤重、貼上標籤，把一堆混在一起的東西分進對的箱子。"
    electronics-assembler: "裝過零件的手，記得每一顆螺絲和卡榫的位置，拆的時候照反過來的順序。"
  start:
    - "拆開一台家裡壞掉的小電器，把裡面的東西照材料分成幾堆，拍照記下來。"
    - "等垃圾車的時候看看鄰居手上的回收，記下最常被放錯的是哪一樣。"
    - "找出家裡用過的舊電池，學會分辨哪一顆已經鼓起來、不能再用。"
    - "到二手電腦店問老闆，一台舊電腦裡哪一個零件最值錢。"
en:
  name: "Circular materials detective"
  summary: "Traces the rare materials in retired servers, batteries and robots and works out routes to dismantle, recover and reuse them."
  day: "In the morning, crouched by the racks in a data centre, he counts a batch of GPUs due to be retired. In the afternoon, he goes through them one by one, putting those that can be refurbished and sold on to schools on the left and those that must be stripped for metal on the right. Towards evening, he makes three phone calls and lines up three recyclers to take them."
  why: "AI hardware turns over fast and leaves a lot behind. Judging what's worth saving, and how, takes someone who knows both materials and markets."
  illustration: "A person carrying a box of old circuit boards"
  sceneIllustration: "Heavy afternoon rain beyond the metal roof of a recycling yard: the detective in a white cap bends to lower a swollen battery into a bucket of sand, while the owner, in a green apron, watches beside a heap of old fans and rice cookers"
  dayIllustrations:
    - "A person crouching in front of a server rack, counting circuit boards with a clipboard"
    - "A person sorting circuit boards into two piles, left and right"
    - "A person on the phone, one hand resting on a crate of circuit boards"
  situations:
    - "Your company's server room gets a batch of new machines, and the old racks sit in the corridor with nobody knowing where they should go."
    - "A recycling yard takes in a broken robot vacuum, and nobody is sure whether the battery inside can be crushed with the rest."
    - "A school computer room wants to teach on refurbished machines, and the teacher wants to know how many years they have left."
  scene: "Four in the afternoon. A thunderstorm drums on the recycling yard's tin roof so loudly that everyone has to shout. The owner pulls a robot vacuum out of a heap of old fans and rice cookers and says it started smoking on its own a few days ago. The circular materials detective turns it over and undoes the six screws on its base with a cross-head screwdriver. Inside, the lithium battery has swollen and pushed a gap open in the casing. He puts on gloves, lifts the battery out whole in both hands and lowers it slowly into the bucket of dry sand in the corner."
  dialogue:
    - { who: "Recycling yard owner", line: "If we strip this one down and sort the metal from the plastic, what's it worth?" }
    - { who: "Circular materials detective", line: "Forget the money for now. The battery's swollen. Nothing gets crushed today." }
    - { who: "Recycling yard owner", line: "We always used to chuck them straight in the compactor." }
    - { who: "Circular materials detective", line: "Crush a battery like this and it can catch fire. It stays in the sand, and the battery plant collects it tomorrow." }
    - { who: "Recycling yard owner", line: "So the rest is just scrap." }
    - { who: "Circular materials detective", line: "There's a little gold in the circuit board and copper in the motor. I'll show you how to get it out." }
    - { who: "Recycling yard owner", line: "Gold, is it? Hang on, I'll get my gloves." }
  worries:
    - "The most valuable materials hide in the hardest places to reach. A circuit board takes half an hour to strip, and what it sells for doesn't pay for that half hour."
    - "The client only wants to know if the server room can be emptied by tomorrow. Testing every card takes too long, and sorting without testing means he might get it wrong."
    - "The old machines he cleared for a school break down within a year. The school comes back asking who said they still worked."
    - "The dust from opened machines and the smell of batteries stay in his hair even after a shower. He isn't sure what he has been breathing in all these years."
  timeline:
    now: "Today, the International Labour Organization's research does not class garbage and recycling collectors or hand packers as exposed to generative AI, and rates electronics assemblers as minimally exposed. Data centres already have technicians who install and maintain servers, fix faults and swap parts."
    emerging: "A recycling yard takes on someone who used to assemble electronics to open and sort incoming old servers and batteries before deciding what goes for refurbishing. Data centres nearby hear about it and phone to ask whether they can hand over retired machines by the batch."
    established: "Before a data centre retires its machines, it brings in a circular materials detective to write a destination sheet saying where every circuit board and battery goes. He charges by the batch, and recyclers accept deliveries against that sheet."
    after: "Once machines leave the factory with dismantling instructions, the detective turns to whatever the instructions leave out. Old machines that have been modified, repaired or mixed together, he still has to open one by one."
  roots:
    garbage-collector: "Jumping off the rubbish lorry, opening a recycling bag and seeing at a glance what needs pulling out on its own."
    hand-packer: "Weighing and labelling things one at a time, and sorting a mixed heap into the right boxes."
    electronics-assembler: "Hands that have fitted parts and remember where every screw and clip sits, so they take things apart in reverse order."
  start:
    - "Open up a broken small appliance at home, sort what's inside into piles by material and photograph them."
    - "While you wait for the rubbish lorry, look at what your neighbours are carrying out for recycling and note which item most often goes in the wrong pile."
    - "Find the used batteries at home and learn to tell which ones have swollen and can't be used again."
    - "Ask the owner of a second-hand computer shop which part of an old computer is worth the most."
---
