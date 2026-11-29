// คำอธิบายจากพี่ดอย: each answer explained as paraphrase, with only 4 types
// (1 เหมารวม · 2 ใช้คำเหมือน · 3 ใช้คำตรงข้าม · 4 เปลี่ยนโครงสร้าง; 0 = not in the passage, NOT GIVEN).
// Keyed by Reading exam id → question number. Every passage quote checked word-for-word (Nov 2026).
// So far only ด่าน 6; other questions fall back to the word pairs + Thai explanation already in the app.
import type { ReadingDoyParaphraseType } from './readingNotGivenTricks'

export type ReadingDoyExplanation = {
  links: Array<{ q: string; p: string; t: ReadingDoyParaphraseType | 0; th: string }>
  say: string
  ans: string
}

export const READING_DOY_EXPLANATIONS: Record<string, Record<number, ReadingDoyExplanation>> = {
  'journey-normal-stage-6': {
   "1": {
    "links": [
     {
      "q": "suffer from various health problems",
      "p": "experiences no such consequences",
      "t": 3,
      "th": "ป่วย ↔ ไม่เป็นอะไรเลย"
     },
     {
      "q": "fat under their skin",
      "p": "fat underneath their skin",
      "t": 2,
      "th": "under = underneath"
     }
    ],
    "say": "โจทย์บอกว่าหมีป่วย แต่บทความบอกว่าไม่เป็นอะไร ขัดกัน",
    "ans": "FALSE"
   },
   "2": {
    "links": [
     {
      "q": "compared different groups of polar bears",
      "p": "compared the genetic structure of polar bears with … the brown bears",
      "t": 3,
      "th": "หมีขั้วโลกด้วยกัน ≠ หมีขั้วโลก vs หมีสีน้ำตาล"
     }
    ],
    "say": "บทความเทียบกับหมีสีน้ำตาล ไม่ใช่หมีขั้วโลกหลายกลุ่ม",
    "ans": "FALSE"
   },
   "3": {
    "links": [
     {
      "q": "compare … genetically",
      "p": "compared the genetic structure",
      "t": 4,
      "th": "genetically (คำวิเศษณ์) → genetic structure (คำนาม)"
     },
     {
      "q": "the first researchers",
      "p": "",
      "t": 0,
      "th": "บทความไม่ได้พูดว่าเป็นกลุ่มแรก"
     }
    ],
    "say": "เรื่องเปรียบเทียบมีจริง แต่ “เป็นกลุ่มแรก” ไม่มีในบทความ",
    "ans": "NOT GIVEN"
   },
   "4": {
    "links": [
     {
      "q": "control their levels of bad cholesterol",
      "p": "reduces levels of … 'bad' cholesterol",
      "t": 2,
      "th": "control ≈ reduce"
     },
     {
      "q": "by genetic means",
      "p": "a gene known as APOB",
      "t": 1,
      "th": "genetic means = คำกว้าง คลุมยีน APOB"
     }
    ],
    "say": "ยีนช่วยลดคอเลสเตอรอลไม่ดี ตรงกัน",
    "ans": "TRUE"
   },
   "5": {
    "links": [
     {
      "q": "survive … without food",
      "p": "fasting",
      "t": 2,
      "th": "ไม่กินอาหาร = อดอาหาร"
     }
    ],
    "say": "อดอาหารราว 6 เดือน ตรงกัน",
    "ans": "TRUE"
   },
   "6": {
    "links": [
     {
      "q": "bones … were very weak",
      "p": "no evidence of significant loss of bone density",
      "t": 3,
      "th": "กระดูกอ่อนแอ ↔ กระดูกไม่ได้บางลง"
     },
     {
      "q": "came out of their dens",
      "p": "emerged from the den",
      "t": 2,
      "th": "came out = emerged"
     }
    ],
    "say": "บทความบอกว่ากระดูกยังแข็งแรง ขัดกับโจทย์",
    "ans": "FALSE"
   },
   "7": {
    "links": [
     {
      "q": "used by people one day",
      "p": "bedridden humans, and even astronauts, could potentially benefit",
      "t": 1,
      "th": "people คลุมคนป่วยติดเตียง + นักบินอวกาศ"
     },
     {
      "q": "mechanism for increasing bone density",
      "p": "mechanism of bone remodelling",
      "t": 2,
      "th": "เพิ่มความหนาแน่น ≈ สร้างกระดูกใหม่"
     }
    ],
    "say": "คนอาจได้ประโยชน์ในอนาคต ตรงกัน",
    "ans": "TRUE"
   },
   "8": {
    "links": [
     {
      "q": "People think of bears as",
      "p": "Bears … seem to be perceived as",
      "t": 4,
      "th": "active (People think) → passive (be perceived)"
     },
     {
      "q": "unintelligent",
      "p": "stupid",
      "t": 2,
      "th": "ไม่ฉลาด = โง่"
     }
    ],
    "say": "คำที่มากับ stupid คือ violent",
    "ans": "violent"
   },
   "9": {
    "links": [
     {
      "q": "has been seen",
      "p": "has even been observed",
      "t": 2,
      "th": "seen = observed"
     },
     {
      "q": "using a branch as a …",
      "p": "making use of a tool",
      "t": 2,
      "th": "using = making use of"
     }
    ],
    "say": "กิ่งไม้ถูกใช้เป็นเครื่องมือ",
    "ans": "tool"
   },
   "10": {
    "links": [
     {
      "q": "knock down",
      "p": "dislodge",
      "t": 2,
      "th": "ทำให้หล่นลงมา"
     }
    ],
    "say": "ของที่ถูกเขี่ยลงมาคือเนื้อ",
    "ans": "meat"
   },
   "11": {
    "links": [
     {
      "q": "worked out a method of reaching",
      "p": "a calculated move … to get to",
      "t": 2,
      "th": "คิดวิธี ≈ วางแผนมาแล้ว · reach = get to"
     },
     {
      "q": "a platform where a … was located",
      "p": "a photographer standing on a platform",
      "t": 4,
      "th": "where X was located → X standing on"
     }
    ],
    "say": "บนแท่นมีช่างภาพยืนอยู่",
    "ans": "photographer"
   },
   "12": {
    "links": [
     {
      "q": "conscious manipulation of objects",
      "p": "deliberate and focussed manipulation",
      "t": 2,
      "th": "conscious = deliberate (ตั้งใจ)"
     },
     {
      "q": "activity similar to …",
      "p": "what appeared to be a game",
      "t": 2,
      "th": "similar to ≈ appeared to be"
     }
    ],
    "say": "พฤติกรรมเหมือนการเล่นเกม",
    "ans": "game"
   },
   "13": {
    "links": [
     {
      "q": "movements",
      "p": "hit out at ice and snow",
      "t": 1,
      "th": "movements คลุมการตีน้ำแข็งและหิมะ"
     },
     {
      "q": "suggesting …",
      "p": "seemingly out of frustration",
      "t": 2,
      "th": "suggesting ≈ seemingly"
     },
     {
      "q": "disappointed when hunting",
      "p": "just missed out on a kill",
      "t": 2,
      "th": "ล่าพลาด = ผิดหวังตอนล่า"
     }
    ],
    "say": "ตีน้ำแข็งเพราะหงุดหงิด",
    "ans": "frustration"
   },
   "14": {
    "links": [
     {
      "q": "A single certainty",
      "p": "there is no question that … one monument",
      "t": 2,
      "th": "certainty = no question (แน่นอน)"
     },
     {
      "q": "less definite facts",
      "p": "written and argued about for centuries",
      "t": 2,
      "th": "ถกเถียงกันมานาน ≈ ไม่แน่นอน"
     }
    ],
    "say": "ย่อหน้า A: เรื่องอื่นเถียงกัน มีเรื่องเดียวที่แน่นอน",
    "ans": "iv"
   },
   "15": {
    "links": [
     {
      "q": "An idea",
      "p": "conceived of building",
      "t": 4,
      "th": "idea (คำนาม) → conceived (คำกริยา)"
     },
     {
      "q": "burial structures",
      "p": "tomb",
      "t": 1,
      "th": "burial structures คลุม tomb"
     }
    ],
    "say": "ย่อหน้า B: ไอเดียสร้างสุสานแบบใหม่",
    "ans": "vii"
   },
   "16": {
    "links": [
     {
      "q": "A difficult task",
      "p": "a challenge",
      "t": 2,
      "th": "difficult task = challenge"
     },
     {
      "q": "those involved",
      "p": "the builders",
      "t": 1,
      "th": "those involved คลุม builders"
     }
    ],
    "say": "ย่อหน้า C: งานยากของคนสร้าง",
    "ans": "ii"
   },
   "17": {
    "links": [
     {
      "q": "the external buildings and areas",
      "p": "a temple, courtyards, shrines … a wall … a trench",
      "t": 1,
      "th": "คำกว้างคำเดียว คลุมของหลายอย่างรอบนอก"
     }
    ],
    "say": "ย่อหน้า D: ภาพรวมสิ่งก่อสร้างรอบพีระมิด",
    "ans": "v"
   },
   "18": {
    "links": [
     {
      "q": "artefacts",
      "p": "stone vessels",
      "t": 1,
      "th": "artefacts คลุมภาชนะหิน"
     },
     {
      "q": "within the pyramid",
      "p": "inside the pyramid",
      "t": 2,
      "th": "within = inside"
     }
    ],
    "say": "ย่อหน้า E: ห้องและของข้างในพีระมิด",
    "ans": "i"
   },
   "19": {
    "links": [
     {
      "q": "the few remains",
      "p": "a small number of his valuables",
      "t": 2,
      "th": "few = small number"
     },
     {
      "q": "An incredible experience",
      "p": "astonish and amaze the archaeologists",
      "t": 4,
      "th": "คำนาม → คำกริยา"
     }
    ],
    "say": "ย่อหน้า F: ของเหลือน้อย แต่ยังน่าทึ่ง",
    "ans": "viii"
   },
   "20": {
    "links": [
     {
      "q": "others copied",
      "p": "the other … builders … would follow",
      "t": 2,
      "th": "copied ≈ follow"
     },
     {
      "q": "design",
      "p": "archetype",
      "t": 2,
      "th": "แบบ = ต้นแบบ"
     }
    ],
    "say": "ย่อหน้า G: แบบที่คนอื่นทำตาม",
    "ans": "vi"
   },
   "21": {
    "links": [
     {
      "q": "as big as",
      "p": "the size of",
      "t": 2,
      "th": "ใหญ่เท่า"
     },
     {
      "q": "Egyptian … of the past",
      "p": "a city in ancient Egypt",
      "t": 2,
      "th": "of the past = ancient"
     }
    ],
    "say": "ใหญ่เท่าเมืองหนึ่งในอียิปต์โบราณ",
    "ans": "city"
   },
   "22": {
    "links": [
     {
      "q": "accommodation",
      "p": "living quarters",
      "t": 2,
      "th": "ที่พัก"
     },
     {
      "q": "occupied by …",
      "p": "for the priests",
      "t": 4,
      "th": "passive (occupied by) → for"
     }
    ],
    "say": "ที่พักเป็นของนักบวช",
    "ans": "priests"
   },
   "23": {
    "links": [
     {
      "q": "A … encircled the wall",
      "p": "the entire wall was then ringed by a trench",
      "t": 4,
      "th": "active → passive"
     },
     {
      "q": "encircled",
      "p": "ringed",
      "t": 2,
      "th": "ล้อมรอบ"
     }
    ],
    "say": "สิ่งที่ล้อมกำแพงคือคูน้ำ",
    "ans": "trench"
   },
   "24": {
    "links": [
     {
      "q": "knowledge of the … was required",
      "p": "would have needed to know … the location",
      "t": 4,
      "th": "คำนาม + passive → คำกริยา"
     },
     {
      "q": "real entrance",
      "p": "true opening",
      "t": 2,
      "th": "real = true · entrance = opening"
     }
    ],
    "say": "ต้องรู้ตำแหน่งของทางเข้าจริง",
    "ans": "location"
   },
   "25": {
    "links": [
     {
      "q": "A few of his possessions",
      "p": "a small number of his valuables",
      "t": 1,
      "th": "possessions คลุม valuables · few = small number"
     },
     {
      "q": "were still in his tomb",
      "p": "overlooked by the thieves",
      "t": 4,
      "th": "โจรมองข้าม → ของยังอยู่"
     }
    ],
    "say": "โจรขโมยไป แต่ยังเหลือของมีค่าอยู่บ้าง",
    "ans": "D"
   },
   "26": {
    "links": [
     {
      "q": "disagreement",
      "p": "19 years, but some historians … a much longer time",
      "t": 1,
      "th": "คำเดียวสรุปความเห็นที่ไม่ตรงกัน"
     },
     {
      "q": "the length of his reign",
      "p": "a much longer time for his rule",
      "t": 2,
      "th": "reign = rule"
     }
    ],
    "say": "นักประวัติศาสตร์เห็นไม่ตรงกันว่าครองราชย์นานแค่ไหน",
    "ans": "B"
   }
  }
}
