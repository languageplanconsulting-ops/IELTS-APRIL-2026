import type { WgbFocus, WgbStep } from './writingGuidedBuilder'
import type { Wgb2Focus } from './writingTask2Builder'
import type { WritingTask2Role } from './writingTask2Data'

/**
 * P'Doy's rule cards — the click-to-open "how to use it" dropdowns shown under the coach
 * bubble in both Writing builders.
 *
 * Source: the teacher's Thinkific course "IELTS ACADEMIC WRITING - INTENSIVE" study sheets
 * (Grammar Foundation for Band 7, Line Graph step-by-step, Bar/Pie/Table samples, Map sheet,
 * Article sheet, Vocabulary for describing data, Task 2 basics + introduction + pattern sheets).
 * A step or example the course does not teach does not belong here.
 *
 * Each rule has a few plain steps plus 3 example sentences for Task 1 and/or 3 for Task 2.
 * A rule that only exists in one task (e.g. the Task 1 Overview) simply has no list for the
 * other one — we never invent a fake example.
 *
 * Task 1 examples follow the teacher's SOP in CLAUDE.md (checked by
 * scripts/validate-writing-coach-rules.ts): fixed openers, the closed list of transitions,
 * "Overall, it can be clearly observed that …", and a comma before "respectively".
 * Task 2 examples follow the dictated essay templates.
 */
export type CoachExample = {
  en: string
  /** Part of `en` to highlight so the learner sees exactly what the rule is about. */
  mark?: string
  /** One short Thai line saying what to notice. */
  noteTh?: string
  /** Optional sentence shown before it, for linking words that only make sense in context. */
  before?: string
}

export type CoachRule = {
  id: string
  icon: string
  titleTh: string
  oneLineTh: string
  stepsTh: string[]
  /** Label for `before` lines; defaults to "ประโยคก่อนหน้า". */
  beforeLabelTh?: string
  task1?: CoachExample[]
  task2?: CoachExample[]
  avoidTh?: string
}

