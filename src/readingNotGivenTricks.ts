// คำอธิบายจากพี่ดอย for every NOT GIVEN statement in Reading (Cambridge banks, General Training, ด่าน 1–17).
// How the passage tricks you: ① same words copied exactly (bait) → ② a partial paraphrase → ③ the keyword with
// no partner in the passage (missing.need = what the passage would have to say for TRUE/FALSE or YES/NO).
// Keyed by normalizeReadingNotGivenKey(prompt). Every q/p quote was checked word-for-word against the statement
// and passage (Nov 2026). Paraphrase types: 1 เหมารวม · 2 ใช้คำเหมือน · 3 ใช้คำตรงข้าม · 4 เปลี่ยนโครงสร้าง.
export type ReadingDoyParaphraseType = 1 | 2 | 3 | 4

export type ReadingNotGivenTrick = {
  same: Array<{ q: string; p: string }>
  para: Array<{ q: string; p: string; t: ReadingDoyParaphraseType; th: string }>
  missing: { q: string; need: string; th: string }
  say: string
}

export const READING_NOT_GIVEN_TRICKS: Record<string, ReadingNotGivenTrick> = {
 "the few existing stepwells in delhi are more attractive than those found elsewhere": {
  "same": [
   {
    "q": "in Delhi",
    "p": "in Delhi"
   }
  ],
  "para": [
   {
    "q": "The few existing",
    "p": "a few also survive",
    "t": 2,
    "th": "existing (ที่มีอยู่) = survive (ยังเหลืออยู่)"
   }
  ],
  "missing": {
   "q": "more attractive than those found elsewhere",
   "need": "more beautiful than / more impressive than / finer than",
   "th": "บทความไม่ได้เทียบความสวยของบ่อใน Delhi กับที่อื่นเลย"
  },
  "say": "บทความบอกแค่ว่ามีบ่อขั้นบันไดเหลืออยู่ใน Delhi บ้าง แต่ไม่ได้บอกว่าสวยกว่าที่อื่น"
 },
 "it took workers many years to build the stone steps characteristic of stepwells": {
  "same": [
   {
    "q": "stone steps",
    "p": "stone steps"
   }
  ],
  "para": [
   {
    "q": "characteristic of stepwells",
    "p": "stepwells comprise a series of stone steps",
    "t": 4,
    "th": "บันไดหินเป็นลักษณะเด่น → stepwells ประกอบด้วยบันไดหิน"
   },
   {
    "q": "build",
    "p": "wells were constructed",
    "t": 2,
    "th": "build = construct (สร้าง)"
   }
  ],
  "missing": {
   "q": "many years",
   "need": "took years / decades to build / a long time to construct",
   "th": "บทความไม่ได้บอกว่าสร้างนานแค่ไหน"
  },
  "say": "บทความอธิบายว่าบ่อมีบันไดหิน แต่ไม่ได้บอกว่าคนงานใช้เวลาสร้างกี่ปี"
 },
 "cars are prohibitively expensive in some eu candidate countries": {
  "same": [
   {
    "q": "Cars",
    "p": "cars"
   }
  ],
  "para": [
   {
    "q": "EU candidate countries",
    "p": "countries which are candidates for entry to the EU",
    "t": 4,
    "th": "candidate countries → countries which are candidates (เปลี่ยนโครงสร้าง)"
   }
  ],
  "missing": {
   "q": "prohibitively expensive",
   "need": "too expensive / unaffordable / people cannot afford cars",
   "th": "บทความไม่ได้พูดถึงราคารถเลย"
  },
  "say": "บทความพูดถึงประเทศที่สมัครเข้า EU และการขนส่งทางถนน แต่ไม่ได้บอกว่ารถแพงเกินไป"
 },
 "the gothenburg european council was set up 30 years ago": {
  "same": [
   {
    "q": "The Gothenburg European Council",
    "p": "the Gothenburg European Council"
   },
   {
    "q": "30 years",
    "p": "30 years"
   }
  ],
  "para": [],
  "missing": {
   "q": "set up 30 years ago",
   "need": "was founded / was established / was created 30 years ago",
   "th": "30 ปีในบทความคืออนาคต (ปี 2040) ไม่ใช่วันก่อตั้ง"
  },
  "say": "'30 ปี' ในบทความหมายถึงอีก 30 ปีข้างหน้า ไม่ได้บอกว่าสภานี้ตั้งขึ้นเมื่อไร"
 },
 "teams work best when their members are of equally matched intelligence": {
  "same": [],
  "para": [
   {
    "q": "Teams work best",
    "p": "three people will be better than one at solving problems",
    "t": 1,
    "th": "Teams (คำรวม) ครอบคลุม three people (สามคน)"
   },
   {
    "q": "intelligence",
    "p": "the most intelligent of the scientists",
    "t": 4,
    "th": "intelligence (คำนาม) → intelligent (คุณศัพท์)"
   }
  ],
  "missing": {
   "q": "equally matched",
   "need": "equally intelligent / of the same ability / similarly smart",
   "th": "ผู้เขียนไม่ได้พูดว่าสมาชิกทีมต้องฉลาดเท่ากัน"
  },
  "say": "ผู้เขียนบอกว่าทีมดีกว่าคนเดียว แต่ไม่ได้ให้ความเห็นว่าสมาชิกต้องฉลาดเท่ากัน"
 },
 "it is easier for smaller companies to be innovative": {
  "same": [
   {
    "q": "companies",
    "p": "companies"
   }
  ],
  "para": [
   {
    "q": "innovative",
    "p": "innovate successfully",
    "t": 4,
    "th": "innovative (คุณศัพท์) → innovate (กริยา)"
   }
  ],
  "missing": {
   "q": "smaller companies",
   "need": "small firms / small businesses / easier for small companies",
   "th": "ผู้เขียนไม่ได้เทียบบริษัทเล็กกับบริษัทใหญ่เลย"
  },
  "say": "ผู้เขียนไม่ได้ให้ความเห็นว่าบริษัทเล็กสร้างนวัตกรรมได้ง่ายกว่า"
 },
 "chinas transport system was not suitable for industry in the 18th century": {
  "same": [
   {
    "q": "China",
    "p": "China"
   },
   {
    "q": "18th century",
    "p": "18th century"
   }
  ],
  "para": [
   {
    "q": "transport system … for industry",
    "p": "For industry to take off … easy transport",
    "t": 4,
    "th": "ระบบขนส่งสำหรับอุตสาหกรรม = อุตสาหกรรมต้องมีการขนส่งที่สะดวก"
   }
  ],
  "missing": {
   "q": "not suitable",
   "need": "poor transport / lacked easy transport / unsuitable for industry",
   "th": "บทความไม่ได้บอกว่าระบบขนส่งของจีนไม่ดี"
  },
  "say": "บทความบอกแค่ว่าจีนมีหลายปัจจัย แต่ไม่ได้บอกว่าการขนส่งของจีนไม่เหมาะกับอุตสาหกรรม"
 },
 "people in britain used to make beer at home": {
  "same": [
   {
    "q": "beer",
    "p": "beer"
   }
  ],
  "para": [
   {
    "q": "People in Britain",
    "p": "the English",
    "t": 2,
    "th": "People in Britain ≈ the English (คนอังกฤษ)"
   }
  ],
  "missing": {
   "q": "make beer at home",
   "need": "brewed at home / home-made beer / brewed their own beer",
   "th": "บทความบอกว่าดื่มเบียร์ ไม่ได้บอกว่าทำเองที่บ้าน"
  },
  "say": "บทความบอกว่าคนอังกฤษดื่มเบียร์ แต่ไม่ได้บอกว่าต้มเบียร์เองที่บ้าน"
 },
 "art history should focus on discovering the meaning of art using a range of media": {
  "same": [
   {
    "q": "discovering the meaning of art",
    "p": "discovering the meaning' of art"
   }
  ],
  "para": [
   {
    "q": "Art history",
    "p": "the art historian",
    "t": 4,
    "th": "art history (วิชา) → the art historian (คนที่ทำ)"
   }
  ],
  "missing": {
   "q": "using a range of media",
   "need": "different media / various forms / a variety of materials",
   "th": "ผู้เขียนพูดแค่ 'บริบทวัฒนธรรมของยุคนั้น' ไม่มีคำไหนแปลว่า 'สื่อหลายแบบ' เลย"
  },
  "say": "ผู้เขียนเล่าวิธีของนักประวัติศาสตร์ศิลป์ แต่ไม่ได้ให้ความเห็นเรื่องการใช้สื่อหลายแบบ"
 },
 "reproductions of fine art should only be sold to the public if they are of high quality": {
  "same": [
   {
    "q": "Reproductions",
    "p": "reproductions"
   },
   {
    "q": "to the public",
    "p": "to the public"
   }
  ],
  "para": [
   {
    "q": "high quality",
    "p": "high-fidelity reproductions",
    "t": 2,
    "th": "high quality ≈ high-fidelity (เหมือนต้นฉบับมาก)"
   }
  ],
  "missing": {
   "q": "should only be sold",
   "need": "should be sold only / only sell / ought to sell",
   "th": "ผู้เขียนไม่ได้พูดถึงการขายภาพจำลองเลย"
  },
  "say": "ผู้เขียนอยากให้คนเข้าถึงภาพจำลองคุณภาพสูง แต่ไม่ได้ให้ความเห็นเรื่องการขาย"
 },
 "tourism contributes over six per cent of the australian gross national product": {
  "same": [
   {
    "q": "national product",
    "p": "national product"
   }
  ],
  "para": [
   {
    "q": "over six per cent",
    "p": "over 6 per cent",
    "t": 2,
    "th": "ความหมายเดียวกัน เขียนต่างกันนิดเดียว"
   },
   {
    "q": "contributes",
    "p": "contributor",
    "t": 4,
    "th": "contributes (กริยา) → contributor (คำนาม)"
   }
  ],
  "missing": {
   "q": "Australian",
   "need": "Australia / Australia's economy / in Australia",
   "th": "บทความพูดถึง 6% ของโลก ไม่มีคำว่าออสเตรเลียเลย"
  },
  "say": "ตัวเลข 6% ในบทความเป็นของทั้งโลก บทความไม่ได้พูดถึงออสเตรเลียเลย"
 },
 "tourism has a greater effect on society than it does on the economy": {
  "same": [
   {
    "q": "on society",
    "p": "on society"
   }
  ],
  "para": [
   {
    "q": "the economy",
    "p": "the world economy",
    "t": 2,
    "th": "ความหมายเดียวกัน เขียนต่างกันนิดเดียว"
   },
   {
    "q": "effect",
    "p": "impact",
    "t": 2,
    "th": "effect = impact (ผลกระทบ)"
   }
  ],
  "missing": {
   "q": "greater effect on society than",
   "need": "more impact on society than / bigger social effect than economic",
   "th": "บทความบอกว่ามีผลทั้งสองด้าน แต่ไม่ได้เทียบว่าด้านไหนมากกว่า"
  },
  "say": "บทความบอกว่าการท่องเที่ยวมีผลมากทั้งต่อเศรษฐกิจและสังคม แต่ไม่ได้บอกว่าด้านไหนมากกว่า"
 },
 "visitor spending is always greater than the spending of residents in tourist areas": {
  "same": [
   {
    "q": "residents",
    "p": "residents"
   }
  ],
  "para": [
   {
    "q": "Visitor spending",
    "p": "spending by visitors",
    "t": 4,
    "th": "Visitor spending → spending by visitors (เปลี่ยนโครงสร้าง)"
   }
  ],
  "missing": {
   "q": "always greater than",
   "need": "always more than / visitors spend more than residents",
   "th": "บทความไม่ได้เทียบว่าใครใช้เงินมากกว่ากัน"
  },
  "say": "บทความบอกว่าคนมักมองข้ามเงินของนักท่องเที่ยว แต่ไม่ได้บอกว่ามากกว่าคนท้องถิ่นเสมอ"
 },
 "leaves which turn colours other than red are more likely to be damaged by sunlight": {
  "same": [],
  "para": [
   {
    "q": "colours other than red",
    "p": "their orange or yellow hues",
    "t": 1,
    "th": "colours other than red (คำรวม) ครอบคลุม orange / yellow"
   },
   {
    "q": "damaged by sunlight",
    "p": "overexposure to light",
    "t": 2,
    "th": "damaged by sunlight ≈ overexposure to light (โดนแสงมากไป)"
   }
  ],
  "missing": {
   "q": "more likely",
   "need": "more vulnerable / at greater risk / suffer more damage",
   "th": "บทความยังไม่รู้คำตอบ ไม่ได้บอกว่าใบสีอื่นเสียหายมากกว่า"
  },
  "say": "บทความบอกว่ายังไม่รู้ว่าต้นไม้ใบเหลือง/ส้มป้องกันแสงอย่างไร ไม่ได้บอกว่าเสียหายมากกว่า"
 },
 "the lapita learnt to predict the duration of el ninos": {
  "same": [
   {
    "q": "El Ninos",
    "p": "El Ninos"
   },
   {
    "q": "The Lapita",
    "p": "the Lapita"
   }
  ],
  "para": [
   {
    "q": "the duration",
    "p": "for weeks at a time",
    "t": 1,
    "th": "duration (ระยะเวลา) ครอบคลุม for weeks (หลายสัปดาห์)"
   }
  ],
  "missing": {
   "q": "learnt to predict",
   "need": "could forecast / were able to predict / knew in advance",
   "th": "บทความไม่ได้บอกว่าชาวลาปิตาทำนาย El Nino ได้"
  },
  "say": "บทความบอกว่า El Nino อาจพาชาวลาปิตาไปไกล แต่ไม่ได้บอกว่าพวกเขาทำนายได้"
 },
 "it is likely that the majority of lapita settled on fiji": {
  "same": [
   {
    "q": "Fiji",
    "p": "Fiji"
   }
  ],
  "para": [
   {
    "q": "It is likely",
    "p": "probably",
    "t": 4,
    "th": "It is likely (วลี) → probably (คำวิเศษณ์) = น่าจะ"
   }
  ],
  "missing": {
   "q": "the majority of Lapita settled",
   "need": "most of the Lapita settled / most lived on Fiji",
   "th": "บทความบอกแค่ว่าเจอเกาะใน Fiji เยอะ ไม่ได้บอกว่าคนส่วนใหญ่อยู่ที่นั่น"
  },
  "say": "บทความบอกว่ามีเกาะใน Fiji กว่า 300 เกาะ แต่ไม่ได้บอกว่าชาวลาปิตาส่วนใหญ่ตั้งรกรากที่นั่น"
 },
 "more firefighters have been hired to improve fire fighting capacity": {
  "same": [
   {
    "q": "firefighters",
    "p": "firefighters"
   },
   {
    "q": "More",
    "p": "more"
   }
  ],
  "para": [
   {
    "q": "improve fire-fighting capacity",
    "p": "making progress on preparedness",
    "t": 2,
    "th": "improve capacity ≈ progress on preparedness (พร้อมรับมือดีขึ้น)"
   }
  ],
  "missing": {
   "q": "have been hired",
   "need": "recruited / employed more staff / hired new firefighters",
   "th": "บทความพูดถึงเงินและอุปกรณ์ใหม่ ไม่ได้บอกว่าจ้างคนเพิ่ม"
  },
  "say": "บทความบอกว่ามีงบ รถดับเพลิง และเครื่องบินเพิ่ม แต่ไม่ได้บอกว่าจ้างนักดับเพลิงเพิ่ม"
 },
 "wagner was the first person to do research on south american lizards": {
  "same": [
   {
    "q": "South American lizards",
    "p": "South American lizards"
   },
   {
    "q": "Wagner",
    "p": "Wagner"
   }
  ],
  "para": [
   {
    "q": "do research on",
    "p": "reported some work on",
    "t": 2,
    "th": "research ≈ work (งานวิจัย)"
   }
  ],
  "missing": {
   "q": "the first person",
   "need": "the first to / pioneered / for the first time",
   "th": "ผู้เขียนไม่ได้บอกว่า Wagner เป็นคนแรก"
  },
  "say": "ผู้เขียนเล่าว่า Wagner ศึกษากิ้งก่า แต่ไม่ได้บอกว่าเขาเป็นคนแรกที่ทำ"
 },
 "methods for predicting the earths population have recently changed": {
  "same": [
   {
    "q": "the Earth's population",
    "p": "the Earth's population"
   }
  ],
  "para": [
   {
    "q": "predicting",
    "p": "the most conservative estimates",
    "t": 4,
    "th": "predicting (กริยา) → estimates (คำนาม: การประมาณ)"
   }
  ],
  "missing": {
   "q": "recently changed",
   "need": "new methods / have been revised / changed in recent years",
   "th": "บทความไม่ได้พูดว่าวิธีคาดการณ์ประชากรเปลี่ยนไป"
  },
  "say": "บทความใช้ตัวเลขคาดการณ์ประชากร แต่ไม่ได้บอกว่าวิธีคาดการณ์เพิ่งเปลี่ยน"
 },
 "there was some opposition to the design of the falkirk wheel at first": {
  "same": [
   {
    "q": "the Falkirk Wheel",
    "p": "The Falkirk Wheel"
   }
  ],
  "para": [
   {
    "q": "the design",
    "p": "The eventual winner was a plan",
    "t": 2,
    "th": "design ≈ plan (แบบที่ชนะ)"
   }
  ],
  "missing": {
   "q": "some opposition",
   "need": "objections / criticism / people were against it",
   "th": "บทความไม่มีคำว่ามีคนคัดค้านแบบนี้เลย"
  },
  "say": "บทความบอกว่ามีหลายไอเดียส่งเข้ามา แต่ไม่ได้บอกว่ามีคนคัดค้านแบบที่เลือก"
 },
 "the falkirk wheel is the only boat lift in the world which has steel sections bolted together by hand": {
  "same": [
   {
    "q": "steel sections",
    "p": "steel sections"
   }
  ],
  "para": [
   {
    "q": "the only boat lift",
    "p": "only rotating boat lift",
    "t": 2,
    "th": "ความหมายเดียวกัน เขียนต่างกันนิดเดียว"
   },
   {
    "q": "bolted together by hand",
    "p": "each bolt was hand-tightened",
    "t": 4,
    "th": "by hand (วลี) → hand-tightened (คำคุณศัพท์)"
   }
  ],
  "missing": {
   "q": "the only … bolted together by hand",
   "need": "no other boat lift is bolted by hand / the only one built this way",
   "th": "'only' ในบทความหมายถึงลิฟต์เรือแบบหมุน ไม่ใช่เรื่องขันน็อตด้วยมือ"
  },
  "say": "บทความบอกว่าเป็นลิฟต์เรือแบบหมุนแห่งเดียว และขันน็อตด้วยมือ แต่ไม่ได้บอกว่าแห่งเดียวที่ขันด้วยมือ"
 },
 "the mary rose was the only ship to sink in the battle of 19 july 1545": {
  "same": [
   {
    "q": "19 July 1545",
    "p": "19 July 1545"
   },
   {
    "q": "The Mary Rose",
    "p": "the Mary Rose"
   }
  ],
  "para": [
   {
    "q": "to sink in the battle",
    "p": "sank into the Solent that day",
    "t": 4,
    "th": "sink → sank (เปลี่ยนรูปกริยา), in the battle ≈ that day"
   }
  ],
  "missing": {
   "q": "the only ship",
   "need": "no other ship sank / the only vessel lost",
   "th": "บทความไม่ได้บอกว่าเรือลำอื่นจมหรือไม่"
  },
  "say": "บทความบอกว่าเรือ Mary Rose จมวันนั้น แต่ไม่ได้บอกว่าเป็นลำเดียวที่จม"
 },
 "forsythes findings contradicted previous beliefs on the function of fractals in art": {
  "same": [
   {
    "q": "fractals",
    "p": "fractals"
   }
  ],
  "para": [
   {
    "q": "Forsythe's findings",
    "p": "her results",
    "t": 2,
    "th": "findings = results (ผลการวิจัย)"
   }
  ],
  "missing": {
   "q": "contradicted previous beliefs",
   "need": "went against / disproved / earlier ideas were wrong",
   "th": "ผู้เขียนไม่ได้พูดถึงความเชื่อเดิมเรื่อง fractals เลย"
  },
  "say": "ผู้เขียนเล่าผลงานของ Forsythe และเรื่อง fractals แต่ไม่ได้บอกว่าขัดกับความเชื่อเดิม"
 },
 "it is easier to find meaning in the field of science than in that of art": {
  "same": [
   {
    "q": "science",
    "p": "science"
   },
   {
    "q": "art",
    "p": "art"
   }
  ],
  "para": [
   {
    "q": "find meaning",
    "p": "decoding meaning",
    "t": 2,
    "th": "find meaning ≈ decoding meaning (ถอดความหมาย)"
   }
  ],
  "missing": {
   "q": "easier to find meaning in the field of science than",
   "need": "easier in science than in art / simpler to understand than",
   "th": "ผู้เขียนบอกว่าสองอย่างคล้ายกัน ไม่ได้เทียบว่าอะไรง่ายกว่า"
  },
  "say": "ผู้เขียนบอกว่าศิลปะนามธรรมคล้ายวิทยาศาสตร์ แต่ไม่ได้บอกว่าวิทยาศาสตร์หาความหมายง่ายกว่า"
 },
 "silk yarn makes up the majority of silk currently exported from china": {
  "same": [
   {
    "q": "silk yarn",
    "p": "silk yarn"
   },
   {
    "q": "China",
    "p": "China"
   }
  ],
  "para": [
   {
    "q": "exported from China",
    "p": "exporter",
    "t": 4,
    "th": "exported (กริยา) → exporter (คำนาม)"
   },
   {
    "q": "the majority",
    "p": "almost two thirds",
    "t": 1,
    "th": "majority ≈ two thirds แต่หมายถึงการผลิตของจีน ไม่ใช่เส้นด้าย"
   }
  ],
  "missing": {
   "q": "makes up the majority",
   "need": "most of China's silk exports are yarn / yarn is the main export",
   "th": "บทความไม่ได้แยกว่าส่งออกเส้นด้ายไหมกี่ส่วน"
  },
  "say": "บทความบอกว่าจีนส่งออกไหมดิบและเส้นด้ายไหมมากที่สุด แต่ไม่ได้บอกว่าเส้นด้ายเป็นส่วนใหญ่"
 },
 "very few experts agree that the movement of aphids can be considered migration": {
  "same": [
   {
    "q": "the movement of aphids",
    "p": "the movement of aphids"
   }
  ],
  "para": [
   {
    "q": "can be considered migration",
    "p": "can also be considered migration",
    "t": 2,
    "th": "ความหมายเดียวกัน เขียนต่างกันนิดเดียว"
   },
   {
    "q": "experts",
    "p": "biologists define it differently",
    "t": 1,
    "th": "experts (คำรวม) ครอบคลุม biologists (นักชีววิทยา)"
   }
  ],
  "missing": {
   "q": "Very few experts agree",
   "need": "most experts disagree / only a few accept / little agreement",
   "th": "บทความไม่ได้บอกว่ามีผู้เชี่ยวชาญกี่คนที่เห็นด้วย"
  },
  "say": "บทความบอกว่าการย้ายถิ่นของเพลี้ยนับเป็น migration ได้ แต่ไม่ได้บอกว่ามีคนเห็นด้วยกี่คน"
 },
 "twins are at greater risk of developing certain illnesses than non twins": {
  "same": [
   {
    "q": "Twins",
    "p": "twins"
   }
  ],
  "para": [
   {
    "q": "at greater risk of",
    "p": "vulnerability to the disease",
    "t": 2,
    "th": "at risk ≈ vulnerability (ความเสี่ยง)"
   },
   {
    "q": "illnesses",
    "p": "an ailment",
    "t": 2,
    "th": "illness = ailment = disease (โรค)"
   }
  ],
  "missing": {
   "q": "than non-twins",
   "need": "compared with non-twins / people who are not twins / single births",
   "th": "บทความเทียบแฝดแท้กับแฝดเทียม ไม่ได้เทียบกับคนที่ไม่ใช่แฝด"
  },
  "say": "บทความเทียบแฝดสองแบบกันเอง ไม่ได้บอกว่าแฝดเสี่ยงเป็นโรคมากกว่าคนทั่วไป"
 },
 "bouchard advertised in newspapers for twins who had been separated at birth": {
  "same": [
   {
    "q": "twins who had been separated at birth",
    "p": "twins who had been separated at birth"
   },
   {
    "q": "Bouchard",
    "p": "Bouchard"
   }
  ],
  "para": [],
  "missing": {
   "q": "advertised in newspapers",
   "need": "placed adverts / newspaper advertisements / recruited through the press",
   "th": "บทความไม่ได้บอกว่า Bouchard หาแฝดด้วยวิธีไหน"
  },
  "say": "บทความบอกว่าแฝดที่ถูกแยกกันมาที่แล็บของ Bouchard แต่ไม่ได้บอกว่าหาผ่านโฆษณาหนังสือพิมพ์"
 },
 "background music has more effect on some people than on others": {
  "same": [
   {
    "q": "Background music",
    "p": "background music"
   }
  ],
  "para": [
   {
    "q": "effect",
    "p": "The effects of sound",
    "t": 2,
    "th": "ความหมายเดียวกัน เขียนต่างกันนิดเดียว"
   },
   {
    "q": "people",
    "p": "the audience",
    "t": 1,
    "th": "people (คำรวม) ครอบคลุม the audience (คนดู)"
   }
  ],
  "missing": {
   "q": "more effect on some people than on others",
   "need": "affects people differently / some viewers react more than others",
   "th": "บทความไม่ได้เทียบว่าคนแต่ละคนได้รับผลจากเพลงต่างกัน"
  },
  "say": "บทความบอกว่าเพลงประกอบช่วยเพิ่มอารมณ์ แต่ไม่ได้บอกว่ามีผลกับบางคนมากกว่าคนอื่น"
 },
 "a complex idea can be explained more clearly in a sentence than in a single word": {
  "same": [],
  "para": [
   {
    "q": "a sentence",
    "p": "a whole sentence",
    "t": 2,
    "th": "ความหมายเดียวกัน เขียนต่างกันนิดเดียว"
   },
   {
    "q": "explained",
    "p": "express",
    "t": 2,
    "th": "explain ≈ express (บอก/อธิบาย)"
   },
   {
    "q": "in a single word",
    "p": "in one word",
    "t": 2,
    "th": "a single word = one word (คำเดียว)"
   }
  ],
  "missing": {
   "q": "more clearly",
   "need": "clearer / easier to understand / better than",
   "th": "บทความไม่ได้เทียบว่าแบบไหนชัดเจนกว่า"
  },
  "say": "บทความบอกว่าบางภาษาใช้คำเดียวแทนทั้งประโยคได้ แต่ไม่ได้บอกว่าแบบไหนชัดกว่า"
 },
 "the cork oak has the thickest bark of any living tree": {
  "same": [
   {
    "q": "The cork oak",
    "p": "the cork oak"
   },
   {
    "q": "bark",
    "p": "bark"
   }
  ],
  "para": [
   {
    "q": "has … bark",
    "p": "Its bark grows up to 20 cm in thickness",
    "t": 4,
    "th": "thick (คุณศัพท์) → thickness (คำนาม) หนา 20 ซม."
   }
  ],
  "missing": {
   "q": "the thickest bark of any living tree",
   "need": "thicker than any other tree / the thickest / no tree has thicker bark",
   "th": "บทความบอกว่าหนา 20 ซม. แต่ไม่ได้เทียบกับต้นไม้อื่น"
  },
  "say": "บทความบอกว่าเปลือกหนามาก แต่ไม่ได้บอกว่าหนาที่สุดในบรรดาต้นไม้ทั้งหมด"
 },
 "the number of people buying dolls has grown over the centuries": {
  "same": [
   {
    "q": "over the centuries",
    "p": "over the centuries"
   },
   {
    "q": "dolls",
    "p": "dolls"
   }
  ],
  "para": [
   {
    "q": "The number of people … has grown",
    "p": "more and more people are joining in",
    "t": 4,
    "th": "number has grown → more and more people (แต่พูดถึงคนขายของออนไลน์)"
   }
  ],
  "missing": {
   "q": "The number of people buying dolls",
   "need": "more people buy dolls / doll sales rose / doll buyers increased",
   "th": "บทความพูดถึงวัสดุตุ๊กตาที่เปลี่ยน ไม่ได้บอกว่าคนซื้อเพิ่ม"
  },
  "say": "บทความบอกว่าวัสดุทำตุ๊กตาเปลี่ยนไปตามยุค ไม่ได้บอกว่าคนซื้อตุ๊กตาเพิ่มขึ้น"
 },
 "arranging a stamp collection by the size of the stamps is less common than other methods": {
  "same": [],
  "para": [
   {
    "q": "Arranging a stamp collection",
    "p": "arrange their stamps",
    "t": 4,
    "th": "Arranging (คำนาม -ing) → arrange (กริยา)"
   },
   {
    "q": "other methods",
    "p": "commonplace principles",
    "t": 2,
    "th": "methods ≈ principles (วิธีจัด)"
   }
  ],
  "missing": {
   "q": "by the size of the stamps",
   "need": "by size / according to how big they are / large and small stamps",
   "th": "บทความยกตัวอย่างจัดตามประเทศหรือภาพ ไม่มีจัดตามขนาด"
  },
  "say": "บทความบอกการจัดแสตมป์ตามประเทศหรือตามภาพ ไม่ได้พูดถึงการจัดตามขนาดเลย"
 },
 "it is difficult to attract students onto courses that do not focus on a career": {
  "same": [
   {
    "q": "a career",
    "p": "a career"
   }
  ],
  "para": [
   {
    "q": "attract students onto courses",
    "p": "can sign up for the course",
    "t": 4,
    "th": "attract students onto courses ≈ students sign up (สมัครเรียน)"
   }
  ],
  "missing": {
   "q": "difficult to attract",
   "need": "hard to recruit / few students enrol / unpopular courses",
   "th": "บทความไม่ได้บอกว่าหานักศึกษาเข้าเรียนยาก"
  },
  "say": "บทความบอกว่านักศึกษาเรียนเพื่ออาชีพได้หลายสาขา แต่ไม่ได้บอกว่าคอร์สอื่นหานักศึกษายาก"
 },
 "bingham returned to find evidence for his theory": {
  "same": [
   {
    "q": "Bingham",
    "p": "Bingham"
   }
  ],
  "para": [
   {
    "q": "find evidence for his theory",
    "p": "prove this belief",
    "t": 2,
    "th": "find evidence for = prove, theory = belief"
   }
  ],
  "missing": {
   "q": "returned",
   "need": "went back to Machu Picchu / revisited the site / a second expedition",
   "th": "บทความไม่ได้บอกว่าเขากลับไปที่เมืองนี้อีก (returning ในบทความคือกลับบ้านหลังทริป)"
  },
  "say": "บทความบอกว่าเขาพยายามพิสูจน์ความเชื่อ แต่ไม่ได้บอกว่าเขากลับไปที่นั่นเพื่อหาหลักฐาน"
 },
 "bilingual people are better at guessing words before they are finished": {
  "same": [
   {
    "q": "before … finished",
    "p": "before the word is finished"
   }
  ],
  "para": [
   {
    "q": "guessing words",
    "p": "guess what that word might be",
    "t": 4,
    "th": "guessing (gerund) → guess (กริยา)"
   }
  ],
  "missing": {
   "q": "better at guessing",
   "need": "bilinguals guess faster / more accurately than monolinguals",
   "th": "บทความบอกว่าสมองทุกคนเดาคำได้ ไม่ได้บอกว่าคนสองภาษาเดาเก่งกว่า"
  },
  "say": "ทุกคนเดาคำก่อนฟังจบ แต่บทความไม่ได้บอกว่าคนสองภาษาเดาเก่งกว่าคนภาษาเดียว"
 },
 "fewer bilingual people than monolingual people suffer from brain disease in old age": {
  "same": [
   {
    "q": "brain disease",
    "p": "brain disease"
   }
  ],
  "para": [
   {
    "q": "in old age",
    "p": "Older bilinguals",
    "t": 4,
    "th": "old age (คำนาม) → older (คำคุณศัพท์)"
   },
   {
    "q": "bilingual people … monolingual people",
    "p": "bilingual patients … monolingual patients",
    "t": 1,
    "th": "people คำกว้าง ครอบคลุม patients"
   }
  ],
  "missing": {
   "q": "Fewer",
   "need": "a smaller number / less likely to get the disease",
   "th": "บทความบอกว่าอาการเริ่มช้ากว่า 5 ปี ไม่ได้บอกว่าคนป่วยน้อยกว่า"
  },
  "say": "คนสองภาษาเริ่มมีอาการช้ากว่า แต่บทความไม่ได้บอกว่าจำนวนคนป่วยน้อยกว่า"
 },
 "nowadays most glass is produced by large international manufacturers": {
  "same": [
   {
    "q": "manufacturers",
    "p": "manufacturers"
   }
  ],
  "para": [
   {
    "q": "Nowadays",
    "p": "Today",
    "t": 2,
    "th": "Nowadays = Today"
   },
   {
    "q": "international",
    "p": "global market",
    "t": 2,
    "th": "international ≈ global"
   }
  ],
  "missing": {
   "q": "large international manufacturers",
   "need": "most glass comes from a few big multinational firms",
   "th": "บทความบอกแค่ว่าตลาดแข่งกันระดับโลก ไม่ได้บอกว่าใครผลิตแก้วส่วนใหญ่"
  },
  "say": "อุตสาหกรรมแก้วแข่งกันในตลาดโลกจริง แต่บทความไม่ได้บอกว่าบริษัทใหญ่ผลิตแก้วส่วนใหญ่"
 },
 "european lynx population growth has exceeded expectations": {
  "same": [
   {
    "q": "European … population",
    "p": "The European population"
   }
  ],
  "para": [
   {
    "q": "population growth",
    "p": "has tripled since 1970",
    "t": 1,
    "th": "growth (เพิ่มขึ้น) คำกว้าง ครอบคลุม tripled (เพิ่ม 3 เท่า)"
   }
  ],
  "missing": {
   "q": "exceeded expectations",
   "need": "more than expected / faster than predicted / surprisingly",
   "th": "บทความให้แค่ตัวเลข ไม่ได้เทียบกับที่คาดไว้เลย"
  },
  "say": "ประชากรลิงซ์เพิ่ม 3 เท่าจริง แต่บทความไม่ได้บอกว่าเกินความคาดหมาย"
 },
 "banks have been mismanaged to a greater extent than other businesses": {
  "same": [
   {
    "q": "Banks",
    "p": "banks"
   }
  ],
  "para": [
   {
    "q": "Banks have been mismanaged",
    "p": "bank directors and management and their widely publicised failures",
    "t": 4,
    "th": "mismanaged (กริยา) → management … failures (คำนาม)"
   }
  ],
  "missing": {
   "q": "to a greater extent than other businesses",
   "need": "worse than other companies / more than other sectors",
   "th": "บทความพูดถึงความล้มเหลวของธนาคาร แต่ไม่ได้เทียบกับธุรกิจอื่น"
  },
  "say": "ธนาคารบริหารผิดพลาดจริง แต่บทความไม่ได้บอกว่าแย่กว่าธุรกิจอื่น"
 },
 "it was found that most visitors started searching on the website by geographical location": {
  "same": [
   {
    "q": "by geographical location",
    "p": "by geographical location"
   }
  ],
  "para": [
   {
    "q": "searching on the website",
    "p": "On the website, visitors can search",
    "t": 4,
    "th": "searching (gerund) → can search (กริยา)"
   }
  ],
  "missing": {
   "q": "most visitors started searching",
   "need": "the majority first searched / began by searching by location",
   "th": "บทความบอกว่าค้นได้หลายแบบ ไม่ได้บอกว่าคนส่วนใหญ่เริ่มค้นด้วยสถานที่"
  },
  "say": "เว็บค้นหาตามสถานที่ได้จริง แต่บทความไม่ได้บอกว่าคนส่วนใหญ่เริ่มค้นแบบนี้"
 },
 "visitors like staying in small hotels in new zealand rather than in larger ones": {
  "same": [
   {
    "q": "small",
    "p": "small"
   }
  ],
  "para": [
   {
    "q": "Visitors like",
    "p": "visitors enjoy",
    "t": 2,
    "th": "like = enjoy"
   },
   {
    "q": "rather than in larger ones",
    "p": "don't want to be 'one of the crowd'",
    "t": 2,
    "th": "ไม่อยากอยู่ในฝูงชน ฟังคล้ายไม่ชอบที่ใหญ่ แต่พูดถึงกิจกรรม"
   }
  ],
  "missing": {
   "q": "staying in small hotels",
   "need": "prefer small hotels / small accommodation over big hotels",
   "th": "บทความไม่ได้พูดถึงขนาดโรงแรมที่นักท่องเที่ยวชอบเลย"
  },
  "say": "บทความพูดถึงกิจกรรมที่มีคนน้อย ไม่ได้บอกว่านักท่องเที่ยวชอบโรงแรมเล็ก"
 },
 "the non experts in moffats study all responded in a predictable way": {
  "same": [
   {
    "q": "non-experts",
    "p": "non-experts"
   }
  ],
  "para": [
   {
    "q": "Moffat's study",
    "p": "A study by computer scientist David Moffat",
    "t": 4,
    "th": "Moffat's study → a study by … Moffat (เปลี่ยนโครงสร้าง)"
   },
   {
    "q": "predictable",
    "p": "might have been expected",
    "t": 4,
    "th": "predictable ≈ expected แต่ในบทความพูดถึงผู้เชี่ยวชาญ"
   }
  ],
  "missing": {
   "q": "all responded in a predictable way",
   "need": "every non-expert reacted as expected / all gave predictable answers",
   "th": "บทความไม่ได้บอกว่าคนที่ไม่ใช่ผู้เชี่ยวชาญ 'ทุกคน' ตอบแบบคาดเดาได้"
  },
  "say": "บทความบอกแค่ว่าคนมักไม่ชอบเพลงที่คิดว่าคอมแต่ง ไม่ได้บอกว่าคนทั่วไปทุกคนตอบแบบเดาได้"
 },
 "the trees planted by the dutch produced larger quantities of cinnamon than the wild trees": {
  "same": [],
  "para": [
   {
    "q": "the wild trees",
    "p": "wild trees",
    "t": 2,
    "th": "ความหมายเดียวกัน เขียนต่างกันนิดเดียว"
   },
   {
    "q": "The trees planted by the Dutch",
    "p": "the Dutch began cultivating their own cinnamon trees",
    "t": 2,
    "th": "planted ≈ cultivating (ปลูก)"
   }
  ],
  "missing": {
   "q": "produced larger quantities of cinnamon than",
   "need": "yielded more / more productive than the wild trees",
   "th": "บทความบอกว่าดัตช์ปลูกเพื่อเสริม แต่ไม่ได้เทียบว่าได้ผลผลิตมากกว่า"
  },
  "say": "ดัตช์ปลูกต้นอบเชยเองจริง แต่บทความไม่ได้บอกว่าให้ผลผลิตมากกว่าต้นป่า"
 },
 "coconuts found on the west coast of america were a different type from those found on the east coast": {
  "same": [
   {
    "q": "west coast of America",
    "p": "west coast of America"
   },
   {
    "q": "east coast",
    "p": "east coast"
   }
  ],
  "para": [
   {
    "q": "Coconuts found",
    "p": "coconuts discovered",
    "t": 2,
    "th": "found = discovered"
   }
  ],
  "missing": {
   "q": "a different type",
   "need": "a different variety / another kind / not the same species",
   "th": "บทความพูดถึงที่มาของมะพร้าว ไม่ได้บอกว่าเป็นคนละพันธุ์"
  },
  "say": "ที่มาของมะพร้าวฝั่งตะวันตกยังถกเถียงกัน แต่บทความไม่ได้บอกว่าต่างพันธุ์กับฝั่งตะวันออก"
 },
 "coconuts are cultivated in different ways in america and the pacific": {
  "same": [
   {
    "q": "in America",
    "p": "In America"
   },
   {
    "q": "the Pacific",
    "p": "the Pacific"
   }
  ],
  "para": [
   {
    "q": "different",
    "p": "diametrically opposed",
    "t": 2,
    "th": "different ≈ opposed แต่พูดถึงที่มา ไม่ใช่วิธีปลูก"
   }
  ],
  "missing": {
   "q": "cultivated in different ways",
   "need": "grown / farmed differently, different farming methods",
   "th": "บทความไม่มีเรื่องวิธีปลูกมะพร้าวในอเมริกาหรือแปซิฟิกเลย"
  },
  "say": "บทความพูดถึงที่มาของมะพร้าว ไม่ได้พูดถึงวิธีปลูกในแต่ละที่"
 },
 "steam ships sometimes used the ocean route to travel between london and china": {
  "same": [
   {
    "q": "Steam ships",
    "p": "Steam ships"
   }
  ],
  "para": [
   {
    "q": "used",
    "p": "could make use of",
    "t": 4,
    "th": "used (กริยา) → make use of (use เป็นคำนาม)"
   },
   {
    "q": "between London and China",
    "p": "between Britain and China",
    "t": 1,
    "th": "Britain คำกว้าง ครอบคลุม London"
   }
  ],
  "missing": {
   "q": "sometimes used the ocean route",
   "need": "steam ships also / occasionally sailed the long ocean route",
   "th": "บทความบอกว่าเรือกลไฟใช้คลองสุเอซได้ ไม่ได้บอกว่าบางครั้งใช้ทางมหาสมุทร"
  },
  "say": "เรือใบต้องใช้ทางมหาสมุทร แต่บทความไม่ได้บอกว่าเรือกลไฟเคยใช้ทางนั้นด้วย"
 },
 "it is more difficult to measure some emotions than others": {
  "same": [],
  "para": [
   {
    "q": "to measure",
    "p": "to be measured",
    "t": 4,
    "th": "active → passive"
   },
   {
    "q": "emotions",
    "p": "inner states of pleasure and displeasure",
    "t": 1,
    "th": "emotions คำกว้าง ครอบคลุม pleasure / displeasure"
   }
  ],
  "missing": {
   "q": "more difficult",
   "need": "harder to measure / some feelings are easier to measure than others",
   "th": "บทความบอกว่าวัดความสุขได้ แต่ไม่ได้เทียบว่าอารมณ์ไหนวัดยากกว่า"
  },
  "say": "บทความพูดถึงการวัดความสุข แต่ไม่ได้บอกว่าอารมณ์บางอย่างวัดยากกว่าอย่างอื่น"
 },
 "watsons ideas have been most influential on governments outside america": {
  "same": [
   {
    "q": "governments",
    "p": "governments"
   }
  ],
  "para": [
   {
    "q": "Watson's ideas",
    "p": "Watson's reductive model",
    "t": 2,
    "th": "ideas ≈ model (แนวคิด)"
   },
   {
    "q": "have been … influential",
    "p": "is now widely applied",
    "t": 2,
    "th": "influential ≈ widely applied (ถูกนำไปใช้มาก)"
   }
  ],
  "missing": {
   "q": "most influential on governments outside America",
   "need": "more influential abroad than in the US / especially outside America",
   "th": "บทความยกตัวอย่างอังกฤษ แต่ไม่ได้บอกว่านอกอเมริกาได้รับอิทธิพลมากที่สุด"
  },
  "say": "แนวคิดของวัตสันถูกใช้ในอังกฤษจริง แต่บทความไม่ได้บอกว่านอกอเมริกาใช้มากที่สุด"
 },
 "playing with dolls was found to benefit girls writing more than boys writing": {
  "same": [
   {
    "q": "dolls",
    "p": "dolls"
   }
  ],
  "para": [
   {
    "q": "Playing with dolls",
    "p": "played with dolls",
    "t": 4,
    "th": "playing (gerund) → played (กริยา)"
   },
   {
    "q": "benefit … writing",
    "p": "wrote longer and better-structured stories",
    "t": 4,
    "th": "writing (คำนาม) → wrote (กริยา) เขียนได้ดีขึ้น"
   }
  ],
  "missing": {
   "q": "girls' writing more than boys' writing",
   "need": "girls benefited more than boys / a difference between boys and girls",
   "th": "บทความพูดถึงเด็กรวมๆ ไม่ได้แยกเด็กหญิงกับเด็กชายเลย"
  },
  "say": "เล่นตุ๊กตาช่วยให้เด็กเขียนดีขึ้นจริง แต่บทความไม่ได้เทียบเด็กหญิงกับเด็กชาย"
 },
 "staff should be allowed to choose when they take breaks during the working day": {
  "same": [
   {
    "q": "breaks during the working day",
    "p": "breaks during the working day"
   }
  ],
  "para": [
   {
    "q": "be allowed",
    "p": "allowing",
    "t": 4,
    "th": "be allowed (passive) → allowing (active)"
   }
  ],
  "missing": {
   "q": "to choose when",
   "need": "staff decide when / flexible break times",
   "th": "ผู้เขียนพูดถึงการให้พักอย่างพอเพียง ไม่ได้บอกว่าให้พนักงานเลือกเวลาเอง"
  },
  "say": "ผู้เขียนแนะนำให้มีเวลาพักพอ แต่ไม่ได้ให้ความเห็นว่าพนักงานควรเลือกเวลาพักเอง"
 },
 "henderson and notman were surprised by the results of their 1865 experiment": {
  "same": [
   {
    "q": "1865",
    "p": "1865"
   }
  ],
  "para": [
   {
    "q": "experiment",
    "p": "experiments",
    "t": 2,
    "th": "ความหมายเดียวกัน เขียนต่างกันนิดเดียว"
   },
   {
    "q": "Henderson and Notman",
    "p": "The two men",
    "t": 1,
    "th": "ชื่อสองคน → The two men (คำกว้างแทนชื่อ)"
   }
  ],
  "missing": {
   "q": "were surprised by the results",
   "need": "surprised / unexpected results / did not expect",
   "th": "บทความไม่ได้พูดถึงผลการทดลองหรือความรู้สึกของทั้งสองคนเลย"
  },
  "say": "ทั้งสองทดลองด้วยกันในปี 1865 จริง แต่บทความไม่ได้บอกว่าเขาประหลาดใจกับผล"
 },
 "the studio that henderson opened in 1866 was close to his home": {
  "same": [
   {
    "q": "in 1866",
    "p": "In 1866"
   }
  ],
  "para": [
   {
    "q": "The studio that Henderson opened",
    "p": "to open a photographic studio",
    "t": 4,
    "th": "the studio that … opened → to open a studio (เปลี่ยนโครงสร้าง)"
   }
  ],
  "missing": {
   "q": "close to his home",
   "need": "near his house / next to where he lived",
   "th": "บทความไม่ได้บอกว่าสตูดิโออยู่ที่ไหน หรือใกล้บ้านไหม"
  },
  "say": "เขาเปิดสตูดิโอปี 1866 จริง แต่บทความไม่ได้บอกว่าอยู่ใกล้บ้าน"
 },
 "google was inspired to adopt flexibility by the success of general electric": {
  "same": [
   {
    "q": "General Electric",
    "p": "General Electric"
   },
   {
    "q": "Google",
    "p": "Google"
   }
  ],
  "para": [
   {
    "q": "adopt flexibility",
    "p": "embraced (at least in part) these kinds of flexible structures",
    "t": 4,
    "th": "adopt ≈ embraced, flexibility (คำนาม) → flexible (คุณศัพท์)"
   }
  ],
  "missing": {
   "q": "was inspired … by the success of General Electric",
   "need": "Google followed GE's example / because GE succeeded",
   "th": "บทความเล่าแยกกันว่าสองบริษัทใช้ความยืดหยุ่น ไม่ได้บอกว่า Google ได้แรงบันดาลใจจาก GE"
  },
  "say": "ทั้งสองบริษัทใช้โครงสร้างยืดหยุ่นจริง แต่บทความไม่ได้บอกว่า Google ทำตามเพราะเห็น GE สำเร็จ"
 },
 "slow language development in children is likely to prove disappointing to their parents": {
  "same": [
   {
    "q": "language development",
    "p": "language development"
   },
   {
    "q": "parents",
    "p": "parents"
   }
  ],
  "para": [],
  "missing": {
   "q": "disappointing",
   "need": "parents feel disappointed / let down / upset",
   "th": "ผู้เขียนไม่ได้พูดถึงความรู้สึกผิดหวังของพ่อแม่ หรือพัฒนาการที่ช้าเลย"
  },
  "say": "ผู้เขียนพูดถึงความเชื่อของพ่อแม่เรื่องภาษาลูก แต่ไม่ได้ให้ความเห็นว่าพ่อแม่จะผิดหวัง"
 },
 "play helps children to develop their artistic talents": {
  "same": [
   {
    "q": "Play",
    "p": "play"
   }
  ],
  "para": [
   {
    "q": "helps children to develop",
    "p": "benefit the development of the whole child",
    "t": 4,
    "th": "develop (กริยา) → development (คำนาม)"
   }
  ],
  "missing": {
   "q": "artistic talents",
   "need": "art / artistic ability / talent in the arts",
   "th": "ผู้เขียนไม่ได้พูดถึงศิลปะเลย คำว่า creative ในบทความหมายถึงแก้ปัญหา"
  },
  "say": "ผู้เขียนบอกว่าการเล่นช่วยหลายด้าน แต่ไม่ได้ให้ความเห็นเรื่องพรสวรรค์ทางศิลปะ"
 },
 "the recent studies of bees used different methods of measuring age related decline": {
  "same": [],
  "para": [
   {
    "q": "age-related decline",
    "p": "age-related declines",
    "t": 2,
    "th": "ความหมายเดียวกัน เขียนต่างกันนิดเดียว"
   },
   {
    "q": "The recent studies of bees",
    "p": "recent bee studies",
    "t": 4,
    "th": "studies of bees → bee studies (เปลี่ยนโครงสร้าง)"
   }
  ],
  "missing": {
   "q": "different methods of measuring",
   "need": "different techniques / measured in different ways",
   "th": "บทความบอกว่าผลต่างกัน (mixed) ไม่ได้บอกว่าใช้วิธีวัดต่างกัน"
  },
  "say": "ผลการศึกษาผึ้งออกมาไม่เหมือนกัน แต่บทความไม่ได้บอกว่าใช้วิธีวัดต่างกัน"
 },
 "improvements in the quality of tv wildlife documentaries have resulted in increased numbers of zoo visitors": {
  "same": [
   {
    "q": "documentaries",
    "p": "documentaries"
   }
  ],
  "para": [
   {
    "q": "Improvements in the quality of TV wildlife documentaries",
    "p": "television documentaries are becoming ever more detailed and impressive",
    "t": 4,
    "th": "improvements (คำนาม) → becoming ever more … (ดีขึ้นเรื่อยๆ)"
   }
  ],
  "missing": {
   "q": "resulted in increased numbers of zoo visitors",
   "need": "led to more people visiting zoos / a rise in zoo visitors",
   "th": "บทความไม่ได้บอกว่าสารคดีทำให้คนไปสวนสัตว์มากขึ้น"
  },
  "say": "สารคดีดีขึ้นจริง แต่บทความไม่ได้บอกว่าทำให้คนไปสวนสัตว์มากขึ้น (the numbers are increasing พูดเรื่องอื่น)"
 },
 "studying animals in zoos is less stressful for the animals than studying them in the wild": {
  "same": [
   {
    "q": "animals in zoos",
    "p": "animals in zoos"
   }
  ],
  "para": [
   {
    "q": "Studying",
    "p": "undertake research",
    "t": 2,
    "th": "studying ≈ research"
   }
  ],
  "missing": {
   "q": "less stressful for the animals",
   "need": "less stress for the animals / animals feel calmer",
   "th": "บทความบอกว่าเสี่ยงน้อยกว่า (less risk) ไม่ได้บอกว่าสัตว์เครียดน้อยกว่า"
  },
  "say": "การวิจัยในสวนสัตว์เสี่ยงน้อยกว่าจริง แต่บทความไม่ได้บอกว่าสัตว์เครียดน้อยกว่า"
 },
 "the creatures most in danger from ocean trash are certain seabirds": {
  "same": [
   {
    "q": "ocean trash",
    "p": "ocean trash"
   },
   {
    "q": "certain seabirds",
    "p": "certain seabirds"
   }
  ],
  "para": [
   {
    "q": "in danger",
    "p": "at risk of dying out",
    "t": 2,
    "th": "in danger = at risk"
   }
  ],
  "missing": {
   "q": "most in danger",
   "need": "the most threatened / at greatest risk / more than any other creature",
   "th": "บทความยกนกทะเลเป็นแค่ตัวอย่าง ไม่ได้บอกว่าเสี่ยงที่สุด"
  },
  "say": "บทความใช้นกทะเลเป็นแค่ตัวอย่าง ไม่ได้บอกว่าเป็นสัตว์ที่เสี่ยงที่สุด"
 },
 "some mussels choose to eat plastic in preference to their natural diet": {
  "same": [
   {
    "q": "mussels",
    "p": "mussels"
   }
  ],
  "para": [
   {
    "q": "eat plastic",
    "p": "eating trash",
    "t": 1,
    "th": "trash (ขยะ) คำกว้าง ครอบคลุม plastic"
   }
  ],
  "missing": {
   "q": "choose … in preference to their natural diet",
   "need": "prefer plastic / choose plastic over their usual food",
   "th": "บทความบอกว่าหอยกินพลาสติกแล้วไม่เป็นไร ไม่ได้บอกว่าเลือกกินแทนอาหารปกติ"
  },
  "say": "หอยกินพลาสติกแล้วไม่เครียด แต่บทความไม่ได้บอกว่ามันเลือกกินพลาสติกแทนอาหารปกติ"
 },
 "the voc was the worlds first major trading company": {
  "same": [
   {
    "q": "The VOC was the",
    "p": "the VOC was the"
   }
  ],
  "para": [
   {
    "q": "trading company",
    "p": "a trading corporation",
    "t": 2,
    "th": "company = corporation"
   },
   {
    "q": "world's",
    "p": "in the world",
    "t": 4,
    "th": "world's (แสดงความเป็นเจ้าของ) → in the world"
   }
  ],
  "missing": {
   "q": "first",
   "need": "the first / the earliest / no company before it",
   "th": "บทความบอกว่ารวยที่สุด ไม่ได้บอกว่าเป็นบริษัทแรก"
  },
  "say": "VOC รวยที่สุดในโลกจริง แต่บทความไม่ได้บอกว่าเป็นบริษัทการค้าใหญ่แห่งแรก"
 },
 "participants in the santa cruz study were more accurate at identifying the laughs of friends than those of strangers": {
  "same": [
   {
    "q": "Participants",
    "p": "Participants"
   },
   {
    "q": "friends … strangers",
    "p": "friends or strangers"
   }
  ],
  "para": [
   {
    "q": "accurate",
    "p": "correct",
    "t": 2,
    "th": "accurate = correct"
   },
   {
    "q": "the Santa Cruz study",
    "p": "In one study … Santa Cruz",
    "t": 4,
    "th": "Santa Cruz study → a study … at Santa Cruz"
   }
  ],
  "missing": {
   "q": "more accurate … than those of strangers",
   "need": "guessed friends' laughs more correctly than strangers' laughs",
   "th": "บทความบอกแค่ว่าเดาถูกราว 60% ไม่ได้แยกว่าเสียงเพื่อนหรือคนแปลกหน้าเดาถูกมากกว่า"
  },
  "say": "ผู้เขียนให้แค่ผลรวมว่าเดาถูก 60% ไม่ได้บอกว่าเดาเสียงเพื่อนแม่นกว่าคนแปลกหน้า"
 },
 "when moore started at the royal college of art its reputation for teaching sculpture was excellent": {
  "same": [
   {
    "q": "the Royal College of Art",
    "p": "the Royal College of Art"
   }
  ],
  "para": [
   {
    "q": "started",
    "p": "began",
    "t": 2,
    "th": "started = began"
   }
  ],
  "missing": {
   "q": "its reputation for teaching sculpture was excellent",
   "need": "famous / well known / highly regarded for teaching sculpture",
   "th": "บทความไม่ได้พูดถึงชื่อเสียงของวิทยาลัยเลย"
  },
  "say": "มัวร์ได้ทุนไปเรียนที่วิทยาลัยจริง แต่บทความไม่ได้บอกว่าวิทยาลัยมีชื่อเสียงด้านสอนปั้น"
 },
 "the trocadero museums mayan sculpture attracted a lot of public interest": {
  "same": [
   {
    "q": "Trocadero Museum",
    "p": "Trocadero Museum"
   },
   {
    "q": "Mayan sculpture",
    "p": "Mayan sculpture"
   }
  ],
  "para": [
   {
    "q": "attracted … interest",
    "p": "Moore became fascinated",
    "t": 2,
    "th": "attracted interest ≈ fascinated แต่เป็นมัวร์คนเดียว"
   }
  ],
  "missing": {
   "q": "a lot of public interest",
   "need": "popular with the public / many visitors came to see it",
   "th": "บทความพูดถึงแค่ความรู้สึกของมัวร์ ไม่ได้พูดถึงคนทั่วไป"
  },
  "say": "มัวร์ชอบรูปปั้นนี้มาก แต่บทความไม่ได้บอกว่าคนทั่วไปสนใจมันมาก"
 },
 "local families have told whaley about some traditional uses of huarango products": {
  "same": [
   {
    "q": "local families",
    "p": "local families"
   }
  ],
  "para": [
   {
    "q": "traditional uses",
    "p": "For centuries the huarango tree was vital",
    "t": 2,
    "th": "traditional ≈ for centuries (ใช้กันมานาน)"
   }
  ],
  "missing": {
   "q": "have told Whaley",
   "need": "families explained to / taught Whaley; Whaley learned from them",
   "th": "บทความไม่ได้บอกว่าครอบครัวในท้องถิ่นเล่าให้ Whaley ฟัง"
  },
  "say": "บทความเล่าการใช้ต้นฮัวรังโกแบบดั้งเดิม แต่ไม่ได้บอกว่าครอบครัวเป็นคนเล่าให้ Whaley ฟัง"
 },
 "whaley has plans to go to africa to set up a similar project": {
  "same": [
   {
    "q": "Africa",
    "p": "Africa"
   }
  ],
  "para": [
   {
    "q": "a similar project",
    "p": "his project as a model",
    "t": 2,
    "th": "similar project ≈ project as a model (ต้นแบบ)"
   },
   {
    "q": "set up",
    "p": "rolled out",
    "t": 2,
    "th": "set up ≈ rolled out (นำไปใช้)"
   }
  ],
  "missing": {
   "q": "has plans to go to Africa",
   "need": "intends to travel to Africa / will go there himself",
   "th": "Whaley แค่บอกว่าเป็นความหวังให้แอฟริกา ไม่ได้บอกว่าจะไปเอง"
  },
  "say": "โครงการอาจเป็นต้นแบบให้แอฟริกาได้ แต่บทความไม่ได้บอกว่า Whaley วางแผนจะไปเอง"
 },
 "la gomera is the most mountainous of all the canary islands": {
  "same": [
   {
    "q": "La Gomera",
    "p": "La Gomera"
   },
   {
    "q": "mountainous",
    "p": "mountainous"
   }
  ],
  "para": [],
  "missing": {
   "q": "the most mountainous of all",
   "need": "the most mountainous / more mountainous than the other islands",
   "th": "บทความบอกแค่ว่าเกาะนี้มีภูเขา ไม่ได้เทียบกับเกาะอื่น"
  },
  "say": "เกาะนี้มีภูเขาจริง แต่บทความไม่ได้บอกว่ามีภูเขามากที่สุดในหมู่เกาะคานารี"
 },
 "there is a contrast between the moral principles of different businesses": {
  "same": [
   {
    "q": "moral principles",
    "p": "moral principles"
   },
   {
    "q": "businesses",
    "p": "businesses"
   }
  ],
  "para": [],
  "missing": {
   "q": "a contrast between … different businesses",
   "need": "some businesses have different / stronger moral principles than others",
   "th": "ผู้เขียนไม่ได้เปรียบเทียบศีลธรรมของบริษัทต่างๆ เลย"
  },
  "say": "ผู้เขียนพูดถึงศีลธรรมของธุรกิจแบบรวมๆ แต่ไม่ได้ให้ความเห็นว่าแต่ละบริษัทต่างกัน"
 },
 "in the future businesses will show more concern for the environment than they do now": {
  "same": [
   {
    "q": "in the future",
    "p": "in the future"
   }
  ],
  "para": [
   {
    "q": "concern for the environment",
    "p": "businesses' environmental practices",
    "t": 4,
    "th": "the environment (คำนาม) → environmental (คำคุณศัพท์)"
   }
  ],
  "missing": {
   "q": "show more concern for the environment than they do now",
   "need": "more concerned than today / will care more",
   "th": "ผู้เขียนทำนายแค่ว่าธุรกิจจะเปลี่ยนตามความคิดของคน"
  },
  "say": "ผู้เขียนทำนายอนาคตจริง แต่ไม่ได้บอกว่าธุรกิจจะใส่ใจสิ่งแวดล้อมมากกว่าตอนนี้"
 },
 "liu and colleagues were the first researchers to compare polar bears and brown bears genetically": {
  "same": [
   {
    "q": "polar bears",
    "p": "Polar bears"
   },
   {
    "q": "Liu and colleagues",
    "p": "Liu and colleagues"
   }
  ],
  "para": [
   {
    "q": "compare … genetically",
    "p": "compared the genetic structure",
    "t": 4,
    "th": "genetically (คำวิเศษณ์) → genetic structure (คำนาม)"
   }
  ],
  "missing": {
   "q": "the first researchers",
   "need": "the first to / pioneers / for the first time",
   "th": "บทความไม่มีคำว่า 'คนแรก' หรือคำที่แปลว่าคนแรกเลย"
  },
  "say": "บทความพูดถึงการเปรียบเทียบจริง แต่ไม่ได้บอกว่าเป็นกลุ่มแรก"
 },
 "there are more geoglyphs in the shape of a horse than any other creature": {
  "same": [
   {
    "q": "geoglyphs",
    "p": "geoglyphs"
   }
  ],
  "para": [
   {
    "q": "in the shape of a horse",
    "p": "horses",
    "t": 4,
    "th": "in the shape of a horse (วลี) → horses (คำนาม)"
   }
  ],
  "missing": {
   "q": "more geoglyphs in the shape of a horse than any other creature",
   "need": "most of the figures are horses / the most common shape",
   "th": "บทความแค่บอกว่ามีรูปม้า ไม่ได้บอกว่ามีมากที่สุด"
  },
  "say": "บทความบอกแค่ว่ามีรูปม้าอยู่ด้วย แต่ไม่ได้นับว่ามีมากกว่ารูปสัตว์อื่น"
 },
 "the fame of the uffington white horse is due to its size": {
  "same": [
   {
    "q": "Uffington White Horse",
    "p": "Uffington White Horse"
   }
  ],
  "para": [
   {
    "q": "The fame",
    "p": "The most famous",
    "t": 4,
    "th": "fame (คำนาม) → famous (คำคุณศัพท์)"
   }
  ],
  "missing": {
   "q": "due to its size",
   "need": "famous because of its size / its huge size",
   "th": "บทความไม่ได้บอกเหตุผลว่าทำไมม้าตัวนี้ถึงดัง"
  },
  "say": "บทความบอกว่ามันดังที่สุด แต่ไม่ได้บอกว่าดังเพราะขนาดของมัน"
 },
 "yongs book contains more case studies than are necessary": {
  "same": [
   {
    "q": "Yong's book",
    "p": "Yong's book"
   },
   {
    "q": "studies",
    "p": "studies"
   }
  ],
  "para": [],
  "missing": {
   "q": "more case studies than are necessary",
   "need": "too many case studies / more than needed",
   "th": "ผู้เขียนไม่ได้บอกว่ากรณีศึกษามีมากเกินไป"
  },
  "say": "ผู้เขียนพูดถึงกรณีศึกษาที่ไม่น่าดู แต่ไม่ได้ให้ความเห็นว่ามีมากเกินจำเป็น"
 },
 "efforts to control dengue fever have been surprisingly successful": {
  "same": [
   {
    "q": "dengue fever",
    "p": "dengue fever"
   }
  ],
  "para": [
   {
    "q": "Efforts to control",
    "p": "in an attempt to stop",
    "t": 2,
    "th": "efforts → attempt, control → stop (คำเหมือน)"
   }
  ],
  "missing": {
   "q": "surprisingly successful",
   "need": "has worked well / proved effective / surprisingly",
   "th": "บทความบอกแค่ว่ากำลังลองทำ ไม่ได้บอกผลว่าสำเร็จ"
  },
  "say": "ผู้เขียนเล่าแค่ว่ากำลังพยายามหยุดไข้เลือดออก แต่ไม่ได้ให้ความเห็นว่าสำเร็จจนน่าแปลกใจ"
 },
 "participants in the couples experiment were aware that they were taking part in a study about wise reasoning": {
  "same": [
   {
    "q": "wise reasoning",
    "p": "wise reasoning"
   }
  ],
  "para": [
   {
    "q": "the couples experiment",
    "p": "another study, couples",
    "t": 2,
    "th": "experiment → study (คำเหมือน)"
   }
  ],
  "missing": {
   "q": "were aware that they were taking part in a study",
   "need": "were told / knew the aim of the study",
   "th": "บทความไม่ได้บอกว่าคู่รักรู้ว่ากำลังถูกทดสอบเรื่องอะไร"
  },
  "say": "บทความเล่าว่าคู่รักทำอะไรในการทดลอง แต่ไม่ได้บอกว่าพวกเขารู้จุดประสงค์ของการทดลอง"
 },
 "in the couples experiments the length of the couples relationships had an impact on the results": {
  "same": [
   {
    "q": "couples",
    "p": "couples"
   }
  ],
  "para": [
   {
    "q": "the length of the couples' relationships",
    "p": "long-term romantic relationships",
    "t": 4,
    "th": "length (คำนาม) → long-term (คำคุณศัพท์)"
   }
  ],
  "missing": {
   "q": "had an impact on the results",
   "need": "affected the results / longer couples did better",
   "th": "บทความไม่ได้บอกว่าคบกันนานแค่ไหนแล้วผลต่างกัน"
  },
  "say": "บทความบอกแค่ว่าคู่รักคบกันมานาน แต่ไม่ได้บอกว่าระยะเวลานั้นมีผลต่อผลการทดลอง"
 },
 "skilled craftsmen were needed for the mortise and tenon method of fixing planks": {
  "same": [
   {
    "q": "mortise and tenon",
    "p": "mortise and tenon"
   }
  ],
  "para": [
   {
    "q": "fixing planks",
    "p": "Planks used to build the outer hull … they were fixed",
    "t": 4,
    "th": "fixing (กริยา -ing) → were fixed (passive)"
   }
  ],
  "missing": {
   "q": "Skilled craftsmen were needed",
   "need": "skilled workers / experts / required skill",
   "th": "บทความไม่ได้พูดถึงช่างฝีมือหรือทักษะเลย"
  },
  "say": "บทความอธิบายวิธีต่อไม้ แต่ไม่ได้บอกว่าต้องใช้ช่างฝีมือ ('need' ในบทความหมายถึงไม่ต้องเย็บ)"
 },
 "the cambridge scientists discovery of the thermometer molecule caused surprise among other scientists": {
  "same": [
   {
    "q": "thermometer",
    "p": "thermometer"
   }
  ],
  "para": [
   {
    "q": "The Cambridge scientists' discovery",
    "p": "scientists led by the University of Cambridge has … discovered",
    "t": 4,
    "th": "discovery (คำนาม) → discovered (คำกริยา)"
   }
  ],
  "missing": {
   "q": "caused surprise among other scientists",
   "need": "surprised / astonished other researchers / unexpected",
   "th": "บทความไม่ได้บอกว่านักวิทยาศาสตร์คนอื่นรู้สึกอย่างไร"
  },
  "say": "บทความบอกแค่ว่าค้นพบอะไร แต่ไม่ได้บอกว่านักวิทยาศาสตร์คนอื่นแปลกใจ"
 },
 "it may be possible to develop crops that require less water": {
  "same": [
   {
    "q": "crops",
    "p": "crops"
   }
  ],
  "para": [
   {
    "q": "It may be possible to develop",
    "p": "could help us breed",
    "t": 2,
    "th": "may be possible → could, develop → breed (คำเหมือน)"
   }
  ],
  "missing": {
   "q": "require less water",
   "need": "less water / drought-resistant / survive dry conditions",
   "th": "บทความพูดถึงพืชที่ทนร้อน ไม่ใช่พืชที่ใช้น้ำน้อย"
  },
  "say": "บทความบอกว่าอาจพัฒนาพืชที่ทนความร้อนได้ แต่ไม่ได้พูดเรื่องใช้น้ำน้อยลงเลย"
 },
 "only experienced builders were employed to construct a tunnel using the counter excavation method": {
  "same": [
   {
    "q": "counter-excavation method",
    "p": "counter-excavation method"
   }
  ],
  "para": [
   {
    "q": "construct a tunnel",
    "p": "the tunnel was constructed",
    "t": 4,
    "th": "construct (active) → was constructed (passive)"
   }
  ],
  "missing": {
   "q": "Only experienced builders",
   "need": "only skilled / expert builders were used",
   "th": "บทความบอกว่าต้องมีความรู้ ไม่ได้บอกว่าจ้างแต่คนมีประสบการณ์"
  },
  "say": "วิธีนี้ต้องวางแผนและใช้ความรู้สูงจริง แต่บทความไม่ได้บอกว่าจ้างเฉพาะช่างที่มีประสบการณ์"
 },
 "false information has become more widespread in todays digital era": {
  "same": [
   {
    "q": "False information",
    "p": "false information"
   }
  ],
  "para": [
   {
    "q": "digital era",
    "p": "digital culture",
    "t": 2,
    "th": "digital era → digital culture (คำใกล้เคียง)"
   }
  ],
  "missing": {
   "q": "has become more widespread",
   "need": "is spreading / more common than before / increasing",
   "th": "ผู้เขียนไม่ได้บอกว่าข้อมูลเท็จมีมากขึ้น"
  },
  "say": "ผู้เขียนพูดว่าเราเสี่ยงหลงเชื่อข้อมูลเท็จ แต่ไม่ได้ให้ความเห็นว่ามันแพร่มากขึ้น"
 },
 "portrayals of ai in media and entertainment are likely to become more positive": {
  "same": [
   {
    "q": "in media and entertainment",
    "p": "in media and entertainment"
   }
  ],
  "para": [
   {
    "q": "Portrayals of AI",
    "p": "AI is represented",
    "t": 4,
    "th": "portrayals (คำนาม) → is represented (กริยา passive)"
   }
  ],
  "missing": {
   "q": "likely to become more positive",
   "need": "shown more positively / in a better light",
   "th": "ผู้เขียนบอกว่าจะเห็น AI ในสื่อมากขึ้น ไม่ได้บอกว่าภาพจะดีขึ้น"
  },
  "say": "ผู้เขียนพูดว่า AI จะอยู่ในสื่อมากขึ้น แต่ไม่ได้ให้ความเห็นว่าภาพของ AI จะดีขึ้น"
 },
 "more people than predicted travelled on the metropolitan line on the first day": {
  "same": [
   {
    "q": "Metropolitan line",
    "p": "Metropolitan line"
   },
   {
    "q": "first day",
    "p": "first day"
   }
  ],
  "para": [
   {
    "q": "people … travelled",
    "p": "passengers were carried",
    "t": 4,
    "th": "people travelled (active) → passengers were carried (passive)"
   }
  ],
  "missing": {
   "q": "More people than predicted",
   "need": "more than expected / exceeded predictions",
   "th": "บทความให้ตัวเลขผู้โดยสาร แต่ไม่ได้บอกว่าคาดไว้เท่าไร"
  },
  "say": "บทความบอกว่ามีผู้โดยสารเกือบ 40,000 คน แต่ไม่ได้บอกว่ามากกว่าที่คาดไว้"
 },
 "trains on the tuppenny tube nearly always ran on time": {
  "same": [
   {
    "q": "Tuppenny Tube",
    "p": "Tuppenny Tube"
   }
  ],
  "para": [
   {
    "q": "Trains",
    "p": "new electric locomotives",
    "t": 2,
    "th": "trains → locomotives (หัวรถจักร คำใกล้เคียง)"
   }
  ],
  "missing": {
   "q": "nearly always ran on time",
   "need": "punctual / reliable / rarely late",
   "th": "บทความบอกว่าคนชอบมาก แต่ไม่ได้พูดเรื่องตรงเวลา"
  },
  "say": "บทความบอกว่า Tuppenny Tube เป็นที่นิยมมาก แต่ 'popular' ไม่ได้แปลว่าตรงเวลา"
 },
 "charles chose pepys for the task because he considered him to be trustworthy": {
  "same": [
   {
    "q": "Pepys",
    "p": "Pepys"
   }
  ],
  "para": [
   {
    "q": "chose Pepys",
    "p": "requested a meeting with the writer and diarist Samuel Pepys",
    "t": 2,
    "th": "chose → requested a meeting with (คำใกล้เคียง)"
   },
   {
    "q": "the task",
    "p": "commit his story to paper",
    "t": 1,
    "th": "the task (คำกว้าง) → เขียนเรื่องลงกระดาษ"
   }
  ],
  "missing": {
   "q": "because he considered him to be trustworthy",
   "need": "trusted him / reliable / honest",
   "th": "บทความบอกจุดประสงค์ของการเล่า ไม่ได้บอกเหตุผลที่เลือก Pepys"
  },
  "say": "ผู้เขียนบอกว่าชาร์ลส์อยากให้เรื่องไม่ถูกลืม แต่ไม่ได้บอกว่าเลือก Pepys เพราะไว้ใจ"
 },
 "the bedouin teenagers who found the scrolls were disappointed by how little money they received for them": {
  "same": [
   {
    "q": "Bedouin teenagers",
    "p": "Bedouin teenagers"
   }
  ],
  "para": [
   {
    "q": "how little money they received",
    "p": "sold for a small sum",
    "t": 2,
    "th": "little money → a small sum (คำเหมือน)"
   }
  ],
  "missing": {
   "q": "were disappointed",
   "need": "unhappy / upset / felt cheated",
   "th": "บทความไม่ได้บอกความรู้สึกของวัยรุ่นตอนขายคัมภีร์"
  },
  "say": "บทความบอกว่าขายได้เงินน้อยจริง แต่ไม่ได้บอกว่าพวกเขารู้สึกผิดหวัง"
 },
 "academics at the university of haifa are currently researching how to decipher the final scroll": {
  "same": [
   {
    "q": "University of Haifa",
    "p": "University of Haifa"
   }
  ],
  "para": [
   {
    "q": "Academics",
    "p": "researchers",
    "t": 2,
    "th": "academics → researchers (คำเหมือน)"
   },
   {
    "q": "the final scroll",
    "p": "Only one more known scroll remains untranslated",
    "t": 2,
    "th": "the final scroll → one more scroll remains (ม้วนสุดท้าย)"
   }
  ],
  "missing": {
   "q": "are currently researching",
   "need": "are now working on / are trying to decipher",
   "th": "บทความบอกแค่งานปี 2017 ไม่ได้บอกว่าตอนนี้กำลังทำม้วนสุดท้าย"
  },
  "say": "บทความบอกว่ายังเหลืออีกหนึ่งม้วน แต่ไม่ได้บอกว่ามหาวิทยาลัย Haifa กำลังแปลมันอยู่"
 },
 "the law of effect was discovered at a time when psychologists were seeking a scientific reason why creativity occurs": {
  "same": [
   {
    "q": "The Law of Effect",
    "p": "The Law of Effect"
   }
  ],
  "para": [
   {
    "q": "psychologists",
    "p": "psychologist Edward Thorndike",
    "t": 2,
    "th": "ความหมายเดียวกัน เขียนต่างกันนิดเดียว"
   },
   {
    "q": "was discovered",
    "p": "was advanced by",
    "t": 2,
    "th": "discovered → advanced (เสนอขึ้นมา คำใกล้เคียง)"
   }
  ],
  "missing": {
   "q": "at a time when psychologists were seeking a scientific reason",
   "need": "psychologists were then trying to explain creativity",
   "th": "ผู้เขียนบอกแค่ปีที่เสนอกฎ ไม่ได้บอกว่าตอนนั้นนักจิตวิทยากำลังหาอะไร"
  },
  "say": "ผู้เขียนบอกแค่ว่า Thorndike เสนอกฎนี้ปี 1898 แต่ไม่ได้บอกว่าตอนนั้นนักจิตวิทยากำลังหาคำอธิบายเรื่องความคิดสร้างสรรค์"
 },
 "many scientists are now turning away from the notion of intelligent design and genius": {
  "same": [
   {
    "q": "intelligent design and genius",
    "p": "intelligent design and genius"
   }
  ],
  "para": [
   {
    "q": "turning away from the notion",
    "p": "abandoning the naive notions",
    "t": 2,
    "th": "turning away from → abandoning (คำเหมือน)"
   }
  ],
  "missing": {
   "q": "Many scientists are now",
   "need": "many scientists have started / increasingly reject",
   "th": "ผู้เขียนแค่เสนอว่าถึงเวลาเลิก ไม่ได้บอกว่าหลายคนเลิกแล้ว"
  },
  "say": "ผู้เขียนให้ความเห็นว่าควรเลิกความคิดนี้ แต่ไม่ได้บอกว่านักวิทยาศาสตร์หลายคนกำลังเลิกอยู่"
 },
 "john goulds prediction about the thylacine surprised some biologists": {
  "same": [
   {
    "q": "John Gould",
    "p": "John Gould"
   }
  ],
  "para": [
   {
    "q": "prediction",
    "p": "foresaw",
    "t": 4,
    "th": "prediction (คำนาม) → foresaw (คำกริยา)"
   }
  ],
  "missing": {
   "q": "surprised some biologists",
   "need": "astonished / shocked scientists / unexpected",
   "th": "บทความบอกว่านักวิทยาศาสตร์ไม่ค่อยกังวล ไม่ได้บอกว่าแปลกใจ"
  },
  "say": "บทความพูดถึงคำทำนายของ Gould จริง แต่ไม่ได้บอกว่านักชีววิทยารู้สึกแปลกใจ"
 },
 "t t flynns proposal to rehome captive thylacines on an island proved to be impractical": {
  "same": [
   {
    "q": "Flynn",
    "p": "Flynn"
   }
  ],
  "para": [
   {
    "q": "proposal",
    "p": "to suggest",
    "t": 4,
    "th": "proposal (คำนาม) → suggest (คำกริยา)"
   },
   {
    "q": "rehome captive thylacines on an island",
    "p": "some should be captured and placed on a small island",
    "t": 4,
    "th": "rehome captive → captured and placed (passive)"
   }
  ],
  "missing": {
   "q": "proved to be impractical",
   "need": "was not practical / failed / could not be done",
   "th": "บทความบอกแค่ข้อเสนอ ไม่ได้บอกผลว่าทำได้จริงหรือไม่"
  },
  "say": "บทความบอกว่า Flynn เสนอให้ย้ายไปเกาะ แต่ไม่ได้บอกว่าแผนนี้ทำไม่ได้จริง"
 },
 "attempts to find living thylacines are now rarely made": {
  "same": [],
  "para": [
   {
    "q": "Attempts to find",
    "p": "expeditions and searches",
    "t": 2,
    "th": "attempts to find → searches (คำเหมือน)"
   },
   {
    "q": "living thylacines",
    "p": "thylacines still exist",
    "t": 4,
    "th": "living (คำคุณศัพท์) → still exist (คำกริยา)"
   }
  ],
  "missing": {
   "q": "now rarely made",
   "need": "few searches today / seldom / rarely",
   "th": "บทความไม่ได้บอกว่าตอนนี้ค้นหาบ่อยแค่ไหน"
  },
  "say": "บทความบอกว่ามีการค้นหาหลายครั้งตลอดหลายปี แต่ไม่ได้บอกว่าตอนนี้แทบไม่มีใครค้นแล้ว"
 },
 "the biggest problem for many nineteenth century new york immigrant neighbourhoods was a lack of amenities": {
  "same": [
   {
    "q": "amenities",
    "p": "amenities"
   }
  ],
  "para": [
   {
    "q": "immigrant neighbourhoods",
    "p": "immigrant enclaves",
    "t": 2,
    "th": "neighbourhoods → enclaves (ชุมชน คำเหมือน)"
   }
  ],
  "missing": {
   "q": "The biggest problem",
   "need": "the main / greatest problem / most serious difficulty",
   "th": "ผู้เขียนพูดถึง amenities แต่ไม่ได้บอกว่าเป็นปัญหาใหญ่ที่สุด"
  },
  "say": "Barr วิเคราะห์ amenities ของชุมชนผู้อพยพ แต่ผู้เขียนไม่ได้ให้ความเห็นว่าการขาดมันคือปัญหาใหญ่ที่สุด"
 },
 "ricardo rocha has carried out studies of bats in different parts of the world": {
  "same": [
   {
    "q": "Ricardo Rocha",
    "p": "Ricardo Rocha"
   }
  ],
  "para": [
   {
    "q": "has carried out studies of bats",
    "p": "Rocha's new study shows that several species of bats",
    "t": 4,
    "th": "carried out studies (กริยา) → new study (คำนาม)"
   }
  ],
  "missing": {
   "q": "in different parts of the world",
   "need": "in other countries / around the world",
   "th": "บทความพูดถึงงานของ Rocha ที่มาดากัสการ์เท่านั้น"
  },
  "say": "บทความพูดถึงงานวิจัยของ Rocha ที่มาดากัสการ์ ส่วน USA กับ Catalonia เป็นงานของคนอื่น"
 },
 "the malagasy mouse eared bat is more common than other indigenous bat species in madagascar": {
  "same": [
   {
    "q": "Malagasy mouse-eared bat",
    "p": "Malagasy mouse-eared bat"
   }
  ],
  "para": [
   {
    "q": "indigenous bat species",
    "p": "species of indigenous bats",
    "t": 4,
    "th": "indigenous bat species → species of indigenous bats (สลับโครงสร้าง)"
   }
  ],
  "missing": {
   "q": "more common than other",
   "need": "the most common / most numerous / outnumbers",
   "th": "บทความแค่ระบุชื่อค้างคาวชนิดนี้ ไม่ได้เทียบจำนวนกับชนิดอื่น"
  },
  "say": "บทความแค่บอกว่าค้างคาวชนิดนี้ล่าแมลงในนาข้าว แต่ไม่ได้บอกว่ามีมากกว่าชนิดอื่น"
 },
 "gareyev has won competitions in base jumping": {
  "same": [
   {
    "q": "BASE jumping",
    "p": "BASE jumping"
   },
   {
    "q": "competitions",
    "p": "competitions"
   }
  ],
  "para": [],
  "missing": {
   "q": "has won competitions",
   "need": "won / champion / first place in BASE jumping",
   "th": "บทความบอกแค่ว่าเขาชอบ BASE jumping ไม่ได้บอกว่าชนะการแข่งขัน"
  },
  "say": "บทความบอกว่าเขาชอบ BASE jumping ส่วนคำว่า 'competitions' ในบทความเป็นการแข่งหมากรุก"
 },
 "ucla is the first university to carry out research into blindfold chess players": {
  "same": [
   {
    "q": "UCLA",
    "p": "UCLA"
   }
  ],
  "para": [
   {
    "q": "carry out research into blindfold chess players",
    "p": "researchers at the University of California in Los Angeles (UCLA) called him in for tests",
    "t": 2,
    "th": "carry out research → called him in for tests (คำใกล้เคียง)"
   }
  ],
  "missing": {
   "q": "the first university",
   "need": "the first to / pioneered / no one had before",
   "th": "คำว่า 'first' ในบทความใช้กับเรื่องอื่น ไม่ใช่ UCLA"
  },
  "say": "บทความบอกว่า UCLA ทดสอบ Gareyev จริง แต่ไม่ได้บอกว่าเป็นมหาวิทยาลัยแรกที่ทำ"
 },
 "some of the equipment used in aeroponic farming can be made by hand": {
  "same": [
   {
    "q": "equipment",
    "p": "equipment"
   },
   {
    "q": "aeroponic farming",
    "p": "Aeroponic farming"
   }
  ],
  "para": [],
  "missing": {
   "q": "can be made by hand",
   "need": "home-made / handmade / build it yourself",
   "th": "บทความบอกว่าอุปกรณ์ซื้อได้ถูก ไม่ได้บอกว่าทำเองได้"
  },
  "say": "บทความบอกว่าอุปกรณ์เบาและซื้อได้ถูก แต่ไม่ได้บอกว่าทำด้วยมือได้"
 },
 "beans take longer to grow on an urban farm than other vegetables": {
  "same": [
   {
    "q": "Beans",
    "p": "beans"
   },
   {
    "q": "take",
    "p": "take"
   }
  ],
  "para": [
   {
    "q": "on an urban farm",
    "p": "urban farming",
    "t": 4,
    "th": "urban farm (คำนาม) → urban farming (คำนาม -ing)"
   }
  ],
  "missing": {
   "q": "take longer to grow",
   "need": "grow more slowly / take more time",
   "th": "บทความบอกว่าถั่วกินพื้นที่มาก ไม่ได้พูดเรื่องเวลาโต"
  },
  "say": "บทความบอกว่าถั่วใช้พื้นที่เยอะแต่ได้ผลน้อย ไม่ได้บอกว่าโตช้ากว่าผักอื่น"
 },
 "criticism of gerald hawkins theory about stonehenge has come mainly from other astronomers": {
  "same": [
   {
    "q": "Gerald Hawkins",
    "p": "Gerald Hawkins"
   },
   {
    "q": "theory",
    "p": "theory"
   }
  ],
  "para": [
   {
    "q": "Criticism",
    "p": "critics maintain",
    "t": 4,
    "th": "criticism (คำวิจารณ์) → critics (คนวิจารณ์)"
   }
  ],
  "missing": {
   "q": "mainly from other astronomers",
   "need": "most critics were astronomers / fellow astronomers",
   "th": "บทความบอกว่ามีคนวิจารณ์ แต่ไม่ได้บอกว่าเป็นใคร"
  },
  "say": "Hawkins เป็นนักดาราศาสตร์ แต่บทความไม่ได้บอกว่าคนวิจารณ์เป็นนักดาราศาสตร์ด้วย"
 },
 "silicon police would need to exist in large numbers in order to be effective": {
  "same": [
   {
    "q": "Silicon police",
    "p": "silicon police"
   }
  ],
  "para": [
   {
    "q": "to be effective",
    "p": "so good at doing it",
    "t": 2,
    "th": "effective → so good at doing it (คำใกล้เคียง)"
   }
  ],
  "missing": {
   "q": "in large numbers",
   "need": "many / a large number of / a huge force",
   "th": "ผู้เขียนไม่ได้พูดถึงจำนวนของ silicon police เลย"
  },
  "say": "ผู้เขียนพูดถึง silicon police แต่ไม่ได้ให้ความเห็นว่าต้องมีจำนวนมากถึงจะได้ผล"
 },
 "people first referred to leonardo da vinci as a genius 500 years ago": {
  "same": [
   {
    "q": "Leonardo da Vinci",
    "p": "Leonardo da Vinci"
   },
   {
    "q": "genius",
    "p": "genius"
   }
  ],
  "para": [
   {
    "q": "500 years ago",
    "p": "Five hundred years have passed since Leonardo died",
    "t": 4,
    "th": "500 ปีก่อน → ผ่านมา 500 ปีแล้ว (แต่เป็นปีที่เขาเสียชีวิต)"
   }
  ],
  "missing": {
   "q": "first referred to",
   "need": "was first called / first described as / the term was first used",
   "th": "บทความไม่ได้บอกว่าคนเริ่มเรียกเขาว่าอัจฉริยะเมื่อไหร่"
  },
  "say": "500 ปีคือเวลาตั้งแต่เขาเสียชีวิต ไม่ใช่ตอนที่คนเริ่มเรียกเขาว่าอัจฉริยะ"
 },
 "the current climate crisis is predicted to cause more deaths than the plague": {
  "same": [
   {
    "q": "climate crisis",
    "p": "climate crisis"
   },
   {
    "q": "is predicted to cause",
    "p": "is predicted to cause"
   }
  ],
  "para": [
   {
    "q": "current",
    "p": "Today",
    "t": 2,
    "th": "current (ปัจจุบัน) → Today (วันนี้)"
   }
  ],
  "missing": {
   "q": "more deaths than the plague",
   "need": "more than 200 million / exceed the plague / worse than the plague",
   "th": "บทความไม่ได้เทียบจำนวนคนตายกับโรคระบาดเลย"
  },
  "say": "บทความบอกว่าวิกฤตโลกร้อนทำให้คนตาย แต่ไม่ได้บอกว่าตายมากกว่าโรคระบาด"
 },
 "in renaissance times local people fought against the changes to pienza and ferrara": {
  "same": [
   {
    "q": "Renaissance",
    "p": "Renaissance"
   },
   {
    "q": "Pienza … Ferrara",
    "p": "Pienza … Ferrara"
   }
  ],
  "para": [
   {
    "q": "the changes to Pienza and Ferrara",
    "p": "the reconfiguration of the town of Pienza and the expansion of the city of Ferrara",
    "t": 1,
    "th": "changes (การเปลี่ยนแปลง) เหมารวม reconfiguration + expansion"
   }
  ],
  "missing": {
   "q": "local people fought against",
   "need": "opposed / protested / resisted / resistance from residents",
   "th": "บทความไม่พูดถึงคนในท้องถิ่นที่ต่อต้านเลย"
  },
  "say": "บทความพูดถึงการปรับเมืองจริง แต่ไม่ได้บอกว่าคนท้องถิ่นลุกขึ้นต่อต้าน"
 },
 "some teachers are uncertain about allowing students to take on mko roles in the classroom": {
  "same": [
   {
    "q": "MKO",
    "p": "MKO"
   },
   {
    "q": "teachers",
    "p": "teachers"
   }
  ],
  "para": [
   {
    "q": "students to take on MKO roles",
    "p": "knowledgeable student peers",
    "t": 2,
    "th": "นักเรียนที่เป็น MKO → เพื่อนนักเรียนที่รู้มากกว่า"
   }
  ],
  "missing": {
   "q": "uncertain about allowing",
   "need": "unsure / hesitant / have doubts / reluctant",
   "th": "บทความไม่มีคำที่แปลว่า 'ครูลังเล' หรือ 'ไม่แน่ใจ' เลย"
  },
  "say": "บทความบอกว่านักเรียนเป็น MKO ได้ แต่ไม่ได้บอกว่าครูบางคนลังเลเรื่องนี้"
 },
 "taking part in collaborative outdoor activities with teachers and classmates can improve student outcomes in the classroom": {
  "same": [
   {
    "q": "collaborative",
    "p": "collaborative"
   }
  ],
  "para": [
   {
    "q": "outdoor activities with teachers and classmates",
    "p": "I go on a hike with my class",
    "t": 1,
    "th": "outdoor activities (กิจกรรมกลางแจ้ง) เหมารวม hike (เดินป่า)"
   }
  ],
  "missing": {
   "q": "improve student outcomes in the classroom",
   "need": "better grades / improves classroom results / helps them do better in class",
   "th": "บทความไม่ได้บอกว่าการเดินป่าทำให้ผลการเรียนในห้องดีขึ้น"
  },
  "say": "ผู้เขียนเล่าว่าพานักเรียนไปเดินป่า แต่ไม่ได้บอกว่าทำให้ผลการเรียนในห้องดีขึ้น"
 },
 "recent evidence about growth mindset interventions has attracted unfair coverage in the media": {
  "same": [
   {
    "q": "Recent evidence",
    "p": "Recent evidence"
   },
   {
    "q": "growth mindset interventions",
    "p": "growth mindset interventions"
   }
  ],
  "para": [],
  "missing": {
   "q": "unfair coverage in the media",
   "need": "the media / press reports / reported unfairly",
   "th": "บทความไม่พูดถึงสื่อหรือการรายงานข่าวเลย"
  },
  "say": "ผู้เขียนพูดถึงหลักฐานใหม่ แต่ไม่ได้ให้ความเห็นว่าสื่อรายงานไม่ยุติธรรม"
 },
 "the idea that the continents remained fixed in place was defended in several published works": {
  "same": [
   {
    "q": "remained fixed in place",
    "p": "remained fixed in place"
   },
   {
    "q": "published works",
    "p": "published works"
   }
  ],
  "para": [
   {
    "q": "The idea that the continents remained fixed in place",
    "p": "supposing that they remained fixed in place",
    "t": 4,
    "th": "the idea that (คำนาม) → supposing that (คำกริยา)"
   }
  ],
  "missing": {
   "q": "was defended",
   "need": "defended / argued for / supported in books",
   "th": "published works ในบทความคืองานของ Wegener ไม่ใช่งานที่ปกป้องความคิดนี้"
  },
  "say": "ผู้เขียนพูดถึงความคิดว่าทวีปอยู่กับที่ แต่ไม่ได้บอกว่ามีงานตีพิมพ์ปกป้องมัน"
 },
 "most of the worlds top players take a professional racket stringer on tour with them": {
  "same": [
   {
    "q": "professional racket stringer",
    "p": "professional racket stringer"
   }
  ],
  "para": [
   {
    "q": "the world's top players",
    "p": "the world's elite",
    "t": 2,
    "th": "top players (ผู้เล่นระดับท็อป) → elite (ระดับหัวกะทิ)"
   }
  ],
  "missing": {
   "q": "on tour with them",
   "need": "travel with / bring their own stringer / accompany them",
   "th": "บทความไม่ได้บอกว่านักเทนนิสพาคนขึ้นเอ็นไปแข่งด้วย"
  },
  "say": "บทความมีคนขึ้นเอ็นมืออาชีพพูด แต่ไม่ได้บอกว่านักเทนนิสส่วนใหญ่พาเขาไปทัวร์ด้วย"
 },
 "werner fischer played with a spaghetti strung racket that he designed himself": {
  "same": [
   {
    "q": "Werner Fischer",
    "p": "Werner Fischer"
   },
   {
    "q": "spaghetti-strung racket",
    "p": "spaghetti-strung racket"
   }
  ],
  "para": [
   {
    "q": "played with",
    "p": "started playing with",
    "t": 4,
    "th": "played (อดีต) → started playing (เริ่มเล่น)"
   }
  ],
  "missing": {
   "q": "that he designed himself",
   "need": "invented / created it himself / his own design",
   "th": "บทความไม่ได้บอกว่าใครเป็นคนออกแบบแร็กเก็ตนี้"
  },
  "say": "บทความบอกว่าเขาเล่นแร็กเก็ตนี้ แต่ไม่ได้บอกว่าเขาออกแบบเอง"
 },
 "attempts to teach elementary school students about misinformation have been opposed": {
  "same": [
   {
    "q": "elementary school",
    "p": "elementary school"
   },
   {
    "q": "misinformation",
    "p": "Misinformation"
   }
  ],
  "para": [
   {
    "q": "Attempts to teach",
    "p": "media literacy efforts",
    "t": 2,
    "th": "attempts to teach (พยายามสอน) → literacy efforts (ความพยายามให้ความรู้)"
   }
  ],
  "missing": {
   "q": "have been opposed",
   "need": "opposed / resisted / criticised / objections",
   "th": "บทความไม่พูดถึงใครที่ต่อต้านการสอนนี้เลย"
  },
  "say": "ผู้เขียนเห็นว่าการสอนตั้งแต่ประถมมีประโยชน์ แต่ไม่ได้พูดว่ามีคนต่อต้าน"
 },
 "the need to keep up with new information is hugely exaggerated in todays world": {
  "same": [
   {
    "q": "new information",
    "p": "new information"
   }
  ],
  "para": [
   {
    "q": "today's world",
    "p": "the world in which we live",
    "t": 4,
    "th": "today's world → the world in which we live (เปลี่ยนโครงสร้าง)"
   }
  ],
  "missing": {
   "q": "hugely exaggerated",
   "need": "overstated / exaggerated / blown out of proportion",
   "th": "บทความไม่มีคำที่แปลว่า 'พูดเกินจริง' เลย"
  },
  "say": "ผู้เขียนพูดถึงข้อมูลใหม่ แต่ไม่ได้ให้ความเห็นว่าการต้องตามข้อมูลถูกพูดเกินจริง"
 },
 "britains canal network grew rapidly so that more goods could be transported around the country": {
  "same": [
   {
    "q": "grew rapidly",
    "p": "grew rapidly"
   }
  ],
  "para": [
   {
    "q": "Britain's canal",
    "p": "Britain's canals",
    "t": 2,
    "th": "ความหมายเดียวกัน เขียนต่างกันนิดเดียว"
   },
   {
    "q": "goods could be transported",
    "p": "to carry goods",
    "t": 2,
    "th": "transported (ขนส่ง) → carry (ขน)"
   }
  ],
  "missing": {
   "q": "canal network grew rapidly",
   "need": "canals expanded / new canals were built",
   "th": "'grew rapidly' ในบทความพูดถึงความต้องการถ่านหิน ไม่ใช่คลอง"
  },
  "say": "บทความบอกว่าเรือขนสินค้าในคลอง แต่ไม่ได้บอกว่าเครือข่ายคลองขยายตัวเร็ว"
 },
 "samuel morses communication system was more reliable than that developed by william cooke and charles wheatstone": {
  "same": [
   {
    "q": "Samuel Morse",
    "p": "Samuel Morse"
   },
   {
    "q": "William Cooke and Charles Wheatstone",
    "p": "William Cooke and Charles Wheatstone"
   }
  ],
  "para": [
   {
    "q": "communication system",
    "p": "telegraphy system",
    "t": 1,
    "th": "communication (การสื่อสาร) เหมารวม telegraphy (โทรเลข)"
   }
  ],
  "missing": {
   "q": "more reliable than",
   "need": "more dependable / better / worked more reliably than",
   "th": "บทความไม่ได้เทียบว่าระบบไหนเชื่อถือได้มากกว่า"
  },
  "say": "บทความบอกว่าทั้งสองฝ่ายทำระบบของตัวเอง แต่ไม่ได้เทียบว่าของใครดีกว่า"
 },
 "there was some sympathy among local people for the luddites who were arrested near huddersfield": {
  "same": [
   {
    "q": "near Huddersfield",
    "p": "near Huddersfield"
   },
   {
    "q": "were arrested",
    "p": "were arrested"
   }
  ],
  "para": [],
  "missing": {
   "q": "some sympathy among local people",
   "need": "sympathised with / supported / local support",
   "th": "บทความไม่พูดถึงความรู้สึกของคนในพื้นที่เลย"
  },
  "say": "บทความเล่าว่ามีการจับกุมจริง แต่ไม่ได้บอกว่าคนในพื้นที่เห็นใจ"
 },
 "einsteins failures as a young man were due to his lack of confidence": {
  "same": [
   {
    "q": "Einstein",
    "p": "Einstein"
   }
  ],
  "para": [
   {
    "q": "failures",
    "p": "He failed the general part of the entry test",
    "t": 4,
    "th": "failures (คำนาม) → failed (คำกริยา)"
   },
   {
    "q": "as a young man",
    "p": "in early life",
    "t": 2,
    "th": "ตอนหนุ่ม → ช่วงต้นของชีวิต"
   }
  ],
  "missing": {
   "q": "due to his lack of confidence",
   "need": "because he lacked confidence / self-doubt / was not confident",
   "th": "บทความไม่ได้บอกสาเหตุว่าเป็นเพราะขาดความมั่นใจ"
  },
  "say": "ผู้เขียนบอกว่าไอน์สไตน์เคยล้มเหลว แต่ไม่ได้บอกว่าเป็นเพราะขาดความมั่นใจ"
 },
 "einstein was upset by the publics view of his lifes work": {
  "same": [
   {
    "q": "Einstein",
    "p": "Einstein"
   }
  ],
  "para": [
   {
    "q": "the public's view",
    "p": "Most people say",
    "t": 2,
    "th": "public's view (ความเห็นคนทั่วไป) → Most people say (คนส่วนใหญ่พูดว่า)"
   }
  ],
  "missing": {
   "q": "was upset",
   "need": "upset / annoyed / frustrated / disappointed",
   "th": "บทความไม่บอกความรู้สึกของไอน์สไตน์ต่อคนทั่วไปเลย"
  },
  "say": "ผู้เขียนยกคำพูดของไอน์สไตน์ แต่ไม่ได้บอกว่าเขาไม่พอใจความเห็นของคนทั่วไป"
 },
 "a climate change around 11 700 years ago had a greater impact on obi than on surrounding islands": {
  "same": [
   {
    "q": "11,700 years ago",
    "p": "11,700 years ago"
   },
   {
    "q": "Obi",
    "p": "Obi"
   }
  ],
  "para": [
   {
    "q": "A climate change",
    "p": "the climate became significantly warmer and wetter",
    "t": 4,
    "th": "climate change (คำนาม) → the climate became warmer (ประโยค)"
   }
  ],
  "missing": {
   "q": "a greater impact on Obi than on surrounding islands",
   "need": "more than on nearby islands / Obi was affected more",
   "th": "บทความไม่ได้เทียบ Obi กับเกาะรอบๆ เลย"
  },
  "say": "บทความบอกว่าอากาศเปลี่ยนจริง แต่ไม่ได้เทียบว่า Obi ได้รับผลมากกว่าเกาะอื่น"
 },
 "shiptons team were surprised to find evidence of the obi islanders hunting practices": {
  "same": [
   {
    "q": "Shipton's team",
    "p": "Shipton's team"
   }
  ],
  "para": [
   {
    "q": "hunting practices",
    "p": "people living there mainly hunted",
    "t": 4,
    "th": "hunting (คำนาม) → hunted (คำกริยา)"
   },
   {
    "q": "find evidence",
    "p": "The research team's discoveries",
    "t": 4,
    "th": "find (คำกริยา) → discoveries (คำนาม)"
   }
  ],
  "missing": {
   "q": "were surprised",
   "need": "surprised / unexpected / did not expect",
   "th": "บทความไม่บอกว่าทีมรู้สึกแปลกใจเลย"
  },
  "say": "บทความบอกว่าเจอหลักฐานการล่าสัตว์ แต่ไม่ได้บอกว่าทีมรู้สึกแปลกใจ"
 },
 "visual aspects of language translation are being considered by scientists": {
  "same": [
   {
    "q": "scientists",
    "p": "scientists"
   },
   {
    "q": "translation",
    "p": "translation"
   }
  ],
  "para": [
   {
    "q": "Visual aspects",
    "p": "their lip movements won't match",
    "t": 1,
    "th": "visual aspects (ด้านภาพ) เหมารวม lip movements (การขยับปาก)"
   }
  ],
  "missing": {
   "q": "are being considered",
   "need": "researchers are working on / studying / developing",
   "th": "บทความไม่ได้บอกว่านักวิทยาศาสตร์กำลังศึกษาเรื่องภาพ"
  },
  "say": "ผู้เขียนพูดถึงปากที่ไม่ตรงเสียง แต่ไม่ได้บอกว่านักวิทยาศาสตร์กำลังคิดเรื่องนี้"
 },
 "international scientists have found english easier to translate into other languages than latin": {
  "same": [
   {
    "q": "International scientists",
    "p": "international scientists"
   },
   {
    "q": "Latin",
    "p": "Latin"
   }
  ],
  "para": [],
  "missing": {
   "q": "easier to translate into other languages",
   "need": "easier / simpler to translate / translates better than",
   "th": "บทความไม่ได้เทียบว่าภาษาไหนแปลง่ายกว่า"
  },
  "say": "ผู้เขียนบอกว่านักวิทยาศาสตร์ใช้อังกฤษแทนละติน แต่ไม่ได้บอกว่าอังกฤษแปลง่ายกว่า"
 },
 "some species of butterfly have a reduced lifespan due to spring temperature increases": {
  "same": [
   {
    "q": "Some species",
    "p": "Some species"
   },
   {
    "q": "spring",
    "p": "spring"
   }
  ],
  "para": [
   {
    "q": "temperature increases",
    "p": "the temperature at any given time in summer is generally getting warmer",
    "t": 4,
    "th": "increases (คำนาม) → getting warmer (กริยา) แต่เป็นหน้าร้อน"
   }
  ],
  "missing": {
   "q": "a reduced lifespan",
   "need": "live shorter lives / die sooner / shorter lifespan",
   "th": "บทความไม่มีคำที่แปลว่า 'อายุสั้นลง' เลย"
  },
  "say": "บทความพูดถึงอากาศที่อุ่นขึ้น แต่ไม่ได้บอกว่าผีเสื้ออายุสั้นลง"
 },
 "some anthropologists are mistaken about the point when the number of societies such as the kung began to decline": {
  "same": [
   {
    "q": "anthropologists",
    "p": "anthropologists"
   },
   {
    "q": "societies such as the !Kung",
    "p": "societies such as the !Kung"
   }
  ],
  "para": [
   {
    "q": "the point when … began to decline",
    "p": "were normal until a few thousand years ago",
    "t": 4,
    "th": "began to decline (เริ่มลดลง) → were normal until (ปกติจนถึง)"
   }
  ],
  "missing": {
   "q": "are mistaken",
   "need": "wrong / mistaken / I disagree",
   "th": "ผู้เขียนไม่ได้บอกว่านักมานุษยวิทยาคิดผิด"
  },
  "say": "ผู้เขียนแค่เล่าว่านักมานุษยวิทยาเชื่ออะไร แต่ไม่ได้บอกว่าเขาคิดผิด"
 },
 "negative traits are more apparent in some modern cultures than in others": {
  "same": [
   {
    "q": "Negative traits",
    "p": "negative traits"
   }
  ],
  "para": [
   {
    "q": "some modern cultures",
    "p": "some groups of people",
    "t": 2,
    "th": "cultures (วัฒนธรรม) → groups of people (กลุ่มคน)"
   }
  ],
  "missing": {
   "q": "more apparent in some modern cultures than in others",
   "need": "more common / stronger in some societies than others",
   "th": "ผู้เขียนไม่ได้เทียบวัฒนธรรมสมัยนี้กันเลย"
  },
  "say": "ผู้เขียนพูดถึงนิสัยด้านลบ แต่ไม่ได้เทียบว่าวัฒนธรรมไหนมีมากกว่ากัน"
 },
 "if your child is absent from school you must send the school a letter to explain why": {
  "same": [
   {
    "q": "If your child is absent",
    "p": "If your child is absent"
   }
  ],
  "para": [
   {
    "q": "to explain why",
    "p": "let the school know why",
    "t": 2,
    "th": "explain why (อธิบายเหตุผล) → let the school know why (แจ้งเหตุผล)"
   }
  ],
  "missing": {
   "q": "a letter",
   "need": "in writing / write a letter / written note",
   "th": "บทความไม่ได้บอกวิธีแจ้ง บอกแค่ว่าแต่ละโรงเรียนมีกฎเอง"
  },
  "say": "บทความบอกให้แจ้งเหตุผล แต่ไม่ได้บอกว่าต้องเขียนจดหมาย"
 },
 "staff who think a child is having difficulties at school will contact the parents": {
  "same": [
   {
    "q": "is having difficulties",
    "p": "is having difficulties"
   },
   {
    "q": "contact",
    "p": "contact"
   }
  ],
  "para": [],
  "missing": {
   "q": "will contact the parents",
   "need": "the school will contact you / staff get in touch with parents",
   "th": "บทความบอกให้พ่อแม่ติดต่อโรงเรียน ไม่ใช่ครูติดต่อพ่อแม่"
  },
  "say": "บทความบอกให้พ่อแม่ติดต่อโรงเรียน แต่ไม่ได้บอกว่าครูจะติดต่อพ่อแม่"
 },
 "schools will contact other authorities about children who take frequent unauthorised absences": {
  "same": [
   {
    "q": "unauthorised",
    "p": "unauthorised"
   }
  ],
  "para": [
   {
    "q": "unauthorised absences",
    "p": "truancy",
    "t": 2,
    "th": "unauthorised absences (ขาดเรียนไม่มีเหตุผล) → truancy (โดดเรียน)"
   }
  ],
  "missing": {
   "q": "contact other authorities",
   "need": "inform the police / local authority / social services",
   "th": "บทความไม่พูดถึงหน่วยงานอื่นเลย"
  },
  "say": "บทความบอกว่าโรงเรียนจะบันทึกว่าโดดเรียน แต่ไม่ได้บอกว่าจะแจ้งหน่วยงานอื่น"
 },
 "you will receive a card telling you if an item has been left with a neighbour": {
  "same": [
   {
    "q": "left with … neighbour",
    "p": "left with your neighbour"
   }
  ],
  "para": [
   {
    "q": "telling you",
    "p": "let you know",
    "t": 2,
    "th": "telling you (บอกคุณ) → let you know (แจ้งให้รู้)"
   }
  ],
  "missing": {
   "q": "receive a card",
   "need": "a card / a note / a delivery notice",
   "th": "คำว่า card ในบทความคือบัตรเดบิต/เครดิต ไม่ใช่บัตรแจ้ง"
  },
  "say": "บทความพูดถึงของที่ฝากไว้กับเพื่อนบ้าน แต่ไม่ได้บอกว่าจะมีบัตรแจ้ง"
 },
 "it may be quicker to get a refund than a replacement for a non delivered item": {
  "same": [
   {
    "q": "a replacement",
    "p": "a replacement"
   },
   {
    "q": "refund",
    "p": "refund"
   }
  ],
  "para": [
   {
    "q": "non-delivered item",
    "p": "the item doesn’t turn up",
    "t": 4,
    "th": "non-delivered (คุณศัพท์) → doesn’t turn up (กริยา)"
   }
  ],
  "missing": {
   "q": "quicker",
   "need": "faster / sooner / takes less time",
   "th": "บทความไม่ได้เทียบว่าแบบไหนเร็วกว่า"
  },
  "say": "บทความบอกว่าขอเงินคืนหรือของใหม่ได้ แต่ไม่ได้เทียบว่าแบบไหนเร็วกว่า"
 },
 "paypals online resolution centre has a good reputation for efficiency": {
  "same": [
   {
    "q": "PayPal’s online resolution centre",
    "p": "PayPal's online resolution centre"
   }
  ],
  "para": [],
  "missing": {
   "q": "a good reputation for efficiency",
   "need": "well known for being fast / efficient / reliable",
   "th": "บทความไม่พูดถึงชื่อเสียงของศูนย์นี้เลย"
  },
  "say": "บทความแค่บอกให้ใช้ศูนย์นี้ แต่ไม่ได้บอกว่ามีชื่อเสียงเรื่องทำงานเร็ว"
 },
 "it is possible to arrange to share a storage unit with someone else": {
  "same": [
   {
    "q": "storage unit",
    "p": "storage unit"
   }
  ],
  "para": [
   {
    "q": "arrange",
    "p": "You can hire the unit",
    "t": 2,
    "th": "arrange (จัดหา) → hire (เช่า)"
   }
  ],
  "missing": {
   "q": "share a storage unit with someone else",
   "need": "share / split a unit / joint hire",
   "th": "บทความไม่มีคำว่า share หรือการใช้ห้องร่วมกับคนอื่นเลย"
  },
  "say": "บทความบอกว่าเช่าห้องได้ตามที่ต้องการ แต่ไม่ได้บอกว่าแชร์กับคนอื่นได้"
 },
 "transition care at home is only available for patients who live alone": {
  "same": [
   {
    "q": "Transition care",
    "p": "TRANSITION CARE"
   }
  ],
  "para": [
   {
    "q": "at home",
    "p": "in your own home",
    "t": 2,
    "th": "at home → in your own home (ที่บ้านตัวเอง)"
   },
   {
    "q": "only available",
    "p": "can only access",
    "t": 4,
    "th": "available (คุณศัพท์) → access (กริยา) แต่เรื่องคือต้องมาจากโรงพยาบาล"
   }
  ],
  "missing": {
   "q": "who live alone",
   "need": "live alone / living by themselves / on their own",
   "th": "บทความไม่มีคำที่แปลว่า 'อยู่คนเดียว' เลย"
  },
  "say": "บทความบอกว่ารับบริการที่บ้านได้ แต่ไม่ได้บอกว่าต้องเป็นคนที่อยู่คนเดียว"
 },
 "applications can be made by filling in an online form": {
  "same": [
   {
    "q": "form",
    "p": "form"
   }
  ],
  "para": [
   {
    "q": "Applications can be made",
    "p": "can apply",
    "t": 4,
    "th": "applications (คำนาม) → apply (คำกริยา)"
   },
   {
    "q": "filling in",
    "p": "completing a simple form",
    "t": 2,
    "th": "filling in (กรอก) → completing (ทำให้เสร็จ)"
   }
  ],
  "missing": {
   "q": "online",
   "need": "online / on the website / via the internet",
   "th": "บทความมีเว็บไซต์ แต่แค่ให้ดูข้อมูล ไม่ได้บอกว่าฟอร์มออนไลน์"
  },
  "say": "บทความบอกว่ากรอกฟอร์มง่ายๆ แต่ไม่ได้บอกว่าเป็นฟอร์มออนไลน์"
 }
}