export const WRITING_COACH_RULES: CoachRule[] = [
  {
    id: 'intro',
    icon: '🎯',
    titleTh: 'Introduction: เขียนแค่ 1 ประโยค',
    oneLineTh: 'บอกว่าเรื่องนี้เกี่ยวกับอะไร ด้วยคำของเราเอง แล้วหยุด',
    stepsTh: [
      'Task 1 สูตร What + Compare + Where + When: กราฟอะไร + compares + อะไร + ที่ไหน + ปีไหน',
      'เริ่มด้วยชนิดกราฟ + compares เช่น "The line graph compares …"',
      'เปลี่ยนคำจากโจทย์เป็นคำใหม่ที่ความหมายเท่าเดิม (synonym)',
      'Task 1 กราฟตามปี: … over a 10-year period from ปี to ปี, measured in หน่วย แล้วจบ · ไม่มีช่วงเวลา: จบที่ in ปี',
      'Task 2: ① อธิบายโจทย์ด้วย while / whereas / although + synonym ② บอกจุดยืน + บอกว่า essay จะเขียนอะไร'
    ],
    avoidTh: 'Task 1 ห้ามมีประโยคที่ 2 และห้ามต่อท้ายด้วยคำเติม เช่น across the categories included in the data / presenting … / highlighting …',
    task1: [
      {
        en: 'The line graph compares the percentage of students using online learning platforms and attending in-person classes over a 10-year period from 2014 to 2024, measured in percentages.',
        mark: 'over a 10-year period from 2014 to 2024',
        noteTh: 'กราฟตามปี: ชนิดกราฟ + compares + the number/amount/percentage of … + over a …-year period from ปี to ปี, measured in หน่วย'
      },
      {
        en: 'The two pie charts compare the value of goods traded between the US and Vietnam by product category in 2023.',
        mark: 'in 2023',
        noteTh: 'ไม่มีช่วงเวลา: ชนิดกราฟ + compares + เรื่อง + in ปี แล้วจบเลย'
      },
      {
        en: 'The maps compare the transformation of a town centre from 2005 to 2025.',
        mark: 'The maps compare',
        noteTh: 'แผนที่: The maps compare + สิ่งที่เปลี่ยน'
      }
    ],
    task2: [
      {
        en: 'It has been widely argued that while old buildings preserve a city’s history, they should be replaced to make room for modern housing.',
        mark: 'It has been widely argued that',
        noteTh: 'ประโยคแรกของ intro แบบ To what extent: เล่าที่คนถกเถียงกัน'
      },
      {
        en: 'While it is argued by some that building more subways is the best way to ease congestion, others claim that improving roads is a better investment.',
        mark: 'While it is argued by some that',
        noteTh: 'แบบ Discuss both views: วางสองมุมไว้ในประโยคเดียว'
      },
      {
        en: 'This essay will elaborate on the reasons for this before suggesting some solutions to tackle this issue.',
        mark: 'elaborate on',
        noteTh: 'แบบ Double question: ประโยคที่ 2 ต้องตรงกับ 2 คำถามของโจทย์ทีละข้อ'
      }
    ]
  },
  {
    id: 'overview',
    icon: '🔭',
    titleTh: 'Overview: 1 ประโยค เปิดด้วย Overall',
    oneLineTh: 'บอกภาพรวมที่สำคัญที่สุด — ไม่ใส่ตัวเลข',
    stepsTh: [
      'เปิดด้วย "Overall, it can be clearly observed that" ทุกครั้ง',
      'กราฟตามปี: X experienced an upward trend, while Y showed a downward trend over the given period',
      'ไม่มีปี: อะไรมากที่สุด (accounted for the largest proportion) while / whereas อะไรน้อยที่สุด',
      'แผนที่: various transformations took place, including the addition of …, the … of …, and the … of …',
      'ไม่ใส่ตัวเลข และจบที่ 1 ประโยคเท่านั้น'
    ],
    avoidTh: 'อย่าเขียน contrasting with / leaving other sources / was the smallest in share — ใช้ ", while" แทน',
    task1: [
      {
        en: 'Overall, it can be clearly observed that online learning experienced an upward trend, while in-person classes showed a downward trend over the given period.',
        mark: 'while',
        noteTh: 'กราฟตามปี: บอกทิศทางของแต่ละเส้น แล้วเชื่อมด้วย while'
      },
      {
        en: 'Overall, it can be clearly observed that agriculture accounted for the largest proportion of water use in Australia, whereas industry made up the largest proportion in Canada.',
        mark: 'accounted for the largest proportion',
        noteTh: 'สองภาพ: บอกสิ่งที่มากที่สุดของแต่ละภาพ เชื่อมด้วย whereas'
      },
      {
        en: 'Overall, it can be clearly observed that various transformations took place, including the addition of residential housing and a civic centre, the demolition of the shopping mall, and the transformation of the industrial zone into a tech park.',
        mark: 'various transformations took place, including',
        noteTh: 'แผนที่: the addition of … / the demolition of … / the transformation of … into …'
      }
    ]
  },
  {
    id: 'trend',
    icon: '📈',
    titleTh: 'Trend phrase: ทิศทางของเส้นกราฟ',
    oneLineTh: 'ใช้ในประโยค Overview ของกราฟตามปี',
    stepsTh: [
      'เส้นขึ้น → "experienced an upward trend" (ห้ามใช้ showed)',
      'เส้นลง → "showed a downward trend"',
      'ขึ้น ๆ ลง ๆ → "fluctuated"',
      'ไม่เปลี่ยนเลย → "remained unchanged" — และห้ามใส่ตัวเลขในประโยคนี้'
    ],
    task1: [
      {
        en: 'Overall, it can be clearly observed that remote working experienced an upward trend.',
        mark: 'experienced an upward trend',
        noteTh: 'ขึ้น → experienced an upward trend'
      },
      {
        en: 'Overall, it can be clearly observed that in-person classes showed a downward trend.',
        mark: 'showed a downward trend',
        noteTh: 'ลง → showed a downward trend'
      },
      {
        en: 'Overall, it can be clearly observed that the number of tourist arrivals fluctuated throughout the period.',
        mark: 'fluctuated',
        noteTh: 'ขึ้นลงสลับกัน → fluctuated'
      }
    ]
  },
  {
    id: 'opener',
    icon: '🚪',
    titleTh: 'ประโยคแรกของ Body: ใช้คำเปิดที่กำหนด',
    oneLineTh: 'ประโยคแรกเปิดด้วยคำของครู — ประโยคหลังจากนั้นใช้ linking word',
    stepsTh: [
      'Pie / Bar / Table / Map: Body 1 = "Starting with …" · Body 2 = "In terms of …"',
      'Map: Body 1 พูดถึงฝั่ง northern หรือ western · Body 2 พูดถึงฝั่ง eastern หรือ southern',
      'กราฟตามปี: Body 1 = "Starting in ปี, at ตัวเลข, …" · Body 2 = "From ปี onwards, …" (ใส่ปีจริงจากกราฟทุกครั้ง)',
      'ประโยคที่ 2 เป็นต้นไป ต้องขึ้นต้นด้วย linking word (ดูกฎถัดไป)'
    ],
    task1: [
      {
        en: 'Starting in 2014, at 82%, the figure for in-person classes was much higher than that of online learning, which stood at only 18%.',
        mark: 'Starting in 2014, at 82%,',
        noteTh: 'กราฟตามปี Body 1 → Starting in ปี, at ตัวเลข'
      },
      {
        en: 'From 2018 onwards, the figure for online learning continued to grow and reached a peak at 74% in 2024.',
        mark: 'From 2018 onwards,',
        noteTh: 'กราฟตามปี Body 2 → From ปี onwards'
      },
      {
        en: 'Starting with Australia, at 65%, agriculture accounted for the highest proportion of water use, followed by industry and households at 18% and 12%, respectively.',
        mark: 'Starting with',
        noteTh: 'Pie / Bar / Table Body 1 → Starting with (Body 2 → In terms of)'
      }
    ]
  },
  {
    id: 'link-contrast',
    icon: '↔️',
    titleTh: 'คำ "แต่": However / On the other hand / In contrast',
    oneLineTh: 'ใช้เมื่อประโยคนี้ตรงข้ามหรือต่างจากประโยคก่อนหน้า',
    stepsTh: [
      'ดูประโยคก่อนหน้า แล้วถามว่า "ประโยคนี้ตรงข้ามกันไหม?" (ตัวหนึ่งใหญ่ ตัวหนึ่งเล็ก)',
      'ถ้าตรงข้าม ให้ขึ้นต้นด้วย However / On the other hand / In contrast',
      'ใส่ comma หลังคำเชื่อม แล้วเขียนข้อมูลที่ตรงข้าม',
      'กลางประโยคใช้ ", while / whereas" เทียบสองอย่างได้ (ทั้ง Task 1 และ Task 2)'
    ],
    avoidTh: 'Task 1 ห้ามใช้ By contrast / Meanwhile — ใช้ได้เฉพาะคำในลิสต์ของครู',
    task1: [
      {
        before: 'In 2014, the figure for in-person classes was 82%, while that of online learning was 18%.',
        en: 'However, the figure for online learning increased dramatically to 34% in 2018, while that of in-person classes decreased steadily from 82% to 66%.',
        mark: 'However,',
        noteTh: 'เปลี่ยนจากตัวเลขเริ่มต้น ไปเล่าการเปลี่ยนแปลง → However'
      },
      {
        before: 'From 2018 onwards, the figure for online learning continued to grow and reached a peak at 74% in 2024.',
        en: 'On the other hand, the figure for in-person classes dropped sharply from 66% in 2018 and reached the lowest point at 26% in 2024.',
        mark: 'On the other hand,',
        noteTh: 'เส้นหนึ่งขึ้น อีกเส้นลง → On the other hand'
      },
      {
        before: 'Aircraft parts dominated at $72 million.',
        en: 'In contrast, cars made up the smallest proportion, at just $6 million.',
        mark: 'In contrast,',
        noteTh: 'ใหญ่สุด vs เล็กสุด → In contrast'
      }
    ],
    task2: [
      {
        en: 'However, some might argue that building more roads only encourages even more traffic.',
        mark: 'However,',
        noteTh: 'เปิด Body 2 ของ Discuss both views: มุมที่อีกฝั่งคิด'
      },
      {
        en: 'However, I would personally argue in favor of the idea that public transport deserves more funding.',
        mark: 'However,',
        noteTh: 'เปิดความเห็นของเรา หลังเล่ามุมตรงข้ามไปแล้ว'
      },
      {
        en: 'However, this argument is simply invalid given that cheaper tickets already attract many commuters.',
        mark: 'However,',
        noteTh: 'โต้แย้งข้อกังวลใน Advantages/Disadvantages'
      }
    ]
  },
  {
    id: 'link-same',
    icon: '🤝',
    titleTh: 'คำ "เหมือนกัน": Similarly / Likewise',
    oneLineTh: 'ใช้เมื่อประโยคนี้คล้ายกับประโยคก่อนหน้า',
    stepsTh: [
      'ดูประโยคก่อนหน้า แล้วถามว่า "ประโยคนี้ไปทางเดียวกันไหม?"',
      'ถ้าคล้ายกัน ให้ขึ้นต้นด้วย Similarly หรือ Likewise',
      'ใส่ comma แล้วเขียนข้อมูลใหม่ที่ไปทางเดียวกัน'
    ],
    task1: [
      {
        before: 'From 2018 onwards, the figure for smart TVs continued to grow and reached a peak at 76% in 2024.',
        en: 'Similarly, laptop ownership rose steadily to 64% in 2024.',
        mark: 'Similarly,',
        noteTh: 'สองเส้นขึ้นเหมือนกัน → Similarly'
      },
      {
        before: 'GrabFood and Foodpanda together made up 65% of the market.',
        en: 'Similarly, Line Man and other apps together accounted for 35% of all orders.',
        mark: 'Similarly,',
        noteTh: 'เล่าแบบเดียวกันกับอีกกลุ่ม → Similarly'
      },
      {
        before: 'The garden to the west of the main building was turned into a sports hall.',
        en: 'Likewise, the garden to the east of the main building was transformed into a science block.',
        mark: 'Likewise,',
        noteTh: 'สองพื้นที่เปลี่ยนไปทางเดียวกัน → Likewise'
      }
    ]
  },
  {
    id: 'link-notice',
    icon: '✨',
    titleTh: 'คำ "น่าสนใจ": Interestingly / Surprisingly',
    oneLineTh: 'ใช้เมื่อมีตัวเลขที่เด่น แปลก หรือคาดไม่ถึง',
    stepsTh: [
      'หาตัวเลขหรือข้อเท็จจริงที่เด่น หรือน่าแปลกใจ',
      'ขึ้นต้นด้วย Interestingly, หรือ Surprisingly, (ใช้ Surprisingly เมื่อมันคาดไม่ถึงจริง ๆ)',
      'หรือใช้ "It is interesting to note that" / "It is noticeable that" แล้วเขียนประโยคเต็มต่อเลย (ไม่ต้องมี comma)',
      'อย่าใช้ซ้ำทุกประโยค — ใช้พอเหมาะ'
    ],
    task1: [
      {
        before: 'At 34%, Apple accounted for the highest proportion of sales, followed by Samsung at 28%.',
        en: 'Interestingly, Apple and Samsung together made up 62% of the market, which was more than half of all sales.',
        mark: 'Interestingly,',
        noteTh: 'ตัวเลขที่เด่น → Interestingly'
      },
      {
        before: 'In US exports to Vietnam, machinery stood at $30.5 million.',
        en: 'Surprisingly, other goods reached $35 million, which was higher than the figure for machinery.',
        mark: 'Surprisingly,',
        noteTh: 'เรื่องที่คาดไม่ถึง → Surprisingly'
      },
      {
        before: 'The figure for in-person classes reached the lowest point at 26% in 2024.',
        en: 'It is interesting to note that the figure for online learning in 2024 was more than four times that recorded in 2014.',
        mark: 'It is interesting to note that',
        noteTh: 'ตามด้วยประโยคเต็ม ไม่มี comma (ใช้ It is noticeable that ได้เหมือนกัน)'
      }
    ]
  },
  {
    id: 'participle',
    icon: '🔗',
    titleTh: 'ต่อท้ายประโยค: S + V, V-ing / followed by / before + V-ing',
    oneLineTh: 'เติมวลี V-ing หรือ V3 ท้ายประโยค แทนการเริ่มประโยคใหม่',
    stepsTh: [
      'S + V, V-ing = บอกสิ่งที่เกิดต่อ เช่น reaching, peaking at',
      'before / after + V-ing = ก่อน / หลังจากนั้น เช่น before falling to … · after dropping to …',
      'followed by … at …, respectively = อันดับถัดไป',
      'Task 2: S + V, V-ing (…, reducing traffic) · ขยายคำนาม: V-ing = กำลังเกิด (growing population) · V3 = ถูกทำ (preserved buildings)'
    ],
    task1: [
      {
        en: 'Interestingly, the number then recovered strongly, reaching a new high of 48,000 in 2023.',
        mark: 'reaching a new high of 48,000',
        noteTh: 'S + V, V-ing: บอกว่าไปถึงเท่าไร'
      },
      {
        en: 'Starting with Vietnam’s exports to the US, at $23 million, coffee accounted for the highest value, followed by fruit and vegetables at $16 million.',
        mark: 'followed by',
        noteTh: 'V3: ต่อด้วยอันดับถัดไปโดยไม่ต้องเริ่มประโยคใหม่'
      },
      {
        en: 'From 2018 onwards, the figure for remote work continued to grow and reached a peak at 58% in 2020, before falling to 45% in 2024.',
        mark: 'before falling to 45% in 2024',
        noteTh: 'before + V-ing: บอกสิ่งที่เกิดหลังจุดสูงสุด'
      }
    ],
    task2: [
      {
        en: 'Governments should invest in public transport, reducing traffic in major cities.',
        mark: 'reducing traffic in major cities',
        noteTh: 'S + V, V-ing: บอกผลที่ตามมา'
      },
      {
        en: 'A growing population is putting pressure on public services.',
        mark: 'growing population',
        noteTh: 'V-ing หน้านาม = กำลังเพิ่มขึ้นอยู่'
      },
      {
        en: 'Preserved buildings attract tourists and strengthen a city’s identity.',
        mark: 'Preserved buildings',
        noteTh: 'V3 หน้านาม = ถูกอนุรักษ์ไว้แล้ว'
      }
    ]
  },
  {
    id: 'respectively',
    icon: '🔢',
    titleTh: 'respectively = ตามลำดับ',
    oneLineTh: 'จับคู่ชื่อกับตัวเลขตามลำดับ — ต้องมี comma นำหน้าเสมอ',
    stepsTh: [
      'เขียนชื่อสองอย่าง: A and B',
      'เขียนตัวเลขสองตัวตามลำดับเดียวกัน',
      'ปิดท้ายด้วย ", respectively" (comma ก่อนเสมอ)',
      'ชื่อแรกคู่กับตัวเลขแรก ชื่อที่สองคู่กับตัวเลขที่สอง'
    ],
    avoidTh: 'ห้ามลืม comma หน้า respectively',
    task1: [
      {
        en: 'Starting with Australia, at 65%, agriculture accounted for the highest proportion of water use, followed by industry and households at 18% and 12%, respectively.',
        mark: ', respectively',
        noteTh: 'industry = 18% · households = 12%'
      },
      {
        en: 'Starting in 2014, at 58%, the figure for desktops was the highest among all three devices, followed by laptops and smart TVs at 42% and 12%, respectively.',
        mark: ', respectively',
        noteTh: 'laptops = 42% · smart TVs = 12%'
      },
      {
        en: 'Starting with the monthly averages, at 180,000, the British Museum attracted the largest number of visitors, followed by the Natural History Museum and the Science Museum at 145,000 and 95,000, respectively.',
        mark: ', respectively',
        noteTh: 'Natural History = 145,000 · Science = 95,000'
      }
    ]
  },
  {
    id: 'referencing',
    icon: '👈',
    titleTh: 'this figure / that of / those of',
    oneLineTh: 'ใช้แทนคำนามที่เพิ่งพูดไป จะได้ไม่ต้องพูดซ้ำ',
    stepsTh: [
      'พูดถึงตัวเลขของสิ่งหนึ่ง → the figure for + สิ่งนั้น',
      'อ้างถึงตัวเลขที่เพิ่งพูด → this figure',
      'เทียบกับของอีกอย่าง (เอกพจน์) → that of + สิ่งที่เทียบ · พหูพจน์ → those of',
      'Task 2: ใช้ this + คำนาม (this action, this situation) ชี้กลับสิ่งที่เพิ่งพูด'
    ],
    task1: [
      {
        before: 'The British Museum attracted 180,000 visitors per month.',
        en: 'Interestingly, the figure for the British Museum was almost twice that of the Science Museum.',
        mark: 'the figure for',
        noteTh: 'the figure for … = ตัวเลขของ … · that of = ตัวเลขของอีกอัน'
      },
      {
        en: 'Starting in 2014, at 82%, the figure for in-person classes was much higher than that of online learning, which stood at only 18%.',
        mark: 'that of',
        noteTh: 'that of = the figure of … ไม่ต้องพูดซ้ำ'
      },
      {
        en: 'In contrast, the shares of seafood and rice were far smaller than those of fruit and vegetables.',
        mark: 'those of',
        noteTh: 'shares เป็นพหูพจน์ → those of'
      }
    ],
    task2: [
      {
        before: 'The government has introduced new policies to reduce pollution.',
        en: 'This action is expected to lower carbon emissions significantly.',
        mark: 'This action',
        noteTh: 'This + คำนาม ชี้กลับประโยคก่อนหน้า'
      },
      {
        en: 'The working hours in the UK are shorter than those of Japan.',
        mark: 'those of',
        noteTh: 'those of = the working hours of … (พหูพจน์)'
      },
      {
        before: 'Public transport is cheaper and cleaner than driving.',
        en: 'In this respect, it is evident that governments should invest in it.',
        mark: 'In this respect',
        noteTh: 'In this respect = ในแง่นี้ (ใช้ปิด Body)'
      }
    ]
  },
  {
    id: 'degree-adverb',
    icon: '⚡',
    titleTh: 'Adverb บอกความเร็วของการเปลี่ยน',
    oneLineTh: 'วางหลัง verb เพื่อบอกว่าเปลี่ยนเร็วหรือช้า',
    stepsTh: [
      'มาก / เร็ว → dramatically, drastically, sharply, significantly',
      'สม่ำเสมอ → steadily · ค่อย ๆ → gradually',
      'น้อย → slightly, marginally',
      'วางหลัง verb: rose steadily · dropped sharply'
    ],
    task1: [
      {
        en: 'However, the figure for online learning increased dramatically to 34% in 2018, while that of in-person classes decreased steadily from 82% to 66%.',
        mark: 'increased dramatically',
        noteTh: 'dramatically = เปลี่ยนมาก · steadily = สม่ำเสมอ'
      },
      {
        en: 'Similarly, laptop ownership rose steadily to 64% in 2024.',
        mark: 'rose steadily',
        noteTh: 'steadily = ขึ้นสม่ำเสมอ'
      },
      {
        en: 'Interestingly, spending in the UK rose slightly to a peak at $55 in 2020, before falling to $53 in 2024.',
        mark: 'rose slightly',
        noteTh: 'slightly = เปลี่ยนน้อย'
      }
    ]
  },
  {
    id: 'verb-tense',
    icon: '⏱️',
    titleTh: 'ผันกริยาให้ถูก (tense / รูปกริยา)',
    oneLineTh: 'Task 1 = ดูปีในโจทย์ · Task 2 = Present เป็นหลัก',
    stepsTh: [
      'Task 1: ปีในอดีต → past simple (was, rose) · แผนที่ถึงปัจจุบัน → present perfect (has been added) · อนาคต → will',
      'เช็คประธาน: เอกพจน์ = was · พหูพจน์ = were',
      'Task 2: Present Simple ~85% · ตัวอย่างที่มีปีในอดีต = Past Simple ~15%',
      'passive = be + V3 (should be + V3) · หลัง modal ใช้ base form · หลัง by / for / on ใช้ V-ing'
    ],
    task1: [
      {
        en: 'Starting with Vietnam’s exports to the US, coffee was the most valuable category at $23 million.',
        mark: 'was',
        noteTh: 'ประธาน coffee เอกพจน์ + อดีต → was'
      },
      {
        en: 'Similarly, laptop ownership rose steadily to 64% in 2024.',
        mark: 'rose',
        noteTh: 'rise → rose (อดีตไม่ปกติ)'
      },
      {
        en: 'Interestingly, a new entrance has been added on the western edge, leading in from Eldon Street.',
        mark: 'has been added',
        noteTh: 'แผนที่ 1920 → ปัจจุบัน = present perfect (has been + V3)'
      }
    ],
    task2: [
      {
        en: 'It has been widely argued that technology is making students lazy.',
        mark: 'has been widely argued',
        noteTh: 'passive: has been + V3'
      },
      {
        en: 'For example, London introduced a congestion charge in 2003.',
        mark: 'introduced',
        noteTh: 'ตัวอย่างที่มีปีในอดีต → Past Simple'
      },
      {
        en: 'More attention should be given to preventive healthcare.',
        mark: 'should be given',
        noteTh: 'passive หลัง modal: should be + V3'
      }
    ]
  },
  {
    id: 'article',
    icon: '📖',
    titleTh: 'a / an / the',
    oneLineTh: 'เอกพจน์ต้องมี a / an / the · พหูพจน์ / นับไม่ได้ทั่วไป = ไม่ใส่',
    stepsTh: [
      'คำนามเอกพจน์มี a / an / the เสมอ (ยกเว้นชื่อเฉพาะ เช่น ชื่อประเทศ)',
      'a / an = พูดครั้งแรก ไม่เจาะจง · an ใช้หน้าเสียงสระ (an upward trend)',
      'the = พูดถึงซ้ำ / เจาะจง / The … of … (the figure for Sweden)',
      'พหูพจน์ทั่วไป หรือนับไม่ได้ทั่วไป → ไม่ใส่ (people, plastic bags, money) · Task 2 ใช้ the กับ noun of noun'
    ],
    task1: [
      {
        en: 'Overall, it can be clearly observed that coffee accounted for the largest proportion of Vietnam’s exports to the US.',
        mark: 'the largest proportion',
        noteTh: 'ที่สุดมีอันเดียว → the'
      },
      {
        en: 'Overall, it can be clearly observed that online learning experienced an upward trend.',
        mark: 'an upward trend',
        noteTh: 'upward ขึ้นต้นเสียงสระ → an'
      },
      {
        en: 'Starting with the northern part of the map, while the shopping mall was replaced by residential housing, the car park was turned into a civic centre.',
        mark: 'a civic centre',
        noteTh: 'ครั้งแรก = a · the shopping mall / the car park = อยู่ในแผนที่แล้ว (เจาะจง)'
      }
    ],
    task2: [
      {
        en: 'Education plays a key role in reducing poverty.',
        mark: 'Education plays',
        noteTh: 'education นับไม่ได้ทั่วไป → ไม่ใส่ the'
      },
      {
        en: 'Cities often struggle with traffic congestion.',
        mark: 'Cities often',
        noteTh: 'cities พหูพจน์ทั่วไป → ไม่ใส่ the'
      },
      {
        en: 'People should prioritise the happiness of others over money.',
        mark: 'the happiness of others',
        noteTh: 'noun of noun → the · money นับไม่ได้ทั่วไป → ไม่ใส่'
      }
    ]
  },
  {
    id: 'paraphrase',
    icon: '🔄',
    titleTh: 'Paraphrase = เรื่องเดิม คำใหม่',
    oneLineTh: 'เปลี่ยนคำโจทย์เป็น synonym หรือเปลี่ยนโครงสร้าง ความหมายต้องเท่าเดิม',
    stepsTh: [
      'หา synonym: shows → compares / illustrates / represents · number → proportion / value · changes → transformation',
      'หรือเปลี่ยนโครงสร้าง: between … and … → over a 10-year period from … to …',
      'เช็คว่าความหมายไม่เพี้ยน (value = มูลค่า ไม่ใช่ weight = น้ำหนัก)',
      'Task 2: ใช้ while / whereas / although + synonym + สลับโครงสร้างประโยค'
    ],
    beforeLabelTh: 'โจทย์',
    task1: [
      {
        before: 'The table shows the percentage of students at each university.',
        en: 'The table compares the proportion of students enrolled at several universities.',
        mark: 'compares the proportion',
        noteTh: 'shows → compares · percentage → proportion'
      },
      {
        before: 'The graph shows changes in the number of people using the internet.',
        en: 'The line graph compares the percentage of internet users over a 10-year period from 2010 to 2020.',
        mark: 'over a 10-year period',
        noteTh: 'เปลี่ยนโครงสร้าง + ใส่ช่วงเวลา'
      },
      {
        before: 'The maps show changes to a town centre.',
        en: 'The maps compare the transformation of a town centre.',
        mark: 'transformation',
        noteTh: 'changes → transformation'
      }
    ],
    task2: [
      {
        before: 'Some people think that museums are no longer necessary.',
        en: 'It has been widely argued that museums have lost their purpose in the digital age.',
        mark: 'lost their purpose',
        noteTh: 'no longer necessary → lost their purpose'
      },
      {
        before: 'Some believe that children should start school at a very early age.',
        en: 'It has been widely argued that formal education should begin at an early age.',
        mark: 'formal education should begin',
        noteTh: 'start school → formal education should begin'
      },
      {
        before: 'The number of people who live alone is increasing.',
        en: 'While it is argued by some that living alone is becoming more common, others see it as a sign of independence.',
        mark: 'becoming more common',
        noteTh: 'increasing → becoming more common'
      }
    ]
  },
  {
    id: 'word-choice',
    icon: '🧩',
    titleTh: 'เลือกคำให้ตรงความหมาย',
    oneLineTh: 'อ่านทั้งประโยคก่อน แล้วค่อยเลือกคำ',
    stepsTh: [
      'อ่านทั้งประโยค ไม่ใช่แค่คำรอบช่อง',
      'ตัดตัวเลือกที่ความหมายผิดออกก่อน (เช่น weight ใช้กับเงินไม่ได้)',
      'เช็คชนิดคำ: ช่องนี้ต้องเป็น noun, verb หรือ adjective?',
      'เช็คคำที่ชอบมาคู่กัน เช่น account for · make up · followed by · play a crucial role'
    ],
    task1: [
      {
        en: 'Starting with Australia, at 65%, agriculture accounted for the highest proportion of water use, followed by industry and households at 18% and 12%, respectively.',
        mark: 'accounted for',
        noteTh: 'account for = คิดเป็นสัดส่วน (คำคู่)'
      },
      {
        en: 'In contrast, cars made up the smallest proportion, at just $6 million.',
        mark: 'made up',
        noteTh: 'make up = ประกอบเป็น (คำคู่)'
      },
      {
        en: 'In terms of the southern section of the map, while the industrial zone located in the southwest was transformed into a tech park, the market and the open space were replaced by a library and a park.',
        mark: 'replaced by',
        noteTh: 'replaced by = ถูกแทนที่ด้วย (ไม่ใช่ replaced into)'
      }
    ],
    task2: [
      {
        en: 'Individual efforts such as cleaning the streets play a crucial role in fostering a more habitable society.',
        mark: 'play a crucial role',
        noteTh: 'play a crucial role = มีบทบาทสำคัญ (ไม่ใช่ do / make)'
      },
      {
        en: 'Governments should take measures to reduce pollution.',
        mark: 'take measures',
        noteTh: 'take measures = ดำเนินมาตรการ'
      },
      {
        en: 'Campaigns can raise awareness of healthy eating.',
        mark: 'raise awareness',
        noteTh: 'raise awareness = สร้างความตระหนัก'
      }
    ]
  },
  {
    id: 'letter-hint',
    icon: '🔤',
    titleTh: 'ช่องใบ้ตัวอักษร',
    oneLineTh: 'เห็นตัวแรก ๆ แล้วเติมที่เหลือให้ครบทั้งคำ',
    stepsTh: [
      'อ่านทั้งประโยค แล้วเดาว่าช่องนี้ต้องการความหมายอะไร',
      'ดูตัวอักษรที่ให้มา และจำนวนขีดที่เหลือ (1 ขีด = 1 ตัวอักษร)',
      'สะกดทั้งคำ และผันรูปให้ตรงบริบท (-ed / -ing / -s)',
      'ไม่แน่ใจความหมาย กดปุ่มตัวช่วยดูคำแปลไทยได้'
    ],
    task1: [
      {
        en: 'However, online learning rose ste_ _ _ _ _ from 2014 to 2018.',
        mark: 'ste_ _ _ _ _',
        noteTh: '→ steadily'
      },
      {
        en: 'Starting with Vietnam’s exports to the US, coffee was the most val_ _ _ _ _ category.',
        mark: 'val_ _ _ _ _',
        noteTh: '→ valuable'
      },
      {
        en: 'In terms of the southern section of the map, the industrial zone was tran_ _ _ _ _ _ _ into a tech park.',
        mark: 'tran_ _ _ _ _ _ _',
        noteTh: '→ transformed'
      }
    ],
    task2: [
      {
        en: 'Regular exercise improves both physical and mental he_ _ _ _.',
        mark: 'he_ _ _ _',
        noteTh: '→ health'
      },
      {
        en: 'Governments must invest in sus_ _ _ _ _ _ _ _ energy.',
        mark: 'sus_ _ _ _ _ _ _ _',
        noteTh: '→ sustainable'
      },
      {
        en: 'A strong sense of mot_ _ _ _ _ _ _ helps learners succeed.',
        mark: 'mot_ _ _ _ _ _ _',
        noteTh: '→ motivation'
      }
    ]
  },
  {
    id: 'plural',
    icon: '🔢',
    titleTh: 'เอกพจน์ / พหูพจน์ (เติม -s ไหม?)',
    oneLineTh: 'ดูคำบอกจำนวนก่อน แล้วค่อยตัดสิน',
    stepsTh: [
      'many / these / several / their → พหูพจน์ (เติม -s)',
      'a / an / each / every / one → เอกพจน์',
      'นามนับไม่ได้ (information, research, evidence) ไม่เติม -s',
      '"the number of + พหูพจน์" ใช้กริยาเอกพจน์ (the number of visitors was)'
    ],
    task1: [
      {
        before: 'Chinese students made up 32% of learners.',
        en: 'However, each category recorded a different figure.',
        mark: 'each category',
        noteTh: 'each → เอกพจน์ → category'
      },
      {
        en: 'Interestingly, these figures were far higher than the national average.',
        mark: 'these figures were',
        noteTh: 'these → พหูพจน์ → figures + were'
      },
      {
        en: 'On the other hand, the number of visitors was lower in winter.',
        mark: 'the number of visitors was',
        noteTh: 'the number of … ใช้ was (เอกพจน์)'
      }
    ],
    task2: [
      {
        en: 'Many students struggle to balance study and part-time work.',
        mark: 'Many students',
        noteTh: 'many → พหูพจน์ → students'
      },
      {
        en: 'Each citizen has a responsibility to protect the environment.',
        mark: 'Each citizen has',
        noteTh: 'each → เอกพจน์ → citizen + has'
      },
      {
        en: 'Research shows that regular exercise improves concentration.',
        mark: 'Research shows',
        noteTh: 'research นับไม่ได้ → ไม่เติม -s และกริยา shows'
      }
    ]
  },
  {
    id: 'word-type',
    icon: '🏷️',
    titleTh: 'noun / adjective / adverb',
    oneLineTh: 'ดูตำแหน่งในประโยคว่าช่องนี้ต้องการคำชนิดไหน',
    stepsTh: [
      'หลัง a / the / adjective → ต้องเป็น noun (significant benefits)',
      'หน้า noun → adjective (cultural identity)',
      'ขยายกริยา → adverb ที่มักลงท้าย -ly (widely argued)',
      'หลัง is / was / remains → adjective (was steady)'
    ],
    task1: [
      {
        en: 'However, in-person classes dropped sharply, reaching 26% in 2024.',
        mark: 'dropped sharply',
        noteTh: 'sharply = adverb ขยาย dropped'
      },
      {
        en: 'Starting with Vietnam’s exports to the US, coffee was the most valuable category at $23 million.',
        mark: 'valuable category',
        noteTh: 'valuable = adjective หน้า noun category'
      },
      {
        en: 'In contrast, the decline in visitor numbers was steady.',
        mark: 'was steady',
        noteTh: 'หลัง was ใช้ adjective (steady)'
      }
    ],
    task2: [
      {
        en: 'It has been widely argued that old buildings should be preserved.',
        mark: 'widely argued',
        noteTh: 'widely = adverb ขยาย argued'
      },
      {
        en: 'Preserving cultural identity is a key reason for protecting old buildings.',
        mark: 'cultural identity',
        noteTh: 'cultural = adjective หน้า noun identity'
      },
      {
        en: 'Technology offers significant benefits to students.',
        mark: 'significant benefits',
        noteTh: 'benefits = noun หลัง adjective'
      }
    ]
  },
  {
    id: 'comma',
    icon: '✂️',
    titleTh: 'Comma ( , ) ใส่ตรงไหน',
    oneLineTh: 'comma = จังหวะหยุดสั้น ๆ',
    stepsTh: [
      'หลังคำเปิดประโยค: However, … / In contrast, …',
      '5 โครงสร้าง: S + V, V-ing · S + V, which + V · S + V, and + S + V · S + V; however, S + V · Although S + V, S + V',
      'ก่อน respectively เสมอ',
      'ห้ามใส่ comma คั่นระหว่างประธานกับกริยาตรง ๆ'
    ],
    task1: [
      {
        en: 'Starting in 2014, at 82%, the figure for in-person classes was much higher than that of online learning, which stood at only 18%.',
        mark: ', which',
        noteTh: 'comma หลังปี หลังตัวเลขที่เปิดประโยค และก่อน which'
      },
      {
        en: 'However, seafood and rice were worth much less, at $4.4 and $4.3 million, respectively.',
        mark: ', respectively',
        noteTh: 'comma ก่อน respectively เสมอ'
      },
      {
        en: 'Interestingly, the number then recovered strongly, reaching a new high of 48,000 in 2023.',
        mark: ', reaching',
        noteTh: 'S + V, V-ing: comma ก่อนวลี V-ing'
      }
    ],
    task2: [
      {
        en: 'However, some might argue that more roads would reduce congestion.',
        mark: 'However,',
        noteTh: 'comma หลังคำเปิดประโยค'
      },
      {
        en: 'Old buildings, which often have great historical value, should be preserved.',
        mark: ', which',
        noteTh: 'comma ครอบ which ที่เพิ่มข้อมูล'
      },
      {
        en: 'In conclusion, although it is undeniable that technology helps learning, I am of the opinion that teachers remain essential.',
        mark: 'learning,',
        noteTh: 'comma หลังคำเปิด และหลัง although-clause'
      }
    ]
  },
  {
    id: 'punct',
    icon: '❗',
    titleTh: 'จุด . / จุลภาค , / อัฒภาค ;',
    oneLineTh: 'เลือกเครื่องหมายให้ตรงจังหวะความคิด',
    stepsTh: [
      '"." = จบความคิดที่สมบูรณ์แล้ว',
      '"," = คั่นส่วนขยายในประโยคเดียวกัน',
      '";" ใช้ในรูป "; however," และ "; therefore," (เซมิโคลอนนำหน้า คอมมาตามหลัง)',
      'ถ้าไม่ต้องใส่อะไรเลย ให้เลือกตัวเลือกว่าง'
    ],
    task2: [
      {
        en: 'To explain it simply, this is possibly because costs have risen; therefore, fewer families can afford private tuition.',
        mark: '; therefore,',
        noteTh: 'semicolon เชื่อมสองประโยค + comma หลัง therefore'
      },
      {
        en: 'Online learning is convenient; however, it reduces social interaction.',
        mark: '; however,',
        noteTh: 'semicolon นำหน้า however + comma ตามหลัง'
      },
      {
        en: 'Although some people prefer roads, others favour railways.',
        mark: 'roads,',
        noteTh: 'comma คั่นหลัง although-clause'
      }
    ]
  },
  {
    id: 't2-body-claim',
    icon: '🚪',
    titleTh: 'Body (Task 2) = Main idea → อธิบาย → ตัวอย่าง → สรุปย่อ',
    oneLineTh: 'ประโยคแรก = Main idea ตอบตรงคำถาม — 1 ย่อหน้า = 1 ไอเดียหลัก',
    stepsTh: [
      'ขีดเส้นใต้คำสำคัญในโจทย์ แล้วใช้คำเดียวกันในประโยค Main idea',
      'มุมตรงข้าม → "To begin with, it might seem sensible for some to claim that …" · อีกฝั่ง → "However, some might argue that …"',
      'ความเห็นของเรา → "Personally, I would argue in favor of the idea that …"',
      'แล้วขยายไอเดียเดิมด้วย อธิบาย + ตัวอย่าง + สรุปย่อ (กฎถัดไป)'
    ],
    avoidTh: 'ห้ามใช้ moreover / furthermore / additionally / in addition เพิ่มไอเดียใหม่ — ย่อหน้าจะตื้น และติดอยู่ที่ Band 6',
    task2: [
      {
        en: 'To begin with, it might seem sensible for some to claim that old buildings should be demolished to free up land.',
        mark: 'To begin with',
        noteTh: 'Body 1: มุมตรงข้ามกับเรา'
      },
      {
        en: 'However, some might argue that building more subways is a waste of public money.',
        mark: 'However, some might argue that',
        noteTh: 'Body 2 (Discuss both views): อีกมุมหนึ่ง'
      },
      {
        en: 'Personally, I would argue in favor of the idea that governments should invest in public transport.',
        mark: 'Personally, I would argue',
        noteTh: 'Body 3: ความเห็นของเรา'
      }
    ]
  },
  {
    id: 't2-reason',
    icon: '💡',
    titleTh: 'อธิบาย: To explain it simply, this is because …',
    oneLineTh: 'ประโยคที่ 2 อธิบายว่า "ทำไม" ด้วยภาษาง่าย ๆ',
    stepsTh: [
      'ขึ้นต้นด้วย "To explain it simply, this is because …" หรือ "To put it simply, …"',
      'หรือ "This is due to the fact that …" / "One of the main reasons is that …"',
      'เหตุผลต้องตอบว่า "ทำไมถึงคิดแบบนั้น" — ต่อผลลัพธ์ด้วย "; therefore," ได้'
    ],
    task2: [
      {
        en: 'To explain it simply, this is possibly because old buildings are expensive to maintain; therefore, some councils prefer to replace them.',
        mark: 'To explain it simply',
        noteTh: 'ใช้ semicolon + therefore, ต่อผลลัพธ์'
      },
      {
        en: 'To put it simply, this is due to the fact that public transport carries far more people than private cars.',
        mark: 'this is due to the fact that',
        noteTh: 'due to the fact that = เป็นเพราะว่า'
      },
      {
        en: 'My reasoning is that free education gives every child an equal start in life.',
        mark: 'My reasoning is that',
        noteTh: 'ใช้ใน Body ความเห็นของเรา'
      }
    ]
  },
  {
    id: 't2-example',
    icon: '📌',
    titleTh: 'ตัวอย่าง: For example / For instance',
    oneLineTh: 'ตัวอย่างต้องเจาะจง: Proper noun + Year + Number',
    stepsTh: [
      'ขึ้นต้นด้วย For example, / For instance, / To illustrate, หรือแทรก "S, for example, V"',
      'ใส่ชื่อเฉพาะ (ขึ้นต้นตัวใหญ่) + ปี + ตัวเลข ไม่ใช่คำกว้าง ๆ',
      'เลือกปีที่ผ่านมาแล้ว → ใช้ Past Simple',
      'นึกตัวอย่างจริงไม่ออก → "Studies show that …" / "Studies in 2010 showed that …" แล้วใส่ตัวเลข'
    ],
    task2: [
      {
        en: 'Sweden, for example, banned plastic bags in 2010 and reduced waste significantly.',
        mark: ', for example,',
        noteTh: 'S, for example, V = แทรกกลางประโยค (ชื่อเฉพาะ + ปี)'
      },
      {
        en: 'For instance, London introduced a congestion charge in 2003, and traffic in the city centre fell afterwards.',
        mark: 'in 2003',
        noteTh: 'มีเมือง + ปี + ผลลัพธ์'
      },
      {
        en: 'To illustrate, studies in 2010 showed that dogs that spent time outdoors every day were 30% calmer.',
        mark: 'studies in 2010 showed that',
        noteTh: 'ทริค studies + ปี + ตัวเลข'
      }
    ]
  },
  {
    id: 't2-mini-conclusion',
    icon: '➡️',
    titleTh: 'สรุปย่อ: From this perspective / In this sense / Therefore',
    oneLineTh: 'ประโยคสุดท้ายของ Body = สรุปย่อ (paraphrase Main idea)',
    stepsTh: [
      'ตัวเปิด: From this perspective, … · In this sense, … · Therefore, …',
      'ตัวปิด: it is apparent that … · it is evident that … · it is clear that … · it can be concluded that …',
      'พูด Main idea ของย่อหน้าอีกครั้งด้วยคำใหม่',
      'Therefore ใช้ต่อผลลัพธ์กลางประโยคได้ด้วย: "; therefore, …"'
    ],
    task2: [
      {
        before: 'For example, many councils find that old buildings cost more to repair than to replace.',
        en: 'From this perspective, it is understandable why some would believe that old buildings should be demolished.',
        mark: 'From this perspective,',
        noteTh: 'ปิด Body มุมตรงข้าม (To what extent)'
      },
      {
        before: 'For instance, London introduced a congestion charge in 2003.',
        en: 'In this respect, it is evident that charging drivers can reduce traffic in city centres.',
        mark: 'it is evident that',
        noteTh: 'ปิด Body ความเห็นของเรา'
      },
      {
        before: 'Public transport is cheap and frequent.',
        en: 'Therefore, it can be concluded that more commuters will leave their cars at home.',
        mark: 'Therefore, it can be concluded that',
        noteTh: 'Therefore + it can be concluded that = สรุปย่อ'
      }
    ]
  },
  {
    id: 't2-conclusion',
    icon: '🏁',
    titleTh: 'Conclusion: 1 ประโยค',
    oneLineTh: 'สรุปจุดยืนของเราในประโยคเดียว',
    stepsTh: [
      'เริ่มด้วย "In conclusion,"',
      'ยอมรับอีกฝั่ง: "although it is undeniable that …,"',
      'บอกจุดยืน: "I am of the opinion that …"',
      'จบที่ 1 ประโยค'
    ],
    task2: [
      {
        en: 'In conclusion, although it is undeniable that old buildings hold historical value, I am of the opinion that safety and housing needs should come first.',
        mark: 'although it is undeniable that',
        noteTh: 'To what extent / Discuss both views'
      },
      {
        en: 'In conclusion, although it is undeniable that some might be concerned in terms of cost, I am of the opinion that the benefits of public transport, including cleaner air and fewer traffic jams, are far greater than the drawbacks.',
        mark: 'I am of the opinion that',
        noteTh: 'Advantages / Disadvantages: ระบุประโยชน์ที่ชนะ'
      },
      {
        en: 'In conclusion, although it is undeniable that urban growth causes traffic congestion, I am of the opinion that better public transport is the most effective solution.',
        mark: 'I am of the opinion that',
        noteTh: 'Double question: ผูกกับคำตอบของคำถามที่สอง'
      }
    ]
  }
]

export const WRITING_COACH_RULE_BY_ID: Record<string, CoachRule> = Object.fromEntries(
  WRITING_COACH_RULES.map((rule) => [rule.id, rule])
)

// ── What a rule card says on each task's page ────────────────────────────────────────────
// A Task 2 page never shows Task 1 material (charts, "Introduction = 1 sentence", respectively,
// Task 1 example sentences) and a Task 1 page never shows Task 2 material. Rules whose steps
// mix both tasks get their own Task 2 wording here; for the rest, lines tagged "Task 1" /
// "Task 2" are kept only on that task's page. Checked by verify:writing-coach.

export type CoachRuleText = Pick<CoachRule, 'titleTh' | 'oneLineTh' | 'stepsTh'> & { avoidTh?: string }

const TASK2_RULE_TEXT: Record<string, Partial<CoachRuleText> & { avoidTh?: string | undefined }> = {
  intro: {
    titleTh: 'Introduction (Task 2): ปูโจทย์ + บอกจุดยืน',
    oneLineTh: 'อธิบายโจทย์ด้วยคำของเรา แล้วบอกจุดยืน หรือบอกว่า essay จะเขียนอะไร',
    stepsTh: [
      '① อธิบายโจทย์ด้วยคำของเรา: while / whereas / although + synonym + สลับโครงสร้าง',
      '② บอกจุดยืนของเรา หรือบอกว่า essay จะเขียนอะไร',
      'ประโยคเปิดเปลี่ยนตามแบบโจทย์: To what extent / Double question / ข้อดี-ข้อเสีย = It has been widely argued that … · Discuss both views = While it is argued by some that …',
      'ตอบให้ตรงคำสำคัญในโจทย์ทุกคำ'
    ],
    avoidTh: undefined
  },
  paraphrase: {
    stepsTh: [
      'เปลี่ยนคำสำคัญในโจทย์เป็น synonym ที่ความหมายเท่าเดิม',
      'ใช้ while / whereas / although + สลับโครงสร้างประโยค',
      'เช็คว่าความหมายไม่เพี้ยนไปจากโจทย์'
    ]
  },
  'link-contrast': {
    titleTh: 'คำ "แต่": However, … / while / whereas',
    stepsTh: [
      'ดูประโยคหรือย่อหน้าก่อนหน้า แล้วถามว่า "ตรงนี้เป็นอีกฝั่งไหม?"',
      'ถ้าใช่ ขึ้นต้นด้วย However, … เช่น Body 2: However, some might argue that … / However, I would personally argue in favor of the idea that …',
      'ใส่ comma หลัง However',
      'กลางประโยคใช้ ", while / whereas" เทียบสองฝั่งได้'
    ],
    avoidTh: undefined
  },
  'verb-tense': {
    oneLineTh: 'Present Simple เป็นหลัก · ตัวอย่างที่มีปีในอดีต = Past Simple'
  },
  article: {
    stepsTh: [
      'คำนามเอกพจน์มี a / an / the เสมอ (ยกเว้นชื่อเฉพาะ เช่น ชื่อประเทศ)',
      'a / an = พูดครั้งแรก ไม่เจาะจง · an ใช้หน้าเสียงสระ (an important role)',
      'the = พูดถึงซ้ำ / เจาะจง · ใช้ the กับ noun of noun (the happiness of others)',
      'พหูพจน์ทั่วไป หรือนับไม่ได้ทั่วไป → ไม่ใส่ (people, plastic bags, money)'
    ]
  },
  comma: {
    stepsTh: [
      'หลังคำเปิดประโยค: To begin with, … / However, … / For example, …',
      '5 โครงสร้าง: S + V, V-ing · S + V, which + V · S + V, and + S + V · S + V; however, S + V · Although S + V, S + V',
      'ห้ามใส่ comma คั่นระหว่างประธานกับกริยาตรง ๆ'
    ]
  },
  plural: {
    stepsTh: [
      'many / these / several / their → พหูพจน์ (เติม -s)',
      'a / an / each / every / one → เอกพจน์',
      'พูดถึงคน / สิ่งของแบบทั่วไป → พหูพจน์ (people, plastic bags)',
      'นามนับไม่ได้ (information, research, money) ไม่เติม -s'
    ]
  },
  'word-type': {
    stepsTh: [
      'หลัง a / the / adjective → ต้องเป็น noun (significant benefits)',
      'หน้า noun → adjective (cultural identity)',
      'ขยายกริยา → adverb ที่มักลงท้าย -ly (widely argued)',
      'หลัง is / remains → adjective (remains essential)'
    ]
  },
  participle: {
    titleTh: 'V-ing / V3: ต่อท้ายประโยค หรือขยายคำนาม',
    oneLineTh: 'ใช้ V-ing บอกผลที่ตามมา หรือใช้ V-ing / V3 ขยายคำนาม',
    stepsTh: [
      'S + V, V-ing = บอกผลที่ตามมา (…, reducing traffic)',
      'ขยายคำนามด้วย V-ing = กำลังเกิด (growing population)',
      'ขยายคำนามด้วย V3 = ถูกทำ (preserved buildings)'
    ]
  },
  'word-choice': {
    stepsTh: [
      'อ่านทั้งประโยค ไม่ใช่แค่คำรอบช่อง',
      'ตัดตัวเลือกที่ความหมายไม่เข้ากับเรื่องในโจทย์ออกก่อน',
      'เช็คชนิดคำ: ช่องนี้ต้องเป็น noun, verb หรือ adjective?',
      'เช็คคำที่ชอบมาคู่กัน เช่น play a crucial role · take measures · raise awareness'
    ]
  }
}

const TASK_TAG = /^Task ([12])\s*(?:=|:)?\s*/
const BOTH_TASKS = /\s*\(ทั้ง Task 1 และ Task 2\)/g

/**
 * One line for one task's page: parts joined by " · " that are tagged for the other task are
 * dropped ("Task 1 = ดูปีในโจทย์ · Task 2 = Present เป็นหลัก" → "ดูปีในโจทย์" on Task 1; a tag
 * covers the parts after it), the own-task tag is removed, and "(ทั้ง Task 1 และ Task 2)" goes.
 * Null when nothing is left.
 */
const lineForTask = (line: string, task: 1 | 2): string | null => {
  // A tag covers the parts after it until the next tag: "Task 1: A · B · Task 2: C".
  let current: number | null = null
  const parts: string[] = []
  for (const raw of line.replace(BOTH_TASKS, '').split(' · ')) {
    const part = raw.trim()
    const tag = part.match(TASK_TAG)
    if (tag) current = Number(tag[1])
    if (current !== null && current !== task) continue
    const text = part.replace(TASK_TAG, '')
    if (text) parts.push(text)
  }
  return parts.length ? parts.join(' · ') : null
}

/** The title / steps / warning a rule card shows on a Task 1 or a Task 2 page. */
export const coachRuleText = (rule: CoachRule, task: 1 | 2): CoachRuleText => {
  const base: CoachRuleText = {
    titleTh: lineForTask(rule.titleTh, task) ?? rule.titleTh,
    oneLineTh: lineForTask(rule.oneLineTh, task) ?? '',
    stepsTh: rule.stepsTh.map((step) => lineForTask(step, task)).filter((step): step is string => Boolean(step)),
    avoidTh: rule.avoidTh ? lineForTask(rule.avoidTh, task) ?? undefined : undefined
  }
  if (task === 1) return base
  const override = TASK2_RULE_TEXT[rule.id]
  if (!override) return base
  return {
    titleTh: override.titleTh ?? base.titleTh,
    oneLineTh: override.oneLineTh ?? base.oneLineTh,
    stepsTh: override.stepsTh ?? base.stepsTh,
    avoidTh: 'avoidTh' in override ? override.avoidTh : base.avoidTh
  }
}

/** Example sentences for this task's page only. */
export const coachRuleExamples = (rule: CoachRule, task: 1 | 2): CoachExample[] =>
  (task === 1 ? rule.task1 : rule.task2) ?? []

export type CoachRuleSelection = {
  /** Rules that match the blank the learner is on — shown first, with a "this blank" tag. */
  focusIds: string[]
  /** Every rule to list (focus rules first, then the rest of the step's rules). */
  ids: string[]
}

const merge = (focusIds: string[], stepIds: string[]): CoachRuleSelection => {
  const focus = [...new Set(focusIds)]
  return { focusIds: focus, ids: [...new Set([...focus, ...stepIds])] }
}

// ── Task 1 ────────────────────────────────────────────────────────────────────────────
const TASK1_BODY_RULES = [
  'opener',
  'link-contrast',
  'link-same',
  'link-notice',
  'participle',
  'respectively',
  'referencing',
  'degree-adverb',
  'verb-tense'
]

const TASK1_STEP_RULES: Record<WgbStep['role'], string[]> = {
  intro: ['intro', 'paraphrase', 'participle'],
  overview: ['overview', 'trend', 'verb-tense'],
  body1: TASK1_BODY_RULES,
  body2: TASK1_BODY_RULES
}

const TASK1_FOCUS_RULES: Record<Exclude<WgbFocus, 'transition'>, string[]> = {
  paraphrase: ['paraphrase'],
  'word-choice': ['word-choice'],
  referencing: ['referencing'],
  'trend-phrase': ['trend'],
  'verb-tense': ['verb-tense'],
  'ving-clause': ['participle'],
  'v3-clause': ['participle'],
  'degree-adverb': ['degree-adverb'],
  article: ['article'],
  'letter-hint': ['letter-hint']
}

export const getTask1CoachRules = (role: WgbStep['role'], focus: WgbFocus | null): CoachRuleSelection => {
  let focusIds: string[] = []
  if (focus === 'transition') {
    focusIds =
      role === 'overview'
        ? ['overview']
        : role === 'intro'
          ? ['intro']
          : ['opener', 'link-contrast', 'link-same', 'link-notice']
  } else if (focus) {
    focusIds = TASK1_FOCUS_RULES[focus] ?? []
  }
  return merge(focusIds, TASK1_STEP_RULES[role])
}

// ── Task 2 ────────────────────────────────────────────────────────────────────────────
const TASK2_BODY_RULES = [
  't2-body-claim',
  't2-reason',
  't2-example',
  't2-mini-conclusion',
  'link-contrast',
  'participle',
  'comma',
  'punct'
]

const TASK2_STEP_RULES: Record<WritingTask2Role, string[]> = {
  intro: ['intro', 'paraphrase', 'link-contrast', 'verb-tense', 'article', 'comma'],
  body1: TASK2_BODY_RULES,
  body2: TASK2_BODY_RULES,
  body3: TASK2_BODY_RULES,
  conclusion: ['t2-conclusion', 'comma', 'plural', 'article']
}

const TASK2_FOCUS_RULES: Record<Exclude<Wgb2Focus, 'transition'>, string[]> = {
  'verb-tense': ['verb-tense'],
  plural: ['plural'],
  noun: ['word-type'],
  adjective: ['word-type'],
  adverb: ['word-type'],
  article: ['article'],
  comma: ['comma'],
  participle: ['participle'],
  punct: ['punct'],
  'word-choice': ['word-choice'],
  'letter-hint': ['letter-hint']
}

export const getTask2CoachRules = (role: WritingTask2Role, focus: Wgb2Focus | null): CoachRuleSelection => {
  let focusIds: string[] = []
  if (focus === 'transition') {
    focusIds =
      role === 'intro'
        ? ['link-contrast']
        : role === 'conclusion'
          ? ['t2-conclusion']
          : ['t2-body-claim', 't2-reason', 't2-example', 't2-mini-conclusion', 'link-contrast']
  } else if (focus) {
    focusIds = TASK2_FOCUS_RULES[focus] ?? []
  }
  return merge(focusIds, TASK2_STEP_RULES[role])
}
