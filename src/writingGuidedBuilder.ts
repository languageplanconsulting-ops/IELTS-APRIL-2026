// Guided, step-by-step Writing Task 1 essay builder.
//
// Each exercise walks a student through one model essay, ONE paragraph at a time
// (Introduction -> Overview -> Body 1 -> Body 2), like a mobile game. Every paragraph
// mixes two kinds of blanks:
//   - `select` : a dropdown / multiple-choice blank (paraphrasing, word choice, transition,
//                referencing). One option is correct; the distractors are plausible but wrong.
//   - `type`   : a fill-in-the-blank the student types. The `base` (dictionary form of the
//                verb) is shown as a hint, and the student must supply the correctly
//                conjugated form. Accepted answers are matched case-insensitively and trimmed.
//
// The prose is deliberately SIMPLE and follows the teacher's own pattern:
//   "Starting in ... at X%, the number of ... was the highest, followed by A, B, respectively.
//    However, ... increased, whereas that of the other cities declined ..."
//   "Between YEAR and YEAR, ... increased, peaking at X% in YEAR,
//    while the comparison reached its lowest point at Y% in YEAR."
//
// Reused devices: this number / that of · respectively (always after a comma) · however /
// whereas / on the other hand · peaking at · reaching the lowest point · followed by ·
// decreased dramatically. Timeline descriptions always state exact chart years.

import {
  EXTRA_MAP_GUIDED_BUILDERS,
  ISLAND_RESORT_MAP_EXERCISE,
  TOWN_CENTRE_MAP_EXERCISE,
  quizMapArticles
} from './writingTask1MapExercises'
import { EXTRA_TASK1_GUIDED_BUILDERS } from './writingTask1ExtraBuilders'
import { overviewOpener } from './writingTask1Overview'

// A blank's `focus` only drives which coach message is shown; either blank kind may carry any
// focus, so both share this union.
export type WgbFocus =
  | 'paraphrase'
  | 'word-choice'
  | 'transition'
  | 'referencing'
  | 'trend-phrase'
  | 'verb-tense'
  | 'ving-clause'
  | 'v3-clause'
  | 'degree-adverb'
  | 'article'
  | 'letter-hint'

export type WgbSelectBlank = {
  kind: 'select'
  id: string
  options: string[]
  answer: string
  focus: WgbFocus
  // Thai one-liner explaining WHY the correct option fits — shown when the student is wrong.
  explain?: string
}

export type WgbTypeBlank = {
  kind: 'type'
  id: string
  base: string // shown as a hint in the input, e.g. "increase"
  answers: string[] // accepted answers (case-insensitive, trimmed)
  focus: WgbFocus
  // Thai one-liner explaining WHY the correct form fits — shown when the student is wrong.
  explain?: string
  /** Thai gloss for letter-hint TH button / notebook save */
  thaiMeaning?: string
}

export type WgbBlank = WgbSelectBlank | WgbTypeBlank

export type WgbSegment = { kind: 'text'; text: string } | { kind: 'blank'; blank: WgbBlank }

export type WgbStep = {
  id: string
  role: 'intro' | 'overview' | 'body1' | 'body2'
  labelTh: string
  hintTh?: string
  segments: WgbSegment[]
}

export type WgbExercise = {
  id: string
  promptId: string
  steps: WgbStep[]
}

// ── authoring helpers ────────────────────────────────────────────────
const t = (text: string): WgbSegment => ({ kind: 'text', text })
const sel = (
  id: string,
  options: string[],
  answer: string,
  focus: WgbFocus,
  explain?: string
): WgbSegment => ({ kind: 'blank', blank: { kind: 'select', id, options, answer, focus, explain } })
const typ = (
  id: string,
  base: string,
  answers: string[],
  focus: WgbFocus,
  explain?: string
): WgbSegment => ({ kind: 'blank', blank: { kind: 'type', id, base, answers, focus, explain } })

export const ROLE_LABEL_TH: Record<WgbStep['role'], string> = {
  intro: 'Introduction',
  overview: 'Overview',
  body1: 'Body Paragraph 1',
  body2: 'Body Paragraph 2'
}

const HINT_PARAPHRASE = 'เลือกคำ paraphrase ที่เหมาะสมที่สุด (ความหมายเดียวกับโจทย์)'
const HINT_CONJUGATE = 'พิมพ์คำกริยาที่ผันรูปให้ถูกต้อง — คำในวงเล็บคือรูปพื้นฐาน'

// ── coach copy ───────────────────────────────────────────────────────
// P'Doy's one-line message. Every line follows the teacher's Thinkific course study sheets
// ("IELTS ACADEMIC WRITING - INTENSIVE"): Line Graph step-by-step, Bar/Pie/Table samples, Map sheet,
// Article sheet, Vocabulary for describing data. The full "how to use it" steps and the 3 examples
// per rule live in src/writingCoachRules.ts and open from the coach's dropdown.
// Shown by default for the current step when the chart kind is unknown.
export const STEP_COACH_TH: Record<WgbStep['role'], string> = {
  intro:
    'Introduction = 1 ประโยคตามสูตร What + Compare + Where + When: กราฟอะไร compares อะไร ที่ไหน ปีไหน — ใช้คำของเราเอง ไม่ลอกโจทย์ แล้วหยุด',
  overview:
    'Overview = 1 ประโยค เปิดด้วย “Overall, it can be clearly observed that …” แล้วบอกภาพรวมที่ใหญ่ที่สุด — ไม่ใส่ตัวเลข',
  body1:
    'Body 1 ประโยคแรก: กราฟตามปี = “Starting in ปี, at ตัวเลข, …” · Pie / Bar / Table / Map = “Starting with …” · ประโยคถัดไปขึ้นต้นด้วย linking word ในลิสต์',
  body2:
    'Body 2 ประโยคแรก: กราฟตามปี = “From ปี onwards, …” · Pie / Bar / Table / Map = “In terms of …” · ประโยคถัดไปขึ้นต้นด้วย linking word ในลิสต์'
}

export type WgbPromptKind = 'timeline' | 'snapshot' | 'map' | 'process' | 'mixed'

/** Step message for each chart kind — the learner only sees the pattern for the chart in front of them. */
export const STEP_COACH_TH_BY_KIND: Record<WgbPromptKind, Record<WgbStep['role'], string>> = {
  timeline: {
    intro:
      'Introduction = 1 ประโยค (What + Compare + Where + When): The line graph compares the number / percentage of … over a 10-year period from ปี to ปี, measured in หน่วย แล้วหยุด',
    overview:
      'Overview = 1 ประโยค: “Overall, it can be clearly observed that” + เส้นที่ขึ้น experienced an upward trend, while + เส้นที่ลง showed a downward trend over the given period — ไม่ใส่ตัวเลข',
    body1:
      'Body 1 = ปีแรก → ปีกลาง: “Starting in ปี, at ตัวเลข, the figure for … was the highest …, followed by … at …, respectively.” แล้ว However, + การเปลี่ยนแปลง + adverb (dramatically, steadily)',
    body2:
      'Body 2 = ปีกลาง → ปีสุดท้าย: “From ปี onwards, the figure for … continued to grow and reached a peak at …” แล้ว On the other hand, … reached the lowest point at … — ทุกประโยคมีปีและตัวเลขจริง'
  },
  snapshot: {
    intro:
      'Introduction = 1 ประโยค: The pie chart / bar chart / table compares the percentage / number of … in ปี แล้วหยุด — ใช้คำของเราเอง ไม่ลอกโจทย์',
    overview:
      'Overview = 1 ประโยค: “Overall, it can be clearly observed that” + อะไรมากที่สุด (accounted for the largest proportion) while / whereas อะไรน้อยที่สุด — ไม่ใส่ตัวเลข',
    body1:
      'Body 1: “Starting with …, at ตัวเลข, X accounted for the highest proportion of …, followed by … at … and …, respectively.” แล้ว On the other hand, + อันที่น้อยที่สุด',
    body2:
      'Body 2: “In terms of …, at ตัวเลข, …” แล้วประโยคถัดไปขึ้นต้นด้วยคำในลิสต์ (However, Similarly, Interestingly, It is interesting to note that) — ทุกประโยคมีตัวเลขจริง'
  },
  map: {
    intro: 'Introduction = 1 ประโยค: The maps compare + สิ่งที่เปลี่ยน + from ปี to ปี แล้วหยุด',
    overview:
      'Overview = 1 ประโยค: “Overall, it can be clearly observed that various transformations took place, including the addition of …, the … of …, and the … of …” (ถึงปัจจุบัน = have taken place)',
    body1:
      'Body 1: “Starting with the northern / western part of the map, …” ใช้ replaced by · transformed into · remained unchanged — อดีต = past simple · ถึงปัจจุบัน = present perfect',
    body2:
      'Body 2: “In terms of the eastern / southern section of the map, …” แล้วประโยคถัดไปขึ้นต้นด้วยคำในลิสต์ (However, Similarly, Interestingly, Surprisingly)'
  },
  mixed: {
    intro: 'Introduction = 1 ประโยค: The [กราฟแรก] and [กราฟที่สอง] compare … แล้วหยุด — ใช้คำของเราเอง ไม่ลอกโจทย์',
    overview:
      'Overview = 1 ประโยค: “Overall, it can be clearly observed that” + จุดเด่นของกราฟแรก, while + จุดเด่นของกราฟที่สอง — ไม่ใส่ตัวเลข',
    body1:
      'Body 1 = กราฟแรก: “Starting with …, at ตัวเลข, X accounted for the largest proportion …, followed by … at … and …, respectively.”',
    body2:
      'Body 2 = กราฟที่สอง: “In terms of …” ถ้าเป็นกราฟตามปี ใส่ปีจริงทุกประโยค (rose steadily, peaking at …) แล้วประโยคถัดไปขึ้นต้นด้วยคำในลิสต์'
  },
  process: {
    intro: 'Introduction = 1 ประโยค: This chart shows the process of … from start to completion.',
    overview:
      'Overview = 1 ประโยค: “Overall, it can be clearly observed that the process entails … steps, starting from … and culminating in …” — ไม่ใส่รายละเอียด',
    body1:
      'Body 1 = ครึ่งแรกของขั้นตอน: เรียงตามลำดับด้วย First, … Next, … After that, … และใช้ passive (is / are + V3)',
    body2:
      'Body 2 = ครึ่งหลังของขั้นตอน: Subsequently, … Then, … Finally, … และใช้ passive (is / are + V3)'
  }
}

export const getTask1StepCoachTh = (kind: string | undefined, role: WgbStep['role']): string =>
  (kind && kind in STEP_COACH_TH_BY_KIND ? STEP_COACH_TH_BY_KIND[kind as WgbPromptKind][role] : null) ??
  STEP_COACH_TH[role]

// Shown when a specific blank is focused, replacing the step message while focused.
export const BLANK_COACH_TH: Record<WgbBlank['focus'], string> = {
  paraphrase:
    'ช่องนี้คือ paraphrase = เรื่องเดิม คำใหม่: shows → compares / illustrates · number → proportion · changes → transformation — ความหมายต้องเท่าเดิม',
  'word-choice':
    'อ่านทั้งประโยคก่อน แล้วเลือกคำที่ความหมายและไวยากรณ์เข้ากัน — คำคู่ที่เรียน: account for · make up · followed by · replaced by · reach a peak at',
  transition:
    'ประโยคแรกของ Body = Starting in / From … onwards (กราฟตามปี) · Starting with / In terms of · ประโยคถัดไป = However, On the other hand, In contrast, Similarly, Likewise, Interestingly, Surprisingly',
  referencing:
    'ช่องนี้อ้างถึงสิ่งที่เพิ่งพูด: the figure for + สิ่งนั้น · เทียบกับอีกอย่าง = that of (เอกพจน์) / those of (พหูพจน์) · ตัวเลขที่เพิ่งพูด = this figure',
  'trend-phrase':
    'เส้นขึ้น = experienced an upward trend · เส้นลง = showed a downward trend · ขึ้น ๆ ลง ๆ = fluctuated (ไม่ใส่ตัวเลข)',
  'verb-tense':
    'ดูปีในโจทย์: อดีต = past simple (was, rose) · แผนที่ถึงปัจจุบัน = present perfect (has been replaced) · อนาคต = will — เอกพจน์ = was / พหูพจน์ = were',
  'ving-clause':
    'S + V, V-ing: ต่อท้ายประโยคด้วย V-ing (reaching, peaking at) · หรือ before / after + V-ing (before falling to …, after dropping to …)',
  'v3-clause':
    'ช่องนี้ใช้ V3: followed by … at …, respectively (อันดับถัดไป) · replaced by (แผนที่) · passive = was / were + V3',
  'degree-adverb':
    'adverb บอกระดับ: มาก = dramatically, sharply, significantly · สม่ำเสมอ = steadily · ค่อย ๆ = gradually · น้อย = slightly — วางหลัง verb (rose steadily)',
  article:
    'คำนามเอกพจน์ต้องมี a / an / the เสมอ: a / an = พูดครั้งแรก ไม่เจาะจง (an upward trend) · the = เจาะจง / พูดซ้ำ / The … of … · พหูพจน์ทั่วไปไม่ต้องใส่',
  'letter-hint': 'ช่องใบ้ตัวอักษร: เห็นตัวแรก ๆ แล้วเติมให้ครบทั้งคำ ให้ตรงกับบริบท'
}

export const WRITING_GUIDED_BUILDERS: WgbExercise[] = [
{
    id: 'gb-vietnam-us-exports',
    promptId: 'snapshot-vietnam-us-exports',
    steps: [
      {
        id: 'gb8-intro',
        role: 'intro',
        labelTh: ROLE_LABEL_TH.intro,
        hintTh: HINT_PARAPHRASE,
        segments: [
          t('The two pie charts '),
          sel('gb8-i2', ['compare', 'complain', 'compete'], 'compare', 'paraphrase', 'The two pie charts เป็นประธานพหูพจน์ จึงใช้ compare เท่านั้น'),
          t(' the '),
          sel('gb8-i3', ['value', 'weight', 'speed'], 'value', 'paraphrase', 'ตัวเลขเป็นดอลลาร์จึงเป็น value (มูลค่า) ไม่ใช่ weight (น้ำหนัก) หรือ speed (ความเร็ว)'),
          t(' of goods '),
          sel('gb8-i4', ['traded', 'invented', 'forgotten'], 'traded', 'word-choice', 'สินค้าที่ถูก traded (ซื้อขาย) ระหว่างสองประเทศ ส่วน invented (ประดิษฐ์) และ forgotten (ลืม) ไม่เข้ากับบริบทการค้า'),
          t(' '),
          sel('gb8-i12', ['between', 'among', 'along'], 'between', 'word-choice', 'between ใช้กับสองฝ่าย (US กับ Vietnam) ส่วน among (สามฝ่ายขึ้นไป) และ along (ตามแนว) ผิดความหมาย'),
          t(' the US and Vietnam by product '),
          sel('gb8-i6', ['category', 'century', 'ceremony'], 'category', 'paraphrase', 'category = หมวดหมู่สินค้า ส่วน century (ศตวรรษ) และ ceremony (พิธี) ไม่เกี่ยวกับสินค้า'),
          t(' '),
          sel('gb8-i9', ['in', 'on', 'at'], 'in', 'word-choice', 'บอกปีใช้ in เสมอ (in 2023) ส่วน on ใช้กับวันที่ และ at ใช้กับเวลา'),
          t(' 2023.')
        ]
      },
      {
        id: 'gb8-overview',
        role: 'overview',
        labelTh: ROLE_LABEL_TH.overview,
        hintTh: HINT_CONJUGATE,
        segments: [
          ...overviewOpener('gb8'),
          t('coffee '),
          typ('gb8-o3', 'account', ['accounted'], 'verb-tense', 'ประธาน coffee + เล่าข้อมูลปี 2023 ที่ผ่านไปแล้ว จึงใช้ past simple: accounted (account for = คิดเป็น)'),
          t(' for the '),
          sel('gb8-o4', ['largest', 'larger', 'large'], 'largest', 'word-choice', 'largest = มากที่สุด (superlative) เพราะเทียบกับทุกหมวดในวง ส่วน larger ใช้เทียบแค่ 2 สิ่ง'),
          t(' proportion of Vietnam’s exports to the US, '),
          sel('gb8-o5', ['while', 'because', 'unless'], 'while', 'transition', 'while เชื่อมภาพสองวงที่เทียบกัน ส่วน because บอกเหตุผล และ unless แปลว่านอกจาก'),
          t(' aircraft parts '),
          typ('gb8-o6', 'make', ['made'], 'verb-tense', 'ประธาน aircraft parts พหูพจน์ + เล่าอดีต จึงใช้ made (make up = ประกอบเป็น)'),
          t(' up the largest proportion of US exports to Vietnam.')
        ]
      },
      {
        id: 'gb8-body1',
        role: 'body1',
        labelTh: ROLE_LABEL_TH.body1,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel('gb8-b1', ['Starting with', 'Despite', 'Unlike'], 'Starting with', 'transition', 'Body 1 ของ pie chart ต้องเปิดด้วย Starting with เท่านั้น'),
          t(' Vietnam’s exports to the US, '),
          sel('gb8-b5', ['at', 'in', 'of'], 'at', 'word-choice', 'บอกจุดตัวเลขเจาะจงใช้ at $23 million ส่วน in และ of ไม่เข้ากับการระบุมูลค่า'),
          t(' $23 million, coffee '),
          typ('gb8-b2', 'account', ['accounted'], 'verb-tense', 'ประธาน coffee + เล่าข้อมูลปี 2023 ที่ผ่านไปแล้ว จึงใช้ past simple: accounted (account for = คิดเป็น)'),
          t(' for the '),
          sel('gb8-b3', ['highest', 'higher', 'high'], 'highest', 'word-choice', 'the highest value = มูลค่าสูงที่สุด เพราะเทียบกับทุกหมวด ส่วน higher ใช้เทียบแค่ 2 สิ่ง และ high เป็นรูปธรรมดา'),
          t(' '),
          sel('gb8-b12', ['value', 'volume', 'valley'], 'value', 'paraphrase', 'ตัวเลขเป็นดอลลาร์ จึงเป็น value (มูลค่า) ส่วน volume (ปริมาตร) และ valley (หุบเขา) ผิดความหมาย'),
          t(', '),
          typ('gb8-b4', 'follow', ['followed'], 'v3-clause', 'โครงสร้าง followed by (V3) = ตามมาด้วย ใช้บอกลำดับถัดลงมา'),
          t(' '),
          sel('gb8-b13', ['by', 'with', 'for'], 'by', 'word-choice', 'followed by = ตามมาด้วย ใช้ by เสมอ ส่วน with และ for ไม่เข้ากับสำนวนนี้'),
          t(' fruit and vegetables at $16 million. '),
          sel('gb8-b9', ['However', 'Therefore', 'For example'], 'However', 'transition', 'However = อย่างไรก็ตาม ใช้เปลี่ยนไปพูดถึงหมวดที่มูลค่าต่ำกว่ามาก ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(', seafood and rice '),
          typ('gb8-b6', 'be', ['were'], 'verb-tense', 'ประธาน seafood and rice เป็นพหูพจน์ + เล่าอดีต จึงใช้ were'),
          t(' worth '),
          sel('gb8-b17', ['much', 'more', 'many'], 'much', 'degree-adverb', 'much less = น้อยกว่ามาก ใช้ much ขยายคำเปรียบเทียบ less ส่วน more และ many ขยาย less ไม่ได้'),
          t(' '),
          sel('gb8-b7', ['less', 'more', 'fewer'], 'less', 'word-choice', 'มูลค่า $4.4 และ $4.3 million น้อยกว่าสองหมวดแรกมาก จึงใช้ less ส่วน more ผิดทิศทาง และ fewer ใช้กับนามนับได้'),
          t(', at $4.4 and $4.3 million, '),
          sel('gb8-b8', ['respectively', 'roughly', 'partly'], 'respectively', 'word-choice', 'respectively = ตามลำดับ จับคู่ตัวเลขกับสินค้าที่ระบุก่อนหน้า (ต้องมี comma นำหน้าเสมอ) ส่วน roughly/partly ผิดความหมาย'),
          t('. '),
          sel('gb8-b14', ['In contrast', 'Therefore', 'Moreover'], 'In contrast', 'transition', 'In contrast = ในทางตรงข้าม ใช้เทียบกับหมวดที่ต่ำที่สุด ส่วน Therefore และ Moreover ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(', garments and other goods each '),
          typ('gb8-b10', 'make', ['made'], 'verb-tense', 'past simple เล่าอดีต: made up = ประกอบเป็น'),
          t(' up just $2 million, the '),
          sel('gb8-b11', ['lowest', 'longest', 'loudest'], 'lowest', 'word-choice', 'garments/other goods มูลค่าต่ำสุด จึง lowest ส่วน longest (ยาวสุด) และ loudest (ดังสุด) ใช้กับมูลค่าไม่ได้'),
          t(' figures in the chart.')
        ]
      },
      {
        id: 'gb8-body2',
        role: 'body2',
        labelTh: ROLE_LABEL_TH.body2,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel('gb8-c1', ['In terms of', 'In spite of', 'Instead of'], 'In terms of', 'transition', 'In terms of = ในแง่ของ ใช้ตั้งหัวข้อ ส่วน In spite of (ทั้งที่) และ Instead of (แทนที่จะ) เปลี่ยนความหมาย'),
          t(' US exports to Vietnam, aircraft parts '),
          typ('gb8-c2', 'dominate', ['dominated'], 'verb-tense', 'past simple เล่าอดีต + ประธานพหูพจน์ ใช้ dominated (ครองสัดส่วนมากสุด)'),
          t(' '),
          sel('gb8-c5', ['at', 'by', 'to'], 'at', 'word-choice', 'ระบุจุดมูลค่าใช้ at $72 million ส่วน by (ภายใน) และ to (ถึง) ไม่เข้ากับการระบุมูลค่า'),
          t(' $72 million, more than '),
          sel('gb8-c3', ['twice', 'once', 'half'], 'twice', 'word-choice', '$72M มากกว่า $30.5M กว่าสองเท่า จึง twice ส่วน once (หนึ่งครั้ง) และ half (ครึ่ง) ผิดความหมาย'),
          t(' the '),
          sel('gb8-c4', ['figure', 'finger', 'feature'], 'figure', 'referencing', 'the figure for machinery = ตัวเลขของ machinery ใช้อ้างถึงค่าของอีกหมวด ส่วน finger (นิ้ว) และ feature (ลักษณะเด่น) ผิดความหมาย'),
          t(' for machinery, '),
          sel('gb8-c14', ['which', 'who', 'where'], 'which', 'referencing', 'which ใช้แทนสิ่งของ (machinery) ที่เพิ่งกล่าว ส่วน who ใช้กับคน และ where ใช้กับสถานที่'),
          t(' '),
          typ('gb8-c13', 'stand', ['stood'], 'verb-tense', 'stand เป็นกริยาผันไม่ปกติ อดีตคือ stood (stood at = อยู่ที่ระดับ)'),
          t(' at $30.5 million. '),
          sel('gb8-c16', ['However', 'Therefore', 'For example'], 'However', 'transition', 'However = อย่างไรก็ตาม ใช้เปลี่ยนไปพูดถึงหมวดที่มูลค่าต่ำกว่า ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(', fertiliser and cotton '),
          typ('gb8-c6', 'account', ['accounted'], 'verb-tense', 'past simple เล่าอดีต + ประธานพหูพจน์ ใช้ accounted (account for = คิดเป็น)'),
          t(' for '),
          sel('gb8-c15', ['much', 'more', 'many'], 'much', 'degree-adverb', 'much smaller = เล็กกว่ามาก ใช้ much ขยายคำเปรียบเทียบ smaller ส่วน more และ many ขยายคำเปรียบเทียบไม่ได้'),
          t(' smaller values, at $16.5 and $12 million, '),
          sel('gb8-c7', ['respectively', 'exactly', 'nearly'], 'respectively', 'word-choice', 'respectively = ตามลำดับ จับคู่ตัวเลขกับ fertiliser/cotton (มี comma นำหน้าเสมอ) ส่วน exactly/nearly ผิดความหมาย'),
          t('. '),
          sel('gb8-c8', ['In contrast', 'Therefore', 'Moreover'], 'In contrast', 'transition', 'In contrast = ในทางตรงข้าม ใช้เทียบกับหมวดที่ต่ำที่สุด ส่วน Therefore และ Moreover ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(', cars '),
          typ('gb8-c9', 'make', ['made'], 'verb-tense', 'past simple เล่าอดีต + ประธานพหูพจน์ ใช้ made (make up = ประกอบเป็น)'),
          t(' up the '),
          sel('gb8-c10', ['smallest', 'tallest', 'quickest'], 'smallest', 'word-choice', 'cars มูลค่าต่ำสุดฝั่งสหรัฐ จึง smallest ส่วน tallest (สูงสุด) และ quickest (เร็วสุด) ใช้กับมูลค่าไม่ได้'),
          t(' '),
          sel('gb8-c11', ['proportion', 'promotion', 'position'], 'proportion', 'paraphrase', 'proportion = สัดส่วน ส่วน promotion (การเลื่อนตำแหน่ง) และ position (ตำแหน่ง) ผิดความหมาย'),
          t(', at just $6 million. '),
          sel('gb8-c12', ['Surprisingly', 'Therefore', 'For example'], 'Surprisingly', 'transition', 'Surprisingly = ที่น่าแปลกใจคือ ใช้ชี้ข้อมูลที่ไม่คาดคิด (หมวด other สูงกว่า machinery) ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(', other goods '),
          typ('gb8-c17', 'reach', ['reached'], 'verb-tense', 'past simple เล่าอดีต: reach -> reached'),
          t(' $35 million, which was '),
          sel('gb8-c18', ['higher', 'highest', 'high'], 'higher', 'word-choice', 'higher than = สูงกว่า ใช้ขั้นกว่าเมื่อเทียบสองสิ่ง ส่วน highest ใช้เทียบสามสิ่งขึ้นไป และ high ไม่ได้เทียบ'),
          t(' than the figure for machinery.')
        ]
      }
    ]
  },

{
    id: 'gb-uk-thailand-spending',
    promptId: 'snapshot-uk-thailand-spending',
    steps: [
      {
        id: 'gb9-intro',
        role: 'intro',
        labelTh: ROLE_LABEL_TH.intro,
        hintTh: HINT_PARAPHRASE,
        segments: [
          t('The '),
          sel('gb9-i1', ['bar chart', 'bar list', 'bar table'], 'bar chart', 'paraphrase', 'ประเภทกราฟคือ bar chart (แผนภูมิแท่ง) ส่วน bar list/bar table ไม่ใช่ชื่อกราฟ'),
          t(' '),
          sel('gb9-i2', ['compares', 'complains', 'considers'], 'compares', 'paraphrase', 'compare = เปรียบเทียบข้อมูลสองฝ่าย ตรงกับกราฟที่เทียบ UK กับไทย ส่วน complain (บ่น) และ consider (พิจารณา) ไม่เข้ากับการบรรยายกราฟ'),
          t(' the '),
          sel('gb9-i3', ['percentage', 'number', 'length'], 'percentage', 'paraphrase', 'ข้อมูลเป็น % จึงใช้ the percentage of ส่วน number (จำนวน) และ length (ความยาว) ไม่ตรงกับหน่วย %'),
          t(' of '),
          sel('gb9-i4', ['household', 'houseware', 'housemate'], 'household', 'word-choice', 'household spending = ค่าใช้จ่ายในครัวเรือน ตรงกับโจทย์ ส่วน houseware/housemate ผิดความหมาย'),
          t(' spending '),
          sel('gb9-i5', ['on', 'in', 'at'], 'on', 'word-choice', 'spending on + หมวด = ใช้จ่ายในเรื่อง... จึงใช้ on ส่วน in/at ไม่เข้ากับ spending'),
          t(' five '),
          sel('gb9-i6', ['categories', 'reasons', 'seasons'], 'categories', 'paraphrase', 'categories (หมวดหมู่) ตรงกับการแบ่งประเภทค่าใช้จ่าย ส่วน reasons/seasons ไม่เกี่ยวกับหมวดการใช้จ่าย'),
          t(' in the UK and Thailand '),
          sel('gb9-i7', ['in', 'on', 'at'], 'in', 'word-choice', 'บอกปีใช้ in เสมอ (in 2023) ส่วน on ใช้กับวันที่ และ at ใช้กับเวลา'),
          t(' 2023.')
        ]
      },
      {
        id: 'gb9-overview',
        role: 'overview',
        labelTh: ROLE_LABEL_TH.overview,
        hintTh: HINT_CONJUGATE,
        segments: [
          ...overviewOpener('gb9'),
          t('housing in the UK '),
          typ('gb9-o3', 'account', ['accounted'], 'verb-tense', 'ประธาน housing + เล่าข้อมูลปี 2023 จึงใช้ past simple: accounted (account for = คิดเป็น)'),
          t(' for the largest '),
          sel('gb9-o4', ['proportion', 'promotion', 'position'], 'proportion', 'word-choice', 'proportion = สัดส่วน ใช้กับข้อมูลที่เป็น % ส่วน promotion (การเลื่อนตำแหน่ง) และ position (ตำแหน่ง) ผิดความหมาย'),
          t(' of household spending, '),
          sel('gb9-o5', ['while', 'because', 'unless'], 'while', 'transition', 'while เชื่อมค่าที่มากที่สุดกับค่าที่น้อยที่สุด ส่วน because บอกเหตุผล และ unless แปลว่านอกจาก'),
          t(' healthcare in Thailand '),
          typ('gb9-o6', 'account', ['accounted'], 'verb-tense', 'past simple เล่าอดีต: accounted for the smallest = คิดเป็นสัดส่วนน้อยที่สุด'),
          t(' for the '),
          sel('gb9-o7', ['smallest', 'smaller', 'small'], 'smallest', 'word-choice', 'the smallest = น้อยที่สุด (superlative) เพราะเทียบทุกหมวดของทั้งสองประเทศ ส่วน smaller เทียบแค่ 2 สิ่ง และ small เป็นรูปธรรมดา'),
          t('.')
        ]
      },
      {
        id: 'gb9-body1',
        role: 'body1',
        labelTh: ROLE_LABEL_TH.body1,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel('gb9-b1', ['Starting with', 'Despite', 'Unlike'], 'Starting with', 'transition', 'Body 1 เปิดด้วย Starting with + กลุ่มแรก (UK) ส่วน Despite/Unlike ทำให้ประโยคผิดความหมาย'),
          t(' the UK, '),
          sel('gb9-b5', ['at', 'by', 'of'], 'at', 'word-choice', 'บอกค่าตัวเลขจุดเดียวใช้ at 28% ส่วน by (ปริมาณที่เปลี่ยน) และ of ไม่เข้ากับบริบทนี้'),
          t(' 28%, housing '),
          typ('gb9-b2', 'account', ['accounted'], 'verb-tense', 'ประธานเอกพจน์ (housing) + เล่าอดีต จึงใช้ accounted (account for = คิดเป็น)'),
          t(' for the '),
          sel('gb9-b3', ['highest', 'rarest', 'fastest'], 'highest', 'word-choice', 'housing ที่ 28% เป็นสัดส่วนสูงสุด จึงใช้ highest ส่วน rarest/fastest ผิดความหมาย'),
          t(' '),
          sel('gb9-b4', ['proportion', 'promotion', 'position'], 'proportion', 'paraphrase', 'proportion (สัดส่วน) ใช้คู่กับ % ได้ถูกต้อง ส่วน promotion/position ผิดความหมาย'),
          t(' of spending, '),
          typ('gb9-b6', 'follow', ['followed'], 'v3-clause', 'โครงสร้าง followed by (V3) = ตามมาด้วย ใช้เชื่อมอันดับรองลงมา'),
          t(' by food '),
          sel('gb9-b8', ['and', 'but', 'or'], 'and', 'transition', 'เชื่อมสองรายการที่เพิ่มเข้ามาใช้ and ส่วน but (แต่) และ or (หรือ) ผิดความหมาย'),
          t(' leisure '),
          sel('gb9-b7', ['at', 'in', 'on'], 'at', 'word-choice', 'บอกค่า % ใช้ at 18% and 15% ส่วน in/on ไม่ใช่คำบุพบทของค่าตัวเลขแบบนี้'),
          t(' 18% and 15%, '),
          sel('gb9-b16', ['respectively', 'suddenly', 'clearly'], 'respectively', 'word-choice', 'respectively = ตามลำดับ จับคู่ food-18% และ leisure-15% และต้องมีคอมมาข้างหน้าเสมอ'),
          t('. However, '),
          sel('gb9-b9', ['transport', 'transports', 'transporting'], 'transport', 'word-choice', 'transport เป็นนามนับไม่ได้ในความหมายนี้ ไม่เติม s และไม่ใช้รูป V-ing'),
          t(' and healthcare '),
          typ('gb9-b10', 'make', ['made'], 'verb-tense', 'ประธานพหูพจน์ + เล่าอดีต จึงผัน make up -> made up'),
          t(' up '),
          sel('gb9-b11', ['smaller', 'bigger', 'equal'], 'smaller', 'word-choice', 'สองหมวดนี้ (14% และ 12%) เล็กกว่าหมวดบน จึงใช้ smaller ส่วน bigger/equal ขัดกับข้อมูล'),
          t(' '),
          sel('gb9-b12', ['shares', 'sharing', 'shore'], 'shares', 'word-choice', 'shares (ส่วนแบ่งพหูพจน์) เข้ากับสองหมวด ส่วน sharing/shore ผิดรูปและความหมาย'),
          t(', at 14% and 12%, '),
          sel('gb9-b13', ['respectively', 'suddenly', 'clearly'], 'respectively', 'word-choice', 'respectively = ตามลำดับ ใช้จับคู่ 14%-transport และ 12%-healthcare และต้องมีคอมมาข้างหน้าเสมอ'),
          t('. '),
          sel('gb9-b14', ['Interestingly', 'Therefore', 'For example'], 'Interestingly', 'transition', 'Interestingly = ที่น่าสนใจคือ ใช้ชี้ข้อเปรียบเทียบที่น่าสังเกต ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(', the figure for housing '),
          typ('gb9-b15', 'be', ['was'], 'verb-tense', 'ประธาน the figure เอกพจน์ + เล่าอดีต จึงใช้ was'),
          t(' more than double '),
          sel('gb9-b17', ['that', 'those', 'it'], 'that', 'referencing', 'that of healthcare = แทน the figure (เอกพจน์) ที่กล่าวไปแล้ว ส่วน those ใช้กับพหูพจน์ และ it ไม่ตามด้วย of'),
          t(' of healthcare.')
        ]
      },
      {
        id: 'gb9-body2',
        role: 'body2',
        labelTh: ROLE_LABEL_TH.body2,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel('gb9-c1', ['In terms of', 'Although', 'Except'], 'In terms of', 'transition', 'Body 2 เปิดด้วย In terms of + กลุ่มที่สอง (Thailand) ส่วน Although/Except ทำให้ประโยคผิดไวยากรณ์'),
          t(' Thailand, '),
          sel('gb9-c5', ['at', 'to', 'from'], 'at', 'word-choice', 'บอกค่า % จุดเดียวใช้ at 25% ส่วน to/from ใช้กับช่วง ไม่ใช่จุดเดียว'),
          t(' 25%, food '),
          typ('gb9-c3', 'represent', ['represented'], 'verb-tense', 'ประธานเอกพจน์ (food) + เล่าอดีต จึงผัน represent -> represented'),
          t(' the '),
          sel('gb9-c4', ['largest', 'latest', 'loudest'], 'largest', 'word-choice', 'food ที่ 25% เป็นหมวดใหญ่สุดในไทย จึงใช้ largest ส่วน latest/loudest ผิดความหมาย'),
          t(' '),
          sel('gb9-c4b', ['share', 'shore', 'chair'], 'share', 'paraphrase', 'share (ส่วนแบ่ง) เข้ากับสัดส่วน % ส่วน shore (ชายฝั่ง) และ chair (เก้าอี้) ผิดความหมาย'),
          t(', '),
          typ('gb9-c6', 'follow', ['followed'], 'v3-clause', 'followed by (V3) = ตามมาด้วย ใช้เรียงอันดับรองลงมา'),
          t(' by housing '),
          sel('gb9-c7b', ['and', 'but', 'nor'], 'and', 'transition', 'เชื่อมรายการเพิ่มใช้ and ส่วน but (แต่) และ nor (และไม่) ผิดความหมาย'),
          t(' transport '),
          sel('gb9-c7', ['at', 'by', 'for'], 'at', 'word-choice', 'บอกค่า % ใช้ at 22% and 18% ส่วน by/for ไม่เข้ากับบริบทค่าตัวเลขนี้'),
          t(' 22% and 18%, '),
          sel('gb9-c8b', ['respectively', 'suddenly', 'clearly'], 'respectively', 'word-choice', 'respectively = ตามลำดับ จับคู่ housing-22% และ transport-18% และต้องมีคอมมาข้างหน้าเสมอ'),
          t('. '),
          sel('gb9-c8', ['In contrast', 'Therefore', 'For example'], 'In contrast', 'transition', 'In contrast = ในทางตรงข้าม ใช้ชี้หมวดที่ต่ำที่สุดเทียบกับหมวดที่ใหญ่กว่า ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(', healthcare '),
          typ('gb9-c11', 'make', ['made'], 'verb-tense', 'ประธานเอกพจน์ (healthcare) + เล่าอดีต จึงใช้ made'),
          t(' up the '),
          sel('gb9-c12', ['smallest', 'biggest', 'widest'], 'smallest', 'word-choice', 'healthcare ที่ 8% เป็นหมวดเล็กสุด จึงใช้ smallest ส่วน biggest/widest ขัดกับข้อมูล'),
          t(' '),
          sel('gb9-c13', ['proportion', 'promotion', 'position'], 'proportion', 'paraphrase', 'proportion (สัดส่วน) ใช้คู่กับ % ได้ถูกต้อง ส่วน promotion/position ผิดความหมาย'),
          t(', at '),
          sel('gb9-c14', ['just', 'quite', 'more'], 'just', 'word-choice', 'just 8% = เพียง 8% เน้นว่าตัวเลขต่ำ ส่วน quite/more ทำให้ความหมายเพี้ยน'),
          t(' 8%, '),
          sel('gb9-c15', ['lower', 'higher', 'wider'], 'lower', 'word-choice', '8% ต่ำกว่าทุกหมวดของ UK จึงใช้ lower ส่วน higher/wider ขัดกับข้อมูล'),
          t(' than '),
          sel('gb9-c16', ['that', 'those', 'it'], 'that', 'referencing', 'that of = แทนคำนามเอกพจน์ (the proportion) ที่กล่าวไปแล้ว ส่วน those (พหูพจน์) และ it (ไม่ตามด้วย of) ผิดไวยากรณ์'),
          t(' of any '),
          sel('gb9-c17', ['category', 'country', 'century'], 'category', 'referencing', 'อ้างถึงหมวดใน UK แต่ละหมวด จึงใช้ category ส่วน country/century ผิดความหมาย'),
          t(' in the UK. '),
          sel('gb9-c22', ['Similarly', 'Therefore', 'For example'], 'Similarly', 'transition', 'Similarly = ในทำนองเดียวกัน ใช้เพิ่มอีกหมวดที่ไทยต่ำกว่า UK เหมือนกัน ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(', leisure '),
          typ('gb9-c23', 'account', ['accounted'], 'verb-tense', 'ประธานเอกพจน์ (leisure) + เล่าอดีต จึงใช้ accounted (account for = คิดเป็น)'),
          t(' for only 10%, '),
          sel('gb9-c24', ['which', 'who', 'where'], 'which', 'referencing', 'which ใช้แทนตัวเลข 10% ที่เพิ่งกล่าว ส่วน who ใช้กับคน และ where ใช้กับสถานที่'),
          t(' was 5 percentage points below the UK figure. '),
          sel('gb9-c18', ['It is interesting to note that', 'Therefore', 'For example'], 'It is interesting to note that', 'transition', 'It is interesting to note that = เป็นที่น่าสังเกตว่า ตามด้วยประโยคเต็มได้เลย (ไม่มีคอมมา) ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(' '),
          sel('gb9-c19', ['while', 'because', 'unless'], 'while', 'transition', 'while = ในขณะที่ ใช้เทียบตัวเลขสองประเทศในประโยคเดียว (complex sentence) ส่วน because บอกเหตุผล และ unless แปลว่าเว้นแต่'),
          t(' Thai households '),
          typ('gb9-c20', 'spend', ['spent'], 'verb-tense', 'spend เป็นกริยาผันไม่ปกติ อดีตคือ spent'),
          t(' 25% on food, the '),
          sel('gb9-c21', ['figure', 'finger', 'feature'], 'figure', 'referencing', 'the figure for the UK = ตัวเลขของ UK ใช้อ้างถึงค่าของอีกประเทศ ส่วน finger (นิ้ว) และ feature (ลักษณะเด่น) ผิดความหมาย'),
          t(' for the UK was only 18%.')
        ]
      }
    ]
  },

{
    id: 'gb-germany-australia-energy',
    promptId: 'snapshot-germany-australia-energy',
    steps: [
      {
        id: 'gb10-intro',
        role: 'intro',
        labelTh: ROLE_LABEL_TH.intro,
        hintTh: HINT_PARAPHRASE,
        segments: [
          t('The two pie charts '),
          sel('gb10-i2', ['compare', 'complain', 'command'], 'compare', 'paraphrase', 'The two pie charts เป็นประธานพหูพจน์ จึงใช้ compare เท่านั้น'),
          t(' the '),
          sel('gb10-i3', ['percentage', 'distance', 'duration'], 'percentage', 'paraphrase', 'pie chart แสดงเป็น % จึงใช้ the percentage of ส่วน distance (ระยะทาง) และ duration (ช่วงเวลา) ไม่ตรงบริบท'),
          t(' of electricity '),
          sel('gb10-i5', ['generated', 'generating', 'generate'], 'generated', 'v3-clause', 'generated เป็น V3 ขยาย electricity แบบ passive = ไฟฟ้าที่ถูกผลิต ส่วน generating/generate ผิดโครงสร้าง'),
          t(' from each energy '),
          sel('gb10-i4', ['source', 'price', 'bill'], 'source', 'paraphrase', 'energy source = แหล่งพลังงาน ตรงกับโจทย์ ส่วน price (ราคา) และ bill (ค่าไฟ) เป็นข้อมูลคนละชนิดที่กราฟไม่ได้แสดง'),
          t(' '),
          sel('gb10-i7', ['in', 'on', 'at'], 'in', 'word-choice', 'ใช้ in กับชื่อประเทศเสมอ (in Germany) ส่วน on/at ใช้กับสถานที่เล็กหรือจุดเฉพาะ'),
          t(' Germany and Australia '),
          sel('gb10-i8', ['in', 'by', 'to'], 'in', 'word-choice', 'ระบุปีเดียว (จุดเวลาเดียว) ใช้ in 2020 ส่วน by = ภายในปีนั้น และ to = ถึงปีนั้น ซึ่งไม่ใช่ความหมายที่ต้องการ'),
          t(' 2020.')
        ]
      },
      {
        id: 'gb10-overview',
        role: 'overview',
        labelTh: ROLE_LABEL_TH.overview,
        hintTh: HINT_CONJUGATE,
        segments: [
          ...overviewOpener('gb10'),
          sel('gb10-o3', ['renewable energy', 'renewing energy', 'renewal energy'], 'renewable energy', 'word-choice', 'renewable energy = พลังงานหมุนเวียน (renewable เป็น adjective ขยาย energy) ส่วน renewing/renewal ผิดรูป'),
          t(' '),
          typ('gb10-o4', 'make', ['made'], 'verb-tense', 'past simple เล่าอดีต: made up = ประกอบเป็น'),
          t(' up the largest share in Germany, '),
          sel('gb10-o5', ['while', 'because', 'unless'], 'while', 'transition', 'while เชื่อมภาพสองประเทศที่เทียบกัน ส่วน because บอกเหตุผล และ unless แปลว่านอกจาก'),
          t(' coal accounted for the largest share in Australia.')
        ]
      },
      {
        id: 'gb10-body1',
        role: 'body1',
        labelTh: ROLE_LABEL_TH.body1,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel('gb10-b1', ['Starting with Germany', 'Despite Germany', 'Unlike Germany'], 'Starting with Germany', 'transition', 'Body 1 ของ pie chart ต้องเปิดด้วย Starting with + ประเทศแรก'),
          t(', '),
          sel('gb10-b5', ['at', 'in', 'by'], 'at', 'word-choice', 'บอกค่าตัวเลขจุดเดียวใช้ at 44% ส่วน in/by ไม่ใช่คำบุพบทของค่าตัวเลขแบบนี้'),
          t(' 44%, renewable energy '),
          typ('gb10-b2', 'account', ['accounted'], 'verb-tense', 'past simple เล่าอดีต: account -> accounted'),
          t(' '),
          sel('gb10-b3', ['for', 'of', 'with'], 'for', 'word-choice', 'สำนวนคงที่คือ account for = คิดเป็นสัดส่วน จึงต้องใช้ for'),
          t(' the '),
          sel('gb10-b4', ['largest', 'largely', 'large'], 'largest', 'word-choice', 'largest (superlative) = ใหญ่ที่สุด ขยาย share ส่วน largely เป็น adverb และ large เป็นรูปธรรมดา ไม่ได้สื่อว่ามากที่สุด'),
          t(' share, '),
          typ('gb10-b6', 'follow', ['followed'], 'v3-clause', 'V3 (past participle) ในโครงสร้าง followed by = ตามมาด้วย ใช้ขยายลำดับสัดส่วน'),
          t(' by coal and gas '),
          sel('gb10-b7', ['at', 'in', 'by'], 'at', 'word-choice', 'ระบุค่าตัวเลข/เปอร์เซ็นต์ ใช้ at (at 25% and 16%) เสมอ'),
          t(' 25% and 16%, '),
          sel('gb10-b12', ['respectively', 'clearly', 'lately'], 'respectively', 'word-choice', 'respectively = ตามลำดับ จับคู่ coal=25% และ gas=16% (มี comma นำหน้าเสมอ) ส่วน clearly/lately ผิดความหมาย'),
          t('. However, '),
          sel('gb10-b8', ['nuclear', 'a nuclear', 'nuclears'], 'nuclear', 'word-choice', 'nuclear (พลังงานนิวเคลียร์) เป็นนามนับไม่ได้ ไม่ใช้ a หรือเติม s'),
          t(' and other sources '),
          typ('gb10-b9', 'make', ['made'], 'verb-tense', 'past simple เล่าอดีต: make -> made (ประธานพหูพจน์)'),
          t(' up '),
          sel('gb10-b10', ['smaller', 'smallest', 'less'], 'smaller', 'word-choice', 'เปรียบเทียบกับแหล่งที่ใหญ่กว่า ใช้ comparative smaller ส่วน smallest เป็น superlative ใช้ตอนเทียบตั้งแต่สามสิ่งขึ้นไป และ less ใช้กับนามนับไม่ได้ ไม่ใช้กับ shares ที่นับได้ (ต้องใช้ fewer)'),
          t(' shares, at 6% and 9%, '),
          sel('gb10-b11', ['respectively', 'clearly', 'lately'], 'respectively', 'word-choice', 'respectively = ตามลำดับ จับคู่ nuclear=6% และ other=9% (มี comma นำหน้าเสมอ) ส่วน clearly/lately ผิดความหมาย'),
          t('. '),
          sel('gb10-b15', ['Interestingly', 'Interesting', 'Interest'], 'Interestingly', 'transition', 'Interestingly (adverb) = ที่น่าสนใจคือ เปิดประโยคขยายความ ส่วน interesting เป็นคุณศัพท์ และ interest เป็นคำนาม ผิดตำแหน่ง'),
          t(', the share of renewable energy '),
          typ('gb10-b16', 'be', ['was'], 'verb-tense', 'ประธาน the share เอกพจน์ + เล่าอดีต จึงใช้ was'),
          t(' '),
          sel('gb10-b17', ['nearly', 'near', 'nearer'], 'nearly', 'degree-adverb', 'nearly (adverb) = เกือบ ขยายวลี twice ส่วน near เป็นคุณศัพท์/บุพบท และ nearer เป็น comparative ผิดบริบท'),
          t(' twice '),
          sel('gb10-b18', ['that', 'those', 'them'], 'that', 'referencing', 'that of coal = แทน the share of coal (เอกพจน์) จึงใช้ that ส่วน those พหูพจน์ และ them อ้างไม่ชัด'),
          t(' of coal.')
        ]
      },
      {
        id: 'gb10-body2',
        role: 'body2',
        labelTh: ROLE_LABEL_TH.body2,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel('gb10-c1', ['In terms of Australia', 'Although Australia', 'Besides Australia'], 'In terms of Australia', 'transition', 'Body 2 ของ pie chart ต้องเปิดด้วย In terms of + ประเทศที่สอง'),
          t(', coal '),
          typ('gb10-c3', 'dominate', ['dominated'], 'verb-tense', 'past simple เล่าอดีต: dominate -> dominated'),
          t(' the mix '),
          sel('gb10-c4', ['at', 'on', 'to'], 'at', 'word-choice', 'ระบุเปอร์เซ็นต์เฉพาะจุด ใช้ at 52%'),
          t(' 52%, more than twice '),
          sel('gb10-c5', ['that', 'those', 'it'], 'that', 'referencing', 'that of gas = แทน the share of gas (share เอกพจน์) จึงใช้ that ส่วน those ใช้กับพหูพจน์ และ it อ้างไม่ชัด'),
          t(' of gas '),
          sel('gb10-c6', ['at', 'by', 'in'], 'at', 'word-choice', 'ระบุค่าเปอร์เซ็นต์เฉพาะจุด ใช้ at 22%'),
          t(' 22%. Interestingly, renewable energy '),
          typ('gb10-c7', 'account', ['accounted'], 'verb-tense', 'past simple เล่าอดีต: account -> accounted'),
          t(' for 21%, only '),
          sel('gb10-c8', ['slightly', 'sharply', 'widely'], 'slightly', 'degree-adverb', 'ความต่างระหว่าง 21% กับ 22% เล็กมาก จึงใช้ slightly (เล็กน้อย) ส่วน sharply/widely สื่อความต่างมาก ไม่ตรงข้อมูล'),
          t(' below '),
          sel('gb10-c9', ['that', 'those', 'them'], 'that', 'referencing', 'that of gas = แทน the share of gas (เอกพจน์) จึงใช้ that ส่วน those/them ผิดจำนวนหรืออ้างไม่ชัด'),
          t(' of gas. '),
          sel('gb10-c10', ['In contrast', 'Therefore', 'For example'], 'In contrast', 'transition', 'In contrast เปิดประโยคเปรียบเทียบใหม่'),
          t(', other sources '),
          typ('gb10-c11', 'make', ['made'], 'verb-tense', 'past simple เล่าอดีต: make -> made (ประธานพหูพจน์)'),
          t(' up the '),
          sel('gb10-c12', ['smallest', 'smaller', 'small'], 'smallest', 'word-choice', 'smallest (superlative) = เล็กที่สุด เพราะเทียบกับทุกแหล่งในกราฟออสเตรเลีย ส่วน smaller เทียบแค่สองสิ่ง และ small เป็นรูปธรรมดา'),
          t(' proportion, '),
          sel('gb10-c13', ['at', 'of', 'for'], 'at', 'word-choice', 'ระบุค่าเปอร์เซ็นต์เฉพาะจุด ใช้ at 5%'),
          t(' 5%. '),
          sel('gb10-c14', ['It is interesting to note that', 'Therefore', 'For example'], 'It is interesting to note that', 'transition', 'It is interesting to note that = เป็นที่น่าสังเกตว่า ตามด้วยประโยคเต็มได้เลย (ไม่มีคอมมา) ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(' '),
          sel('gb10-c15', ['although', 'because', 'unless'], 'although', 'transition', 'although = แม้ว่า ใช้เชื่อมสองข้อมูลที่ขัดกัน (ใหญ่สุดในเยอรมนี แต่ไม่ถึงครึ่งในออสเตรเลีย) ส่วน because บอกเหตุผล และ unless แปลว่าเว้นแต่'),
          t(' renewable energy '),
          typ('gb10-c16', 'be', ['was'], 'verb-tense', 'ประธาน renewable energy เอกพจน์ + เล่าอดีต จึงใช้ was'),
          t(' the largest source in Germany, its share in Australia was less than '),
          sel('gb10-c17', ['half', 'twice', 'double'], 'half', 'word-choice', '21% น้อยกว่าครึ่งหนึ่งของ 44% จึงใช้ less than half ส่วน twice/double แปลว่าสองเท่า ผิดข้อมูล'),
          t(' of the German figure.')
        ]
      }
    ]
  },

{
    id: 'gb-universities-table',
    promptId: 'snapshot-universities-table',
    steps: [
      {
        id: 'gb11-intro',
        role: 'intro',
        labelTh: ROLE_LABEL_TH.intro,
        hintTh: HINT_PARAPHRASE,
        segments: [
          t('The table '),
          sel('gb11-i1', ['compares', 'complains', 'commands'], 'compares', 'paraphrase', 'compare = เปรียบเทียบข้อมูล ตรงกับตารางที่เทียบมหาวิทยาลัย ส่วน complain (บ่น) และ command (สั่ง) เป็นการกระทำของคน ใช้กับตารางไม่ได้'),
          t(' the performance of five '),
          sel('gb11-i2', ['universities', 'universes', 'utilities'], 'universities', 'paraphrase', 'university = มหาวิทยาลัย ตรงกับโจทย์ ส่วน universe (จักรวาล) และ utility (สาธารณูปโภค) คนละความหมาย'),
          t(' '),
          sel('gb11-i3', ['across', 'above', 'behind'], 'across', 'word-choice', 'across = ครอบคลุมหลายหัวข้อ ใช้บอกว่าเทียบข้ามหลายตัวชี้วัด ส่วน above (เหนือ) และ behind (ข้างหลัง) บอกตำแหน่ง ไม่เข้ากับความหมายนี้'),
          t(' four '),
          sel('gb11-i4', ['indicators', 'accidents', 'instructions'], 'indicators', 'paraphrase', 'indicator = ตัวชี้วัด ตรงกับหัวข้อในตาราง ส่วน accident (อุบัติเหตุ) และ instruction (คำสั่ง) คนละความหมาย'),
          t(' '),
          sel('gb11-i7', ['in', 'on', 'at'], 'in', 'word-choice', 'ใช้ in กับปี (in 2024) เสมอ ส่วน on ใช้กับวันที่ และ at ใช้กับเวลา'),
          t(' 2024.')
        ]
      },
      {
        id: 'gb11-overview',
        role: 'overview',
        labelTh: ROLE_LABEL_TH.overview,
        hintTh: HINT_CONJUGATE,
        segments: [
          ...overviewOpener('gb11'),
          t('Oxford '),
          typ('gb11-o4', 'have', ['had'], 'verb-tense', 'ประธาน Oxford + เล่าข้อมูลปี 2024 ที่ผ่านไปแล้ว จึงใช้ past simple: had'),
          t(' the highest '),
          sel('gb11-o3', ['research', 'rehearsal', 'reservation'], 'research', 'word-choice', 'research output = ผลงานวิจัย ส่วน rehearsal (การซ้อม) และ reservation (การจอง) ผิดความหมาย'),
          t(' output, '),
          sel('gb11-o5', ['while', 'because', 'unless'], 'while', 'transition', 'while เชื่อมค่าที่มากที่สุดกับค่าที่น้อยที่สุด ส่วน because บอกเหตุผล และ unless แปลว่านอกจาก'),
          t(' Chulalongkorn '),
          typ('gb11-o6', 'record', ['recorded'], 'verb-tense', 'past simple เล่าอดีต: record -> recorded'),
          t(' the '),
          sel('gb11-o7', ['lowest', 'lower', 'low'], 'lowest', 'word-choice', 'the lowest = ต่ำที่สุด (superlative) เพราะเทียบกับทุกมหาวิทยาลัย ส่วน lower เทียบแค่ 2 สิ่ง และ low เป็นรูปธรรมดา'),
          t(' figure for every indicator.')
        ]
      },
      {
        id: 'gb11-body1',
        role: 'body1',
        labelTh: ROLE_LABEL_TH.body1,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel('gb11-b1', ['Starting with', 'In spite of', 'Instead of'], 'Starting with', 'transition', 'Body 1 เปิดด้วย Starting with + หัวข้อแรก ส่วน In spite of (ทั้งๆ ที่) และ Instead of (แทนที่จะ) คนละความหมาย'),
          t(' research output, '),
          sel('gb11-b5b', ['at', 'on', 'by'], 'at', 'word-choice', 'ระบุค่าตัวเลขจุดเดียวใช้ at 48,500 ส่วน on และ by ไม่ใช้บอกค่าแบบนี้'),
          t(' 48,500 papers, Oxford '),
          typ('gb11-b2', 'record', ['recorded'], 'verb-tense', 'ประธานเอกพจน์ Oxford + เล่าอดีต จึงผัน record เป็น recorded'),
          t(' the '),
          sel('gb11-b3', ['highest', 'higher', 'high'], 'highest', 'word-choice', 'the highest = สูงที่สุด เทียบกับทุกมหาวิทยาลัย ส่วน higher (กว่า) เทียบแค่สองสิ่ง และ high เป็นรูปธรรมดา'),
          t(' figure, '),
          typ('gb11-b4', 'follow', ['followed'], 'v3-clause', 'ใช้โครงสร้าง followed by (V3) เพื่อไล่อันดับรองลงมา'),
          t(' '),
          sel('gb11-b5', ['by', 'with', 'from'], 'by', 'word-choice', 'followed by = ตามมาด้วย เป็นวลีตายตัวใช้บุพบท by ส่วน with และ from ไม่เข้ากับโครงสร้างนี้'),
          t(' MIT and Seoul National at 42,000 and 22,100, '),
          sel('gb11-b10', ['respectively', 'especially', 'namely'], 'respectively', 'word-choice', 'respectively = ตามลำดับ จับคู่ MIT-42,000 และ Seoul National-22,100 และต้องมีคอมมาข้างหน้าเสมอ'),
          t('. However, the University of Sydney '),
          typ('gb11-b11', 'produce', ['produced'], 'verb-tense', 'ประธานเอกพจน์ + เล่าอดีต จึงผัน produce เป็น produced'),
          t(' 18,200 papers, slightly below the '),
          sel('gb11-b12', ['figure', 'finger', 'feature'], 'figure', 'referencing', 'the figure for Seoul National = ตัวเลขของ Seoul National ใช้อ้างถึงค่าของอีกที่หนึ่ง ส่วน finger (นิ้ว) และ feature (ลักษณะเด่น) ผิดความหมาย'),
          t(' for Seoul National. In contrast, Chulalongkorn '),
          typ('gb11-b6', 'record', ['recorded'], 'verb-tense', 'ประธานเอกพจน์ + เล่าอดีต จึงผัน record เป็น recorded'),
          t(' '),
          sel('gb11-b7', ['by far', 'so far', 'as far'], 'by far', 'word-choice', 'by far the lowest = ต่ำสุดแบบทิ้งห่าง เป็นวลีเน้นความต่างชัดเจน ส่วน so far (จนถึงตอนนี้) และ as far ไม่เข้ากับความหมายนี้'),
          t(' the '),
          sel('gb11-b8', ['lowest', 'largest', 'busiest'], 'lowest', 'word-choice', 'lowest = ต่ำสุด ตรงกับตัวเลข 4,300 ที่น้อยสุด ส่วน largest (ใหญ่สุด) และ busiest (ยุ่งสุด) ไม่เข้ากับปริมาณผลงานวิจัย'),
          t(' output, at only 4,300, well below '),
          sel('gb11-b9', ['that', 'those', 'this'], 'that', 'referencing', 'that of the University of Sydney = ตัวเลขของ Sydney ใช้ that แทนคำนามเอกพจน์ (output) ส่วน those ใช้แทนพหูพจน์ และ this ต้องตามด้วยคำนาม'),
          t(' of the University of Sydney.')
        ]
      },
      {
        id: 'gb11-body2',
        role: 'body2',
        labelTh: ROLE_LABEL_TH.body2,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel('gb11-c1', ['In terms of', 'Despite', 'Unlike'], 'In terms of', 'transition', 'Body 2 เปิดด้วย In terms of + หัวข้อที่เหลือ ส่วน Despite (ทั้งๆ ที่) และ Unlike (ไม่เหมือน) คนละความหมาย'),
          t(' the other three indicators, MIT '),
          typ('gb11-c2', 'achieve', ['achieved'], 'verb-tense', 'ประธานเอกพจน์ MIT + เล่าอดีต จึงผัน achieve เป็น achieved'),
          t(' the '),
          sel('gb11-c3', ['highest', 'higher', 'highly'], 'highest', 'word-choice', 'เทียบกับทุกมหาวิทยาลัยจึงใช้ขั้นสูงสุด highest ส่วน higher (กว่า) เทียบแค่สองสิ่ง และ highly เป็น adverb'),
          t(' satisfaction and employment rates, '),
          sel('gb11-c4', ['at', 'in', 'by'], 'at', 'word-choice', 'ระบุตัวเลขใช้ at 91% and 97% ส่วน in และ by ไม่ใช้บอกค่าตัวเลขแบบนี้'),
          t(' 91% and 97%, '),
          sel('gb11-c4b', ['respectively', 'exactly', 'nearly'], 'respectively', 'word-choice', 'respectively = ตามลำดับ จับคู่ satisfaction-91% และ employment-97% และต้องมีคอมมาข้างหน้าเสมอ'),
          t('. Similarly, Oxford '),
          typ('gb11-c5', 'come', ['came'], 'verb-tense', 'come เป็นกริยาผันไม่ปกติ อดีตคือ came (came second = ได้อันดับสอง)'),
          t(' '),
          sel('gb11-c6', ['second', 'secondly', 'seconds'], 'second', 'word-choice', 'came second = ได้อันดับสอง ใช้ second (เลขลำดับ) ส่วน secondly (คำเชื่อม) และ seconds (วินาที) ผิดรูป'),
          t(' in both, at 87% and 94%, '),
          sel('gb11-c7', ['respectively', 'exactly', 'nearly'], 'respectively', 'word-choice', 'respectively = ตามลำดับ จับคู่ 87% และ 94% กับสองหัวข้อ และต้องมีคอมมาข้างหน้าเสมอ'),
          t('. '),
          sel('gb11-c12', ['Interestingly', 'Therefore', 'For example'], 'Interestingly', 'transition', 'Interestingly = ที่น่าสนใจคือ ใช้ชี้ข้อมูลที่น่าสังเกต (Oxford นำในคอลัมน์นักศึกษาต่างชาติ ไม่ใช่ MIT) ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(', Oxford '),
          typ('gb11-c13', 'have', ['had'], 'verb-tense', 'ประธานเอกพจน์ Oxford + เล่าอดีต จึงใช้ had'),
          t(' the '),
          sel('gb11-c9', ['highest', 'higher', 'high'], 'highest', 'word-choice', 'เทียบกับทุกมหาวิทยาลัยจึงใช้ขั้นสูงสุด highest ส่วน higher เทียบแค่สองสิ่ง และ high เป็นรูปธรรมดา'),
          t(' proportion of international students, at 42%, '),
          typ('gb11-c14', 'follow', ['followed'], 'v3-clause', 'ใช้โครงสร้าง followed by (V3) เพื่อไล่อันดับรองลงมา'),
          t(' by the University of Sydney at 38%. '),
          sel('gb11-c15', ['In contrast', 'Therefore', 'For example'], 'In contrast', 'transition', 'In contrast เปิดประโยคเปรียบเทียบกับมหาวิทยาลัยที่ตัวเลขต่ำสุด ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(', Chulalongkorn '),
          typ('gb11-c16', 'record', ['recorded'], 'verb-tense', 'ประธานเอกพจน์ + เล่าอดีต จึงผัน record เป็น recorded'),
          t(' just 12%, '),
          sel('gb11-c10', ['which', 'who', 'where'], 'which', 'referencing', 'which ใช้แทนตัวเลข 12% ที่เพิ่งกล่าว ส่วน who ใช้กับคน และ where ใช้กับสถานที่'),
          t(' was '),
          sel('gb11-c17', ['less', 'more', 'fewer'], 'less', 'word-choice', '12% น้อยกว่าครึ่งของ 28% (Seoul National) จึงใช้ less than half ส่วน more ผิดทิศทาง และ fewer ใช้กับนามนับได้'),
          t(' than half '),
          sel('gb11-c11', ['that', 'those', 'them'], 'that', 'referencing', 'that of Seoul National = แทน the proportion (เอกพจน์) ที่พูดไปแล้ว ส่วน those ใช้กับพหูพจน์ และ them เป็นกรรม ไม่ใช้เทียบ'),
          t(' of Seoul National.')
        ]
      }
    ]
  },

{
    id: 'gb-riverside-language-school',
    promptId: 'mixed-riverside-language-school',
    steps: [
      {
        id: 'gb12-intro',
        role: 'intro',
        labelTh: ROLE_LABEL_TH.intro,
        hintTh: HINT_PARAPHRASE,
        segments: [
          t('The charts '),
          sel('gb12-i1', ['compare', 'imagine', 'insist'], 'compare', 'paraphrase', 'The charts เป็นประธานพหูพจน์ จึงใช้ compare เท่านั้น'),
          t(' the '),
          sel('gb12-i2', ['nationality', 'personality', 'ability'], 'nationality', 'paraphrase', 'nationality = สัญชาติ ตรงกับข้อมูลในโจทย์ ส่วน personality (บุคลิก) และ ability (ความสามารถ) คนละความหมาย'),
          t(' of students '),
          sel('gb12-i2b', ['studying', 'cooking', 'driving'], 'studying', 'word-choice', 'students studying at a language school = นักเรียนที่เรียนอยู่ ตรงกับบริบท ส่วน cooking (ทำอาหาร) และ driving (ขับรถ) ไม่เกี่ยว'),
          t(' at Riverside Language School in 2023, the '),
          sel('gb12-i3', ['number', 'reason', 'chance'], 'number', 'paraphrase', 'number of students = จำนวนนักเรียน (enrolments) ส่วน reason (เหตุผล) และ chance (โอกาส) ไม่ตรงกับข้อมูล'),
          t(' of enrolments '),
          sel('gb12-i4', ['by', 'of', 'to'], 'by', 'word-choice', 'enrolments by course = แยกตามหลักสูตร ใช้ by แสดงการแบ่งกลุ่ม ส่วน of/to ไม่เข้ากับความหมายนี้'),
          t(' course, and the '),
          sel('gb12-i4b', ['total', 'partial', 'equal'], 'total', 'word-choice', 'total enrolments = ยอดลงทะเบียนรวม ตรงกับข้อมูล ส่วน partial (บางส่วน) และ equal (เท่ากัน) ไม่ตรง'),
          t(' number of enrolments '),
          sel('gb12-i5', ['between', 'among', 'beside'], 'between', 'word-choice', 'between A and B ใช้กับ 2 ปี (2014 กับ 2023) ส่วน among ใช้กับของ 3 สิ่งขึ้นไป และ beside แปลว่าข้างๆ'),
          t(' 2014 '),
          sel('gb12-i6', ['and', 'or', 'but'], 'and', 'word-choice', 'between … and … เป็นคู่กันเสมอ ต้องใช้ and ไม่ใช่ or หรือ but'),
          t(' 2023.')
        ]
      },
      {
        id: 'gb12-overview',
        role: 'overview',
        labelTh: ROLE_LABEL_TH.overview,
        hintTh: HINT_CONJUGATE,
        segments: [
          ...overviewOpener('gb12'),
          t('Chinese students '),
          typ('gb12-o1', 'make', ['made'], 'verb-tense', 'ใช้ past simple (made) เพราะเล่าข้อมูลปี 2023 ที่เกิดขึ้นแล้ว'),
          t(' up the '),
          sel('gb12-o2', ['largest', 'larger', 'large'], 'largest', 'word-choice', 'largest = ใหญ่ที่สุด (superlative) เพราะเทียบกับทุกสัญชาติ ส่วน larger ใช้เทียบแค่ 2 สิ่ง และ large เป็นรูปธรรมดา'),
          t(' group of learners and General English '),
          typ('gb12-o4', 'be', ['was'], 'verb-tense', 'ประธานเอกพจน์ (General English) + เล่าอดีต จึงใช้ was'),
          t(' the '),
          sel('gb12-o5', ['most', 'more', 'much'], 'most', 'word-choice', 'the most popular = ยอดนิยมที่สุด (superlative) เพราะเทียบกับทุกหลักสูตร ส่วน more/much ไม่ใช่รูป superlative'),
          t(' popular '),
          sel('gb12-o5b', ['course', 'building', 'season'], 'course', 'word-choice', 'course = หลักสูตร ตรงกับข้อมูล ส่วน building (อาคาร) และ season (ฤดูกาล) ไม่ตรง'),
          t(', '),
          sel('gb12-o6', ['whereas', 'because', 'unless'], 'whereas', 'transition', 'whereas = ในขณะที่ เชื่อมภาพรวมของกราฟแท่ง (ยอดรวมที่ขึ้นลง) เข้ากับสองกราฟแรกในประโยคเดียว ส่วน because (เพราะ) และ unless (เว้นแต่) ผิดความหมาย'),
          t(' the '),
          sel('gb12-o6b', ['total', 'single', 'average'], 'total', 'word-choice', 'total number = ยอดรวม ตรงกับข้อมูล ส่วน single (เดี่ยว) และ average (เฉลี่ย) ไม่ตรง'),
          t(' number of students '),
          sel(
            'gb12-o7',
            ['fluctuated', 'increased steadily', 'decreased steadily', 'remained unchanged'],
            'fluctuated',
            'trend-phrase',
            'ยอดนักเรียนตกลงแล้วฟื้นขึ้นใหม่ตลอดหลายปี = fluctuate (ขึ้นๆ ลงๆ) ไม่ใช่เพิ่ม/ลดต่อเนื่อง หรือคงที่'
          ),
          t(' throughout the years.')
        ]
      },
      {
        id: 'gb12-body1',
        role: 'body1',
        labelTh: ROLE_LABEL_TH.body1,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel('gb12-b1', ['Starting with', 'Despite', 'Unlike'], 'Starting with', 'transition', 'Body 1 เปิดด้วย Starting with + กราฟแรก ส่วน Despite/Unlike ทำให้ประโยคผิดความหมาย'),
          t(' nationality, '),
          sel('gb12-b5', ['at', 'in', 'on'], 'at', 'word-choice', 'ระบุค่าตัวเลขเจาะจง (32%) ใช้ at ส่วน in/on ไม่ใช้กับเปอร์เซ็นต์แบบนี้'),
          t(' 32%, Chinese students '),
          typ('gb12-b2', 'account', ['accounted'], 'verb-tense', 'ใช้ past simple (accounted) เพราะเล่าข้อมูลปี 2023 ที่ผ่านไปแล้ว'),
          t(' '),
          sel('gb12-b2b', ['for', 'of', 'to'], 'for', 'word-choice', 'account for = คิดเป็น (สัดส่วน) เป็นวลีตายตัวใช้ for ส่วน of/to ไม่เข้ากับ account'),
          t(' the '),
          sel('gb12-b3', ['largest', 'larger', 'largely'], 'largest', 'word-choice', 'largest share = สัดส่วนใหญ่ที่สุด (superlative) ใช้กับ the ส่วน larger เป็น comparative ใช้เทียบกันแค่สองสิ่ง และ largely เป็น adverb'),
          t(' share, '),
          typ('gb12-b4', 'follow', ['followed'], 'v3-clause', 'followed by = ตามมาด้วย ใช้ V3 (past participle) ในโครงสร้าง passive'),
          t(' by Japanese '),
          sel('gb12-b6', ['and', 'or', 'nor'], 'and', 'word-choice', 'เชื่อมสองรายการที่ตามมา (Japanese กับ Brazilian) ใช้ and ส่วน or/nor สื่อทางเลือกหรือปฏิเสธ'),
          t(' Brazilian students at 21% and 15%, '),
          sel('gb12-b7', ['respectively', 'especially', 'namely'], 'respectively', 'word-choice', 'respectively = ตามลำดับ จับคู่ Japanese-21% และ Brazilian-15% และต้องมีคอมมาข้างหน้าเสมอ ส่วน especially/namely คนละหน้าที่'),
          t('. '),
          sel('gb12-b8', ['In contrast', 'Therefore', 'For example'], 'In contrast', 'transition', 'In contrast = ในทางตรงข้าม ใช้เทียบกลุ่มที่เล็กกว่า ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(', Saudi and Korean students '),
          typ('gb12-b9', 'make', ['made'], 'verb-tense', 'ประธานพหูพจน์ + เล่าอดีต จึงใช้ made (make up = ประกอบเป็น)'),
          t(' up only 12% and 9%, '),
          sel('gb12-b7c', ['respectively', 'especially', 'namely'], 'respectively', 'word-choice', 'respectively = ตามลำดับ จับคู่ Saudi-12% และ Korean-9% และต้องมีคอมมาข้างหน้าเสมอ'),
          t('. '),
          sel('gb12-b10', ['It is interesting to note that', 'Therefore', 'For example'], 'It is interesting to note that', 'transition', 'It is interesting to note that = เป็นที่น่าสังเกตว่า ตามด้วยประโยคเต็มได้เลย (ไม่มีคอมมา) ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(' '),
          sel('gb12-b11', ['while', 'because', 'unless'], 'while', 'transition', 'while = ในขณะที่ ใช้เปรียบเทียบสองสิ่งที่ต่างกัน (จำนวนนักเรียน vs อัตราสอบผ่าน) ส่วน because (เพราะ) และ unless (เว้นแต่) ผิดความหมาย'),
          t(' General English '),
          typ('gb12-b9b', 'attract', ['attracted'], 'verb-tense', 'ใช้ past simple (attracted) เพราะเล่าข้อมูลที่เกิดขึ้นแล้ว'),
          t(' the most students, '),
          sel('gb12-b12', ['at', 'by', 'for'], 'at', 'word-choice', 'ระบุจำนวนเจาะจง (420) ใช้ at ส่วน by (โดย) และ for (สำหรับ) ไม่เข้ากับบริบทนี้'),
          t(' 420, the summer intensive '),
          typ('gb12-b12b', 'record', ['recorded'], 'verb-tense', 'ใช้ past simple (recorded) เพราะเล่าข้อมูลที่ผ่านไปแล้ว'),
          t(' the '),
          sel('gb12-b13', ['highest', 'higher', 'high'], 'highest', 'word-choice', 'highest pass rate = อัตราสอบผ่านสูงสุด (superlative) เพราะเทียบกับทุกหลักสูตร ส่วน higher เทียบแค่ 2 สิ่ง และ high เป็นรูปธรรมดา'),
          t(' pass '),
          sel('gb12-b14', ['rate', 'road', 'rain'], 'rate', 'word-choice', 'pass rate = อัตราสอบผ่าน ตรงกับข้อมูล ส่วน road (ถนน) และ rain (ฝน) ไม่เกี่ยว'),
          t(', '),
          sel('gb12-b15', ['at', 'in', 'of'], 'at', 'word-choice', 'ระบุค่าตัวเลขเจาะจง (90%) ใช้ at ส่วน in/of ไม่เข้ากับเปอร์เซ็นต์แบบนี้'),
          t(' 90%.')
        ]
      },
      {
        id: 'gb12-body2',
        role: 'body2',
        labelTh: ROLE_LABEL_TH.body2,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel('gb12-c1', ['In terms of', 'Despite', 'Unlike'], 'In terms of', 'transition', 'Body 2 เปิดด้วย In terms of + กราฟที่เหลือ ส่วน Despite/Unlike ทำให้ประโยคผิดความหมาย'),
          t(' total enrolments, the number '),
          typ('gb12-c3', 'rise', ['rose'], 'verb-tense', 'ใช้ past simple (rose) เพราะเล่าเทรนด์ในอดีต'),
          t(' '),
          sel('gb12-c4', ['steadily', 'steady', 'steadier'], 'steadily', 'word-choice', 'ต้องใช้ adverb (steadily) มาขยายกริยา rose ส่วน steady เป็น adjective และ steadier เป็นรูปเปรียบเทียบ'),
          t(' '),
          sel('gb12-c5', ['from', 'since', 'during'], 'from', 'word-choice', 'from 640 … to 950 คู่กัน บอกจุดเริ่ม ใช้ from ส่วน since (ตั้งแต่) และ during (ระหว่าง) ไม่เข้ากับคู่ from…to'),
          t(' 640 in 2014 '),
          sel('gb12-c6', ['to', 'at', 'by'], 'to', 'word-choice', 'from … to … เป็นคู่กัน บอกปลายทาง ใช้ to ส่วน at/by ไม่ใช้คู่นี้'),
          t(' 950 in 2019. '),
          sel('gb12-c7', ['However', 'For example', 'Likewise'], 'However', 'transition', 'However ใช้เชื่อมความขัดแย้ง (จากที่เพิ่มขึ้นต่อเนื่อง กลับตกลงอย่างรวดเร็ว) ส่วน For example (ยกตัวอย่าง) และ Likewise (เช่นเดียวกัน) ไม่ใช่การเชื่อมแบบขัดแย้ง'),
          t(', it '),
          typ('gb12-c8', 'drop', ['dropped'], 'verb-tense', 'ใช้ past simple (dropped) เพราะเล่าเหตุการณ์ในอดีต'),
          t(' '),
          sel('gb12-c9', ['dramatically', 'dramatic', 'drama'], 'dramatically', 'word-choice', 'ต้องใช้ adverb (dramatically) มาขยายกริยา dropped ส่วน dramatic เป็น adjective และ drama เป็นคำนาม'),
          t(' to 310 in 2020, '),
          sel('gb12-c11b', ['its', 'their', 'it'], 'its', 'referencing', 'the number (เอกพจน์) ใช้ possessive its ส่วน their ใช้กับพหูพจน์ และ it เป็นประธานไม่ใช่คำแสดงความเป็นเจ้าของ'),
          t(' '),
          sel('gb12-c12', ['lowest', 'lower', 'low'], 'lowest', 'word-choice', 'lowest point = จุดต่ำสุด (superlative) เพราะเทียบทั้งช่วงเวลา ส่วน lower เทียบแค่ 2 จุด และ low เป็นรูปธรรมดา'),
          t(' point of the period. '),
          sel('gb12-c12b', ['Surprisingly', 'Therefore', 'For example'], 'Surprisingly', 'transition', 'Surprisingly = ที่น่าแปลกใจคือ ใช้ชี้การฟื้นตัวที่แรงเกินคาด ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(', the figure then '),
          typ('gb12-c13', 'recover', ['recovered'], 'verb-tense', 'ใช้ past simple (recovered) เพราะเล่าอดีตต่อเนื่อง'),
          t(' '),
          sel('gb12-c14', ['strongly', 'strong', 'strength'], 'strongly', 'word-choice', 'ต้องใช้ adverb (strongly) มาขยายกริยา recovered ส่วน strong เป็น adjective และ strength เป็นคำนาม'),
          t(', '),
          typ('gb12-c15', 'peak', ['peaking'], 'ving-clause', 'ใช้ V-ing clause (peaking) บอกผลลัพธ์ของการฟื้นตัว'),
          t(' at 1,100 in 2023, '),
          sel('gb12-c16', ['which', 'who', 'where'], 'which', 'referencing', 'which ใช้แทนตัวเลข 1,100 ที่เพิ่งกล่าว ส่วน who ใช้กับคน และ where ใช้กับสถานที่'),
          t(' was 150 '),
          sel('gb12-c17', ['more', 'most', 'many'], 'more', 'word-choice', 'more than = มากกว่า ใช้ขั้นกว่าเมื่อเทียบสองปี (2023 กับ 2019) ส่วน most ใช้เทียบสามสิ่งขึ้นไป และ many ไม่ได้เทียบ'),
          t(' than '),
          sel('gb12-c18', ['the figure', 'the finger', 'the feature'], 'the figure', 'referencing', 'the figure for 2019 = ตัวเลขของปี 2019 ใช้อ้างถึงค่าของอีกปีหนึ่ง ส่วน finger (นิ้ว) และ feature (ลักษณะเด่น) ผิดความหมาย'),
          t(' for 2019.')
        ]
      }
    ]
  },

// Map: built from the shared map spec in writingTask1MapExercises.ts
  TOWN_CENTRE_MAP_EXERCISE,

{
    id: 'gb-instant-coffee',
    promptId: 'process-instant-coffee',
    steps: [
      {
        id: 'gb14-intro',
        role: 'intro',
        labelTh: ROLE_LABEL_TH.intro,
        hintTh: HINT_PARAPHRASE,
        segments: [
          t('This '),
          sel('gb14-i1', ['chart', 'table', 'map'], 'chart', 'paraphrase', 'แผนภาพกระบวนการใช้ chart ตามแบบเรียน process'),
          t(' '),
          sel('gb14-i2', ['shows', 'compares', 'illustrates'], 'shows', 'paraphrase', 'Process ใช้ shows เท่านั้น ตามแบบเรียน This chart shows the process of …'),
          t(' the process of '),
          sel('gb14-i3', ['producing instant coffee', 'comparing coffee prices', 'recycling plastic bottles'], 'producing instant coffee', 'paraphrase', 'ใส่ชื่อกระบวนการตามโจทย์: producing instant coffee'),
          t(' from start to '),
          sel('gb14-i4', ['completion', 'comparison', 'conclusion'], 'completion', 'word-choice', 'from start to completion = จากต้นจนจบ ตามแบบเรียน process'),
          t('.')
        ]
      },
      {
        id: 'gb14-overview',
        role: 'overview',
        labelTh: ROLE_LABEL_TH.overview,
        hintTh: HINT_CONJUGATE,
        segments: [
          ...overviewOpener('gb14'),
          t('the process '),
          sel('gb14-o2', ['entails', 'compares', 'fluctuates'], 'entails', 'word-choice', 'entails = มี/ประกอบด้วยขั้นตอน ตามแบบเรียน process overview'),
          t(' '),
          sel('gb14-o3', ['eight', 'three', 'twelve'], 'eight', 'word-choice', 'กระบวนการนี้มี 8 ขั้นตอน'),
          t(' '),
          sel('gb14-o4', ['steps', 'reasons', 'opinions'], 'steps', 'word-choice', 'steps = ขั้นตอน ตามแบบเรียน process overview'),
          t(', starting from '),
          sel('gb14-o5', ['harvesting', 'packaging', 'moulding'], 'harvesting', 'word-choice', 'ขั้นแรกคือ harvesting'),
          t(' and culminating in '),
          sel('gb14-o6', ['packaging', 'harvesting', 'sorting'], 'packaging', 'word-choice', 'ขั้นสุดท้ายคือ packaging'),
          t('.')
        ]
      },
      {
        id: 'gb14-body1',
        role: 'body1',
        labelTh: ROLE_LABEL_TH.body1,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel('gb14-b1', ['First', 'Finally', 'Instead'], 'First', 'transition', 'ขั้นแรกของกระบวนการต้องเปิดด้วย First ส่วน Finally (สุดท้าย) และ Instead (แทนที่) ผิดลำดับ'),
          t(', ripe coffee cherries '),
          typ('gb14-b2', 'pick', ['are picked'], 'v3-clause', 'cherries ถูกเก็บ (ถูกกระทำ) พหูพจน์ + present จึงใช้ passive present: are + picked'),
          t(' by hand or '),
          sel('gb14-b3', ['machine', 'machines', 'mission'], 'machine', 'word-choice', 'by hand or machine เป็นวลีคู่ขนาน ใช้เอกพจน์ machine ส่วน mission (ภารกิจ) คนละความหมาย'),
          t('. '),
          sel('gb14-b4', ['Once', 'Unless', 'Whether'], 'Once', 'transition', 'Once = เมื่อ...แล้ว บอกลำดับเวลาในกระบวนการ ส่วน Unless (เว้นแต่) และ Whether (ไม่ว่า) ไม่เข้ากับความหมาย'),
          t(' they '),
          typ('gb14-b5', 'collect', ['are collected'], 'v3-clause', 'they (cherries) ถูกรวบรวม (ถูกกระทำ) จึงใช้ passive present: are + collected'),
          t(', they '),
          typ('gb14-b6', 'transport', ['are transported'], 'v3-clause', 'cherries ถูกขนส่ง (ถูกกระทำ) พหูพจน์ + present จึงใช้ passive present: are + transported'),
          t(' to a factory, where they '),
          typ('gb14-b7', 'sort', ['are sorted'], 'v3-clause', 'cherries ถูกคัดแยก (ถูกกระทำ) พหูพจน์ + present จึงใช้ passive present: are + sorted'),
          t(' by quality. '),
          sel('gb14-b8', ['Next', 'Lastly', 'Otherwise'], 'Next', 'transition', 'Next = ต่อไป บอกขั้นถัดมา ส่วน Lastly (สุดท้าย) ผิดลำดับ และ Otherwise (มิฉะนั้น) คนละความหมาย'),
          t(', the cherries '),
          typ('gb14-b9', 'pulp', ['are pulped'], 'v3-clause', 'cherries ถูกบีบเอาเนื้อออก (ถูกกระทำ) จึงใช้ passive present: are + pulped'),
          t(' '),
          sel('gb14-b10', ['in order to', 'in spite of', 'instead of'], 'in order to', 'word-choice', 'in order to + V = เพื่อ...บอกจุดประสงค์ ส่วน in spite of/instead of ตามด้วยคำนามและความหมายต่างกัน'),
          t(' remove the outer '),
          sel('gb14-b11', ['skin', 'stage', 'shape'], 'skin', 'word-choice', 'ขั้นนี้เอา "เปลือกนอก" (skin) ออก ไม่ใช่ stage หรือ shape'),
          t('. '),
          sel('gb14-b12', ['After that', 'By the way', 'For instance'], 'After that', 'transition', 'After that = หลังจากนั้น บอกลำดับต่อไป ส่วน By the way (อีกอย่าง) และ For instance (ตัวอย่างเช่น) ไม่เข้ากับลำดับ'),
          t(', the beans '),
          typ('gb14-b13', 'wash', ['are washed'], 'v3-clause', 'beans ถูกล้าง (ถูกกระทำ) พหูพจน์ + present จึงใช้ passive present: are + washed'),
          t(' and then '),
          typ('gb14-b14', 'dry', ['are dried'], 'v3-clause', 'beans ถูกตากให้แห้ง (ถูกกระทำ) จึงใช้ passive present: are + dried'),
          t(' in the sun '),
          sel('gb14-b15', ['for', 'since', 'until'], 'for', 'word-choice', 'บอกระยะเวลา (several days) ใช้ for ส่วน since ใช้กับจุดเริ่มต้น และ until ใช้กับจุดสิ้นสุด'),
          t(' several days, '),
          typ('gb14-b16', 'reduce', ['reducing'], 'ving-clause', 'ใช้ V-ing clause บอกผลที่ตามมา จึงใช้ reducing'),
          t(' their moisture '),
          sel('gb14-b17', ['significantly', 'rarely', 'barely'], 'significantly', 'degree-adverb', 'significantly = อย่างมาก เข้ากับการลดความชื้น ส่วน rarely (แทบไม่) และ barely (แทบไม่) ให้ความหมายตรงข้าม'),
          t(' before the later roasting stage.')
        ]
      },
      {
        id: 'gb14-body2',
        role: 'body2',
        labelTh: ROLE_LABEL_TH.body2,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel('gb14-c1', ['Subsequently', 'At first', 'In contrast'], 'Subsequently', 'transition', 'Subsequently = ต่อจากนั้น บอกลำดับถัดไป ส่วน At first (ตอนแรก) และ In contrast (ในทางตรงข้าม) ผิดความหมาย'),
          t(', the dried beans '),
          typ('gb14-c2', 'roast', ['are roasted'], 'v3-clause', 'beans ถูกคั่ว (ถูกกระทำ) พหูพจน์ + present จึงใช้ passive present: are + roasted'),
          t(' at a high '),
          sel('gb14-c3', ['temperature', 'temper', 'tempo'], 'temperature', 'word-choice', 'high temperature = อุณหภูมิสูง ตรงกับการคั่ว ส่วน temper (อารมณ์) และ tempo (จังหวะ) คนละความหมาย'),
          t(' until they '),
          typ('gb14-c3b', 'brown', ['are browned'], 'v3-clause', 'beans ถูกทำให้เป็นสีน้ำตาล (ถูกกระทำ) จึงใช้ passive present: are + browned'),
          t(', and '),
          typ('gb14-c4', 'grind', ['are then ground', 'are ground'], 'v3-clause', 'beans ถูกบด (ถูกกระทำ) จึงใช้ passive present: are + ground (V3 ของ grind)'),
          t(' into a fine '),
          sel('gb14-c5', ['powder', 'powers', 'flower'], 'powder', 'word-choice', 'บดเป็น "ผง" (powder) ส่วน powers (พลัง) และ flower (ดอกไม้) สะกด/ความหมายผิด'),
          t('. '),
          sel('gb14-c6', ['Then', 'Rarely', 'Nearly'], 'Then', 'transition', 'Then = จากนั้น บอกลำดับ ส่วน Rarely (แทบไม่) และ Nearly (เกือบ) ไม่ใช่คำบอกลำดับ'),
          t(', this powder '),
          typ('gb14-c7', 'dissolve', ['is dissolved'], 'v3-clause', 'powder ถูกทำให้ละลาย (ถูกกระทำ) เอกพจน์ + present จึงใช้ passive present: is + dissolved'),
          t(' in hot water, '),
          typ('gb14-c8', 'form', ['forming'], 'ving-clause', 'ใช้ V-ing clause บอกผลที่ตามมา จึงใช้ forming'),
          t(' a concentrated '),
          sel('gb14-c9', ['liquid', 'liquor', 'litre'], 'liquid', 'word-choice', 'liquid = ของเหลว เข้ากับบริบท ส่วน liquor (เหล้า) และ litre (ลิตร) คนละความหมาย'),
          t('. This liquid '),
          typ('gb14-c10', 'spray-dry', ['is spray-dried'], 'v3-clause', 'liquid ถูกพ่นให้แห้ง (ถูกกระทำ) เอกพจน์ + present จึงใช้ passive present: is + spray-dried'),
          t(' and '),
          typ('gb14-c11', 'freeze-dry', ['is freeze-dried'], 'v3-clause', 'liquid ถูกทำให้แห้งด้วยการแช่แข็ง (ถูกกระทำ) จึงใช้ passive present: is + freeze-dried'),
          t(' '),
          sel('gb14-c12', ['so that', 'so as', 'such as'], 'so that', 'word-choice', 'so that + ประโยค = เพื่อให้...ส่วน so as ต้องตามด้วย to + V และ such as ใช้ยกตัวอย่าง'),
          t(' it '),
          typ('gb14-c13', 'turn', ['turns'], 'verb-tense', 'ประธานเอกพจน์ (it) ใน present simple จึงเติม -s เป็น turns'),
          t(' into solid '),
          sel('gb14-c14', ['granules', 'gardens', 'guardians'], 'granules', 'word-choice', 'granules = เม็ด/เกล็ดกาแฟ ตรงกับผลผลิต ส่วน gardens/guardians สะกดใกล้แต่คนละความหมาย'),
          t('. '),
          sel('gb14-c15', ['Finally', 'First', 'Meanwhile'], 'Finally', 'transition', 'Finally = สุดท้าย บอกขั้นตอนปิดท้าย ส่วน First (แรกสุด) และ Meanwhile (ในเวลาเดียวกัน) ผิดลำดับ'),
          t(', the granules '),
          typ('gb14-c16', 'package', ['are packaged'], 'v3-clause', 'granules ถูกบรรจุ (ถูกกระทำ) พหูพจน์ + present จึงใช้ passive present: are + packaged'),
          t(' into jars, '),
          typ('gb14-c17', 'seal', ['sealed', 'are sealed'], 'v3-clause', 'ใช้ V3 (sealed) ในรูปถูกกระทำ = ถูกปิดผนึกก่อนส่งขาย'),
          t(' and '),
          typ('gb14-c18', 'label', ['labelled', 'labeled', 'are labelled', 'are labeled'], 'v3-clause', 'ใช้ V3 (labelled) ในรูปถูกกระทำ = ถูกติดฉลาก'),
          t(' before they '),
          typ('gb14-c19', 'distribute', ['are distributed'], 'v3-clause', 'granules ถูกจัดส่ง (ถูกกระทำ) จึงใช้ passive present: are + distributed'),
          t(' to shops, ready for '),
          sel('gb14-c20', ['sale', 'sail', 'sell'], 'sale', 'word-choice', 'ready for + คำนาม จึงใช้ sale (การขาย) ส่วน sail (แล่นเรือ) และ sell (V) ผิดรูป/ความหมาย'),
          t('.')
        ]
      }
    ]
  },

{
    id: 'gb-household-waste',
    promptId: 'snapshot-household-waste',
    steps: [
      {
        id: 'gb15-intro',
        role: 'intro',
        labelTh: ROLE_LABEL_TH.intro,
        hintTh: HINT_PARAPHRASE,
        segments: [
          t('The '),
          sel('gb15-i1', ['pie charts', 'pie chart', 'pie graphs'], 'pie charts', 'paraphrase', 'มีสองวงกลม (2008 และ 2018) จึงต้องใช้พหูพจน์ pie charts ส่วน pie chart (เอกพจน์) และ pie graphs (สะกดผิดชื่อกราฟ) ไม่ถูก'),
          t(' '),
          sel('gb15-i2', ['compare', 'insist', 'imagine'], 'compare', 'paraphrase', 'The pie charts เป็นประธานพหูพจน์ จึงใช้ compare เท่านั้น'),
          t(' the '),
          sel('gb15-i3', ['percentage', 'amount', 'total'], 'percentage', 'paraphrase', 'pie chart แสดงเป็น % จึงใช้ the percentage of ส่วน amount ใช้กับปริมาณ และ total (ยอดรวม) ไม่ตรงความหมาย'),
          t(' of household waste '),
          typ('gb15-i5', 'recycle', ['recycled'], 'v3-clause', 'waste ถูกกระทำ (ถูกนำไปรีไซเคิล) จึงใช้ V3 recycled ขยาย household waste'),
          t(' in a European city '),
          sel('gb15-i8', ['in', 'on', 'at'], 'in', 'word-choice', 'บอกปีใช้ in 2008 ส่วน on/at ใช้กับวันหรือเวลานาฬิกา ไม่ใช่ปี'),
          t(' 2008 '),
          sel('gb15-i9', ['and', 'or', 'nor'], 'and', 'word-choice', 'เชื่อมสองปีที่เทียบกัน (2008 และ 2018) ใช้ and ส่วน or/nor ให้ความหมายเลือก/ปฏิเสธ'),
          t(' 2018.')
        ]
      },
      {
        id: 'gb15-overview',
        role: 'overview',
        labelTh: ROLE_LABEL_TH.overview,
        hintTh: HINT_CONJUGATE,
        segments: [
          ...overviewOpener('gb15'),
          sel('gb15-o3', ['non-recycled', 'non-recycling', 'not-recycle'], 'non-recycled', 'word-choice', 'non-recycled waste = ขยะที่ไม่ถูกรีไซเคิล ใช้ V3 ขยายคำนาม ส่วนรูปอื่นผิดไวยากรณ์'),
          t(' waste '),
          typ('gb15-o4', 'account', ['accounted'], 'verb-tense', 'ประธาน waste เป็นนามนับไม่ได้ + เล่าอดีต จึงใช้ past simple: accounted (account for = คิดเป็น)'),
          t(' for the largest proportion in 2008, '),
          sel('gb15-o5', ['whereas', 'because', 'unless'], 'whereas', 'transition', 'whereas = ในขณะที่ เชื่อมภาพสองปีที่ตรงข้ามกัน ส่วน because บอกเหตุผล และ unless แปลว่านอกจาก'),
          t(' recycled waste '),
          typ('gb15-o6', 'make', ['made'], 'verb-tense', 'past simple เล่าอดีต: made up = ประกอบเป็น'),
          t(' up the '),
          sel('gb15-o7', ['majority', 'minority', 'maturity'], 'majority', 'word-choice', 'the majority = ส่วนใหญ่ (เกินครึ่ง) ตรงกับ 58% ส่วน minority (ส่วนน้อย) ผิดข้อมูล และ maturity (วุฒิภาวะ) ผิดความหมาย'),
          t(' in 2018.')
        ]
      },
      {
        id: 'gb15-body1',
        role: 'body1',
        labelTh: ROLE_LABEL_TH.body1,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel('gb15-b1', ['Starting with 2008', 'By 2018', 'Since 2008'], 'Starting with 2008', 'transition', 'Body 1 ของ pie chart ต้องเปิดด้วย Starting with + ปีแรก'),
          t(', '),
          sel('gb15-b5', ['at', 'in', 'on'], 'at', 'word-choice', 'บอกค่าตัวเลขจุดเดียวใช้ at 72% ส่วน in/on ไม่ใช่คำบุพบทของค่าตัวเลขแบบนี้'),
          t(' 72%, non-recycled waste '),
          typ('gb15-b2', 'account', ['accounted'], 'verb-tense', 'past simple เพราะเล่าข้อมูลปี 2008 ที่ผ่านไปแล้ว + ประธานเอกพจน์ จึงใช้ accounted'),
          t(' for the '),
          sel('gb15-b3', ['vast', 'vague', 'various'], 'vast', 'word-choice', 'the vast majority = ส่วนใหญ่อย่างมาก ตรงกับ 72% ส่วน vague (คลุมเครือ) และ various (หลากหลาย) ผิดความหมาย'),
          t(' majority of household waste. However, recycled waste '),
          typ('gb15-b4', 'make', ['made'], 'verb-tense', 'past simple เล่าอดีต: made up = ประกอบเป็น'),
          t(' up just 28%, '),
          sel('gb15-b8', ['which', 'who', 'where'], 'which', 'referencing', 'which ใช้แทนตัวเลข 28% ที่เพิ่งกล่าว ส่วน who ใช้กับคน และ where ใช้กับสถานที่'),
          t(' was '),
          sel('gb15-b9', ['less', 'more', 'fewer'], 'less', 'word-choice', '28% น้อยกว่าครึ่งหนึ่งของ 72% จึงใช้ less than half ส่วน more ผิดทิศทาง และ fewer ใช้กับนามนับได้'),
          t(' than half the '),
          sel('gb15-b10', ['figure', 'finger', 'feature'], 'figure', 'referencing', 'the figure for non-recycled waste = ตัวเลขของขยะที่ไม่รีไซเคิล ส่วน finger (นิ้ว) และ feature (ลักษณะเด่น) ผิดความหมาย'),
          t(' for non-recycled waste. '),
          sel('gb15-b11', ['Interestingly', 'Therefore', 'For example'], 'Interestingly', 'transition', 'Interestingly = ที่น่าสนใจคือ ใช้ชี้ช่องว่างระหว่างสองตัวเลข ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(', the gap between the two categories '),
          typ('gb15-b12', 'stand', ['stood'], 'verb-tense', 'stand เป็นกริยาผันไม่ปกติ อดีตคือ stood (stood at = อยู่ที่ระดับ)'),
          t(' at 44 percentage points.')
        ]
      },
      {
        id: 'gb15-body2',
        role: 'body2',
        labelTh: ROLE_LABEL_TH.body2,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel('gb15-c1', ['In terms of 2018', 'In 2008', 'Until 2008'], 'In terms of 2018', 'transition', 'Body 2 ของ pie chart ต้องเปิดด้วย In terms of + ปีที่สอง'),
          t(', recycled waste '),
          typ('gb15-c3', 'make', ['made'], 'verb-tense', 'past simple เล่าอดีต + ประธานเอกพจน์ ใช้ made (make up = ประกอบเป็น)'),
          t(' up 58% of the total, '),
          typ('gb15-c4', 'overtake', ['overtaking'], 'ving-clause', 'ใช้ V-ing clause (overtaking) ขยายผลของประโยคหลัก บอกว่าขยะรีไซเคิล "แซง" ขยะไม่รีไซเคิลไปแล้ว'),
          t(' non-recycled waste, '),
          sel('gb15-c5', ['which', 'who', 'where'], 'which', 'referencing', 'which ใช้แทนสิ่งของ (non-recycled waste) ส่วน who ใช้กับคน และ where ใช้กับสถานที่'),
          t(' '),
          typ('gb15-c6', 'fall', ['fell'], 'verb-tense', 'fall เป็นกริยาผันไม่ปกติ อดีตคือ fell + ประธานเอกพจน์ (which อ้างถึง waste) เล่าอดีต'),
          t(' to 42%. '),
          sel('gb15-c7', ['Surprisingly', 'Therefore', 'For example'], 'Surprisingly', 'transition', 'Surprisingly = ที่น่าแปลกใจคือ ใช้ชี้การเปลี่ยนแปลงที่มากเกินคาด ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(', the proportion of recycled waste more than '),
          typ('gb15-c8', 'double', ['doubled'], 'verb-tense', 'past simple เล่าอดีต: double -> doubled (เพิ่มเป็นสองเท่า)'),
          t(' over the ten years, '),
          typ('gb15-c9', 'rise', ['rising'], 'ving-clause', 'ใช้ V-ing clause (rising) ขยายผลของประโยคหลัก บอกตัวเลขจาก 28% ไป 58%'),
          t(' from 28% to 58%. '),
          sel('gb15-c10', ['In contrast', 'Therefore', 'For example'], 'In contrast', 'transition', 'In contrast = ในทางตรงข้าม ขยะที่ไม่รีไซเคิลลดลง ขณะที่ขยะรีไซเคิลเพิ่มขึ้น ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(', the figure for non-recycled waste '),
          typ('gb15-c11', 'drop', ['dropped'], 'verb-tense', 'past simple เล่าอดีต: drop -> dropped (สะกดซ้ำ p)'),
          t(' by 30 percentage points. '),
          sel('gb15-c12', ['It is interesting to note that', 'Therefore', 'For example'], 'It is interesting to note that', 'transition', 'It is interesting to note that = เป็นที่น่าสังเกตว่า ตามด้วยประโยคเต็มได้เลย (ไม่มีคอมมา) ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(' '),
          sel('gb15-c13', ['although', 'because', 'unless'], 'although', 'transition', 'although = แม้ว่า เชื่อมสองข้อมูลที่ขัดกัน (เคยมากที่สุดในปี 2008 แต่ไม่ถึงครึ่งในปี 2018) ส่วน because บอกเหตุผล และ unless แปลว่าเว้นแต่'),
          t(' non-recycled waste was the larger category in 2008, it '),
          typ('gb15-c14', 'account', ['accounted'], 'verb-tense', 'past simple เล่าอดีต: accounted for = คิดเป็น'),
          t(' for less than half of the total in 2018.')
        ]
      }
    ]
  },

{
    id: 'gb-museum-visitors',
    promptId: 'snapshot-museum-visitors',
    steps: [
      {
        id: 'gb16-intro',
        role: 'intro',
        labelTh: ROLE_LABEL_TH.intro,
        hintTh: HINT_PARAPHRASE,
        segments: [
          t('The bar chart '),
          sel('gb16-i1', ['compares', 'believes', 'guesses'], 'compares', 'paraphrase', 'The bar chart เป็นประธานเอกพจน์ จึงใช้ compares เท่านั้น'),
          t(' the average '),
          sel('gb16-i2', ['number', 'percentage', 'share'], 'number', 'paraphrase', 'หน่วยเป็นจำนวนคน (thousand visitors) จึงใช้ number ส่วน percentage/share ใช้กับสัดส่วน % ซึ่งไม่ตรงกับข้อมูล'),
          t(' of visitors '),
          sel('gb16-i3', ['per', 'a', 'each'], 'per', 'word-choice', 'per month = ต่อเดือน เป็นสำนวนบอกความถี่ ส่วน a/each month ไม่เข้ากับโครงสร้างนี้'),
          t(' month '),
          sel('gb16-i4', ['to', 'for', 'of'], 'to', 'word-choice', 'visitors to a place = ผู้มาเยือนสถานที่นั้น ใช้ to เสมอ ส่วน for/of ไม่เข้ากับ visitors ในบริบทนี้'),
          t(' three museums in London '),
          sel('gb16-i7', ['in', 'on', 'at'], 'in', 'word-choice', 'บอกปีใช้ in เสมอ (in 2023) ส่วน on ใช้กับวันที่ และ at ใช้กับเวลา'),
          t(' 2023.')
        ]
      },
      {
        id: 'gb16-overview',
        role: 'overview',
        labelTh: ROLE_LABEL_TH.overview,
        hintTh: HINT_CONJUGATE,
        segments: [
          ...overviewOpener('gb16'),
          t('the British Museum '),
          typ('gb16-o3', 'have', ['had'], 'verb-tense', 'past simple เล่าอดีต + ประธานเอกพจน์ จึงใช้ had'),
          t(' the '),
          sel('gb16-o4', ['most', 'more', 'much'], 'most', 'word-choice', 'the most visitors = ผู้เข้าชมมากที่สุด (superlative) เพราะเทียบสามพิพิธภัณฑ์ ส่วน more เทียบแค่ 2 สิ่ง และ much ใช้กับนามนับไม่ได้'),
          t(' visitors, '),
          sel('gb16-o5', ['while', 'because', 'unless'], 'while', 'transition', 'while เชื่อมค่าที่มากที่สุดกับค่าที่น้อยที่สุด ส่วน because บอกเหตุผล และ unless แปลว่านอกจาก'),
          t(' the Science Museum '),
          typ('gb16-o6', 'have', ['had'], 'verb-tense', 'past simple เล่าอดีต + ประธานเอกพจน์ จึงใช้ had'),
          t(' the '),
          sel('gb16-o7', ['fewest', 'least', 'lowest'], 'fewest', 'word-choice', 'visitors เป็นนามนับได้ จึงใช้ the fewest (น้อยที่สุด) ส่วน least ใช้กับนามนับไม่ได้ และ lowest ใช้กับตัวเลข/ระดับ ไม่ใช่จำนวนคน'),
          t('.')
        ]
      },
      {
        id: 'gb16-body1',
        role: 'body1',
        labelTh: ROLE_LABEL_TH.body1,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel('gb16-b11', ['Starting with', 'Despite', 'Unlike'], 'Starting with', 'transition', 'Body 1 เปิดด้วย Starting with + หัวข้อ ส่วน Despite/Unlike ทำให้ประโยคผิดความหมาย'),
          t(' the monthly averages, '),
          sel('gb16-b2', ['at', 'in', 'on'], 'at', 'word-choice', 'บอกค่าตัวเลขจุดเดียวใช้ at 180,000 ส่วน in/on ไม่ใช่คำบุพบทของค่าตัวเลขแบบนี้'),
          t(' 180,000, the British Museum '),
          typ('gb16-b1', 'attract', ['attracted'], 'verb-tense', 'ประธานเอกพจน์ + เล่าอดีต จึงใช้ attracted'),
          t(' the '),
          sel('gb16-b4', ['largest', 'larger', 'large'], 'largest', 'word-choice', 'the largest number = จำนวนมากที่สุด (superlative) เพราะเทียบสามพิพิธภัณฑ์ ส่วน larger เทียบแค่ 2 สิ่ง และ large เป็นรูปธรรมดา'),
          t(' number of visitors, '),
          typ('gb16-b3', 'follow', ['followed'], 'v3-clause', 'โครงสร้าง followed by (V3) = ตามมาด้วย ใช้เรียงอันดับรองลงมา'),
          t(' by the Natural History Museum and the Science Museum at 145,000 and 95,000, '),
          sel('gb16-b5', ['respectively', 'especially', 'namely'], 'respectively', 'word-choice', 'respectively = ตามลำดับ จับคู่ Natural History-145,000 และ Science-95,000 และต้องมีคอมมาข้างหน้าเสมอ'),
          t('. Interestingly, '),
          sel('gb16-b6', ['the figure', 'the figures', 'the figuring'], 'the figure', 'referencing', 'the figure for = ตัวเลขของ (เอกพจน์) ใช้อ้างถึงค่าของพิพิธภัณฑ์หนึ่งแห่ง ส่วน figures/figuring ผิดรูป'),
          t(' for the British Museum '),
          typ('gb16-b8', 'be', ['was'], 'verb-tense', 'เล่าอดีต ประธานเอกพจน์ (the figure) จึงใช้ was'),
          t(' almost '),
          sel('gb16-b9', ['twice', 'once', 'half'], 'twice', 'word-choice', '180,000 มากกว่า 95,000 เกือบสองเท่า จึงใช้ twice ส่วน once (หนึ่งครั้ง) และ half (ครึ่ง) ผิดความหมาย'),
          t(' '),
          sel('gb16-b10', ['that', 'those', 'it'], 'that', 'referencing', 'that = แทนคำนามเอกพจน์ (the figure) จึง that of the Science Museum ส่วน those ใช้กับพหูพจน์ และ it ไม่ตามด้วย of แบบนี้'),
          t(' of the Science Museum.')
        ]
      },
      {
        id: 'gb16-body2',
        role: 'body2',
        labelTh: ROLE_LABEL_TH.body2,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel('gb16-c11', ['In terms of', 'Despite', 'Unlike'], 'In terms of', 'transition', 'Body 2 เปิดด้วย In terms of + หัวข้อที่สอง ส่วน Despite/Unlike ทำให้ประโยคผิดความหมาย'),
          t(' the differences between the museums, the British Museum '),
          typ('gb16-c1', 'receive', ['received'], 'verb-tense', 'ประธานเอกพจน์ + เล่าอดีต จึงใช้ received'),
          t(' 35,000 more visitors '),
          sel('gb16-c2', ['per', 'a', 'each'], 'per', 'word-choice', 'per month = ต่อเดือน เป็นสำนวนบอกความถี่ ส่วน a/each month ไม่เข้ากับโครงสร้างนี้'),
          t(' month than the Natural History Museum. '),
          sel('gb16-c5', ['However', 'Therefore', 'For example'], 'However', 'transition', 'However = อย่างไรก็ตาม ช่องว่างคู่ถัดไปกลับกว้างกว่า ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(', the gap between the Natural History Museum and the Science Museum '),
          typ('gb16-c6', 'be', ['was'], 'verb-tense', 'ประธาน the gap เอกพจน์ + เล่าอดีต จึงใช้ was'),
          t(' '),
          sel('gb16-c7', ['larger', 'largest', 'large'], 'larger', 'word-choice', 'larger = กว้างกว่า (เทียบสองช่องว่าง: 50,000 กับ 35,000) ใช้ขั้นกว่า ส่วน largest ใช้เทียบสามสิ่งขึ้นไป และ large ไม่ได้เทียบ'),
          t(', at 50,000 visitors '),
          sel('gb16-c9', ['per', 'a', 'each'], 'per', 'word-choice', 'per month = ต่อเดือน เป็นสำนวนบอกความถี่ ส่วน a/each month ไม่เข้ากับโครงสร้างนี้'),
          t(' month. '),
          sel('gb16-c12', ['It is interesting to note that', 'Therefore', 'For example'], 'It is interesting to note that', 'transition', 'It is interesting to note that = เป็นที่น่าสังเกตว่า ตามด้วยประโยคเต็มได้เลย (ไม่มีคอมมา) ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(' '),
          sel('gb16-c3', ['although', 'because', 'unless'], 'although', 'transition', 'although = แม้ว่า เชื่อมสองข้อมูลที่ขัดกัน (น้อยที่สุด แต่ยังเกินครึ่งของอันดับหนึ่ง) ส่วน because บอกเหตุผล และ unless แปลว่าเว้นแต่'),
          t(' the Science Museum '),
          typ('gb16-c8', 'attract', ['attracted'], 'verb-tense', 'ประธานเอกพจน์ + เล่าอดีต จึงใช้ attracted'),
          t(' the fewest visitors, its figure was still more than half '),
          sel('gb16-c10', ['that', 'those', 'it'], 'that', 'referencing', 'that = แทนคำนามเอกพจน์ (the figure) ที่พูดถึงไปแล้ว จึง that of the British Museum ส่วน those ใช้กับพหูพจน์ และ it ไม่ตามด้วย of แบบนี้'),
          t(' of the British Museum. '),
          sel('gb16-c13', ['Surprisingly', 'Therefore', 'For example'], 'Surprisingly', 'transition', 'Surprisingly = ที่น่าแปลกใจคือ ใช้ชี้ตัวเลขรวมที่สูงมาก ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(', the three museums together '),
          typ('gb16-c14', 'attract', ['attracted'], 'verb-tense', 'ประธานพหูพจน์ + เล่าอดีต จึงใช้ attracted'),
          t(' a combined average of 420,000 visitors per month.')
        ]
      }
    ]
  },

{
    id: 'gb-city-farmers-market',
    promptId: 'mixed-city-farmers-market',
    steps: [
      {
        id: 'gb17-intro',
        role: 'intro',
        labelTh: ROLE_LABEL_TH.intro,
        hintTh: HINT_PARAPHRASE,
        segments: [
          t('The pie chart and line graph '),
          sel('gb17-i1', ['compare', 'claim', 'wonder'], 'compare', 'paraphrase', 'The pie chart and line graph เป็นประธานรวมแบบพหูพจน์ จึงใช้ compare เท่านั้น'),
          t(' the '),
          sel('gb17-i2', ['method', 'meaning', 'measure'], 'method', 'paraphrase', 'method of transport = วิธีการเดินทาง ตรงกับโจทย์ ส่วน meaning (ความหมาย) และ measure (มาตรการ) คนละความหมาย'),
          t(' of transport '),
          typ('gb17-i3', 'use', ['used'], 'v3-clause', 'transport ที่ "ถูกใช้" โดยผู้มาเยือน จึงใช้ V3 (used) แบบ passive ลดรูปขยาย transport'),
          t(' by visitors to a city farmers market and the '),
          sel('gb17-i4', ['number', 'percentage', 'rate'], 'number', 'paraphrase', 'จำนวนผู้มาเยือนนับเป็นคน จึงใช้ number ส่วน percentage/rate ต้องเป็น % ซึ่งไม่ตรงกับกราฟเส้น'),
          t(' of visitors '),
          sel('gb17-i5', ['to', 'for', 'of'], 'to', 'word-choice', 'visitors to a place = ผู้มาเยือนสถานที่นั้น ใช้ to เสมอ ส่วน for/of ไม่เข้ากับ visitors ในบริบทนี้'),
          t(' the market '),
          sel('gb17-i6', ['between', 'along', 'toward'], 'between', 'word-choice', 'between 2015 and 2023 = ระหว่างสองปีนี้ ส่วน along/toward ใช้กับสถานที่หรือทิศทาง ไม่ใช่ช่วงเวลา'),
          t(' 2015 '),
          sel('gb17-i7', ['and', 'but', 'nor'], 'and', 'word-choice', 'โครงสร้าง between X and Y ต้องใช้ and เสมอ ส่วน but/nor ใช้กับ between ไม่ได้'),
          t(' 2023.')
        ]
      },
      {
        id: 'gb17-overview',
        role: 'overview',
        labelTh: ROLE_LABEL_TH.overview,
        hintTh: HINT_CONJUGATE,
        segments: [
          ...overviewOpener('gb17'),
          t('the private car '),
          typ('gb17-o1', 'be', ['was'], 'verb-tense', 'ประธานเอกพจน์ (the private car) + เล่าอดีต จึงใช้ was'),
          t(' the '),
          sel('gb17-o2', ['most', 'more', 'much'], 'most', 'word-choice', 'เทียบวิธีเดินทางห้าแบบ ใช้ขั้นสุด most ไม่ใช่ more (ขั้นกว่า)'),
          t(' popular way for visitors to reach the market, '),
          sel('gb17-o3', ['while', 'because', 'so that'], 'while', 'transition', 'while ใช้เชื่อมสองประเด็นคู่กัน (วิธีเดินทาง / จำนวนผู้มาเยือน) ส่วน because/so that บอกเหตุผล/จุดประสงค์'),
          t(' the number of visitors '),
          sel(
            'gb17-o4',
            ['fluctuated over the given period', 'showed a steady upward trend', 'showed a steady downward trend', 'remained unchanged over the given period'],
            'fluctuated over the given period',
            'trend-phrase',
            'จำนวนผู้มาเยือนขึ้นๆลงๆตลอดช่วง (ขึ้น แล้วตกลงแรง แล้วฟื้นตัว) = fluctuate ไม่ใช่ขาขึ้น/ขาลงล้วน หรือคงที่'
          ),
          t('.')
        ]
      },
      {
        id: 'gb17-body1',
        role: 'body1',
        labelTh: ROLE_LABEL_TH.body1,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel('gb17-b11', ['Starting with', 'Despite', 'Unlike'], 'Starting with', 'transition', 'Body 1 เปิดด้วย Starting with + กราฟแรก ส่วน Despite/Unlike ทำให้ประโยคผิดความหมาย'),
          t(' transport, '),
          sel('gb17-b12', ['at', 'in', 'on'], 'at', 'word-choice', 'ระบุค่าตัวเลขเจาะจง (42%) ใช้ at ส่วน in/on ไม่ใช้กับเปอร์เซ็นต์แบบนี้'),
          t(' 42%, the car '),
          typ('gb17-b2', 'account', ['accounted'], 'verb-tense', 'past simple เล่าอดีต + ประธานเอกพจน์ (the car) ใช้ accounted (account for = คิดเป็น)'),
          t(' for the '),
          sel('gb17-b13', ['largest', 'larger', 'large'], 'largest', 'word-choice', 'the largest proportion = สัดส่วนมากที่สุด (superlative) เพราะเทียบห้าวิธี ส่วน larger เทียบแค่ 2 สิ่ง และ large เป็นรูปธรรมดา'),
          t(' proportion of visitors, '),
          typ('gb17-b4', 'follow', ['followed'], 'v3-clause', 'followed by = ตามมาด้วย ใช้ V3 (past participle) เรียงอันดับรองลงมา'),
          t(' by '),
          sel('gb17-b3', ['buses and bicycles', 'a bus and a bicycle', 'bus and bicycle'], 'buses and bicycles', 'word-choice', 'พูดถึงสองประเภทการเดินทางแบบทั่วไป (นับไม่เจาะจงคัน) ต้องใช้พหูพจน์ไม่มี article: buses and bicycles'),
          t(' at 22% and 18%, '),
          sel('gb17-b6', ['respectively', 'obviously', 'clearly'], 'respectively', 'word-choice', 'respectively = ตามลำดับที่กล่าว (ต้องมีคอมมาก่อนเสมอ) ส่วน obviously/clearly แปลว่าชัดเจน ไม่ตรง'),
          t('. '),
          sel('gb17-b7', ['However', 'For example', 'In addition'], 'However', 'transition', 'However = อย่างไรก็ตาม ใช้เปลี่ยนไปพูดถึงสองวิธีที่ตัวเลขต่ำสุด ส่วน For example (ยกตัวอย่าง) และ In addition (นอกจากนี้) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(', walking and other methods '),
          typ('gb17-b8', 'make', ['made'], 'verb-tense', 'past simple เล่าอดีต + ประธานพหูพจน์ ใช้ made (make up = ประกอบเป็น)'),
          t(' up just 12% and 6%, '),
          sel('gb17-b9', ['respectively', 'exactly', 'nearly'], 'respectively', 'word-choice', 'respectively = ตามลำดับที่กล่าว (มีคอมมาก่อนเสมอ) ส่วน exactly/nearly ผิดความหมาย'),
          t('. '),
          sel('gb17-b14', ['Interestingly', 'Therefore', 'For example'], 'Interestingly', 'transition', 'Interestingly = ที่น่าสนใจคือ ใช้ชี้ข้อเปรียบเทียบที่น่าสังเกต ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(', the figure for cars '),
          typ('gb17-b15', 'be', ['was'], 'verb-tense', 'ประธาน the figure เอกพจน์ + เล่าอดีต จึงใช้ was'),
          t(' almost double '),
          sel('gb17-b16', ['that', 'those', 'it'], 'that', 'referencing', 'that of buses = แทน the figure (เอกพจน์) ที่กล่าวไปแล้ว ส่วน those ใช้กับพหูพจน์ และ it ไม่ตามด้วย of'),
          t(' of buses.')
        ]
      },
      {
        id: 'gb17-body2',
        role: 'body2',
        labelTh: ROLE_LABEL_TH.body2,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel('gb17-c8', ['In terms of', 'Despite', 'Unlike'], 'In terms of', 'transition', 'Body 2 เปิดด้วย In terms of + กราฟที่สอง ส่วน Despite/Unlike ทำให้ประโยคผิดความหมาย'),
          t(' visitor numbers, the figure '),
          typ('gb17-c1', 'stand', ['stood'], 'verb-tense', 'stand เป็นกริยาผันไม่ปกติ อดีตคือ stood + ประธานเอกพจน์ เล่าอดีต'),
          t(' at 28,000 in 2015, '),
          typ('gb17-c2', 'rise', ['rising'], 'ving-clause', 'ใช้ V-ing clause (rising) ขยายผลของประโยคหลัก'),
          t(' to 35,000 in 2017 and '),
          typ('gb17-c3', 'peak', ['peaking'], 'ving-clause', 'ใช้ V-ing clause (peaking) ขยายผลของประโยคหลัก บอกจุดสูงสุดที่ไปถึง'),
          t(' at 42,000 in 2019. '),
          sel('gb17-c4', ['However', 'Because', 'So'], 'However', 'transition', 'However = อย่างไรก็ตาม ใช้เปลี่ยนจากช่วงขาขึ้นไปช่วงที่ตกลงแรง ส่วน Because/So บอกเหตุ-ผล'),
          t(', it '),
          typ('gb17-c6', 'fall', ['fell'], 'verb-tense', 'fall เป็นกริยาผันไม่ปกติ อดีตคือ fell + ประธานเอกพจน์ (it) เล่าอดีต'),
          t(' sharply to 25,000 in 2021, '),
          sel('gb17-c5', ['which', 'who', 'where'], 'which', 'referencing', 'which ใช้แทนตัวเลข 25,000 ที่เพิ่งกล่าว ส่วน who ใช้กับคน และ where ใช้กับสถานที่'),
          t(' was below the 2015 level. '),
          sel('gb17-c9', ['Interestingly', 'Therefore', 'For example'], 'Interestingly', 'transition', 'Interestingly = ที่น่าสนใจคือ ใช้ชี้การฟื้นตัวจนสูงกว่าเดิม ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'),
          t(', the number then '),
          typ('gb17-c7', 'recover', ['recovered'], 'verb-tense', 'ใช้ past simple (recovered) เพราะเล่าอดีตต่อเนื่อง'),
          t(' strongly, '),
          typ('gb17-c10', 'reach', ['reaching'], 'ving-clause', 'ใช้ V-ing clause (reaching) บอกผลลัพธ์ของการฟื้นตัว'),
          t(' a new high of 48,000 in 2023.')
        ]
      }
    ]
  },

// Map: built from the shared map spec in writingTask1MapExercises.ts
  ISLAND_RESORT_MAP_EXERCISE,

{
    id: 'gb-plastic-recycling',
    promptId: 'process-plastic-recycling',
    steps: [
      {
        id: 'gb19-intro',
        role: 'intro',
        labelTh: ROLE_LABEL_TH.intro,
        hintTh: HINT_PARAPHRASE,
        segments: [
          t('The diagram '),
          sel('gb19-i1', ['compares', 'insists', 'invents'], 'compares', 'paraphrase', 'The diagram เป็นประธานเอกพจน์ จึงใช้ compares เท่านั้น'),
          t(' the '),
          sel('gb19-i2', ['stages', 'promise', 'progress'], 'stages', 'paraphrase', 'stages = ขั้นตอนต่าง ๆ ที่แผนภาพนำมาเปรียบเทียบ'),
          t(' in the process by '),
          sel('gb19-i3', ['which', 'whom', 'whose'], 'which', 'referencing', 'ขยายคำนามสิ่งของ (process) ใช้ which ส่วน whom ใช้กับคน และ whose แสดงความเป็นเจ้าของ'),
          t(' plastic '),
          typ('gb19-i4', 'recycle', ['is recycled'], 'v3-clause', 'ประธาน plastic ถูกกระทำ + present จึงใช้ passive present: is + recycled (V3)'),
          t(', including the initial '),
          sel('gb19-i5', ['collection', 'collector', 'collecting'], 'collection', 'word-choice', 'initial collection = การเก็บรวบรวมในขั้นแรก ต้องใช้คำนาม collection'),
          t(' of used material, its gradual '),
          sel('gb19-i6', ['conversion', 'conversation', 'convention'], 'conversion', 'word-choice', 'conversion = การเปลี่ยนสภาพวัสดุ เป็นคำนามที่ตรงกับกระบวนการ'),
          t(' into new plastic '),
          sel('gb19-i8', ['products', 'produces', 'produced'], 'products', 'word-choice', 'new plastic products = สินค้าพลาสติกใหม่ ต้องใช้คำนาม products ส่วน produces/produced เป็นกริยา ผิดหน้าที่'),
          t(' in a recycling facility, and the final '),
          sel('gb19-i9', ['distribution', 'distributor', 'distance'], 'distribution', 'word-choice', 'final distribution = การจัดส่งขั้นสุดท้าย ต้องใช้คำนาม distribution'),
          t(' of these goods to shops.')
        ]
      },
      {
        id: 'gb19-overview',
        role: 'overview',
        labelTh: ROLE_LABEL_TH.overview,
        hintTh: HINT_CONJUGATE,
        segments: [
          ...overviewOpener('gb19'),
          t('the '),
          sel('gb19-o1', ['process', 'graph', 'pie'], 'process', 'paraphrase', 'ไดอะแกรมนี้เป็น process ไม่ใช่ graph หรือ pie chart จึงต้องใช้ process'),
          t(' '),
          typ('gb19-o2', 'consist', ['consists'], 'verb-tense', 'ประธานเอกพจน์ (the process) ใน present simple จึงเติม -s เป็น consists'),
          t(' of seven main '),
          sel('gb19-o3', ['stages', 'reasons', 'opinions'], 'stages', 'word-choice', 'stages = ขั้นตอน เหมาะกับ process ส่วน reasons/opinions ไม่เกี่ยวกับลำดับการผลิต'),
          t(', '),
          typ('gb19-o4', 'begin', ['beginning'], 'ving-clause', 'ใช้ V-ing clause ขยายความประโยคหลัก จึงใช้ beginning'),
          t(' with the '),
          sel('gb19-o5', ['collection', 'collector', 'collectible'], 'collection', 'word-choice', 'หลัง with ต้องเป็นคำนาม จึงใช้ collection (การเก็บรวบรวม) ส่วน collector (ผู้เก็บ) และ collectible (ของสะสม) ผิดความหมาย'),
          t(' of used plastic and '),
          typ('gb19-o6', 'end', ['ending'], 'ving-clause', 'คู่ขนานกับ beginning จึงใช้ V-ing เช่นกัน: ending'),
          t(' with the '),
          sel('gb19-o7', ['manufacturing', 'manufacture', 'manufacturer'], 'manufacturing', 'word-choice', 'หลัง with ต้องเป็นคำนาม (gerund) จึงใช้ manufacturing (การผลิต) ส่วน manufacture (V/N ต่างรูป) และ manufacturer (ผู้ผลิต) ผิดตำแหน่ง'),
          t(' of new plastic products, with the entire '),
          sel('gb19-o8', ['procedure', 'promise', 'protest'], 'procedure', 'paraphrase', 'procedure = ขั้นตอน paraphrase ของ process ส่วน promise/protest คนละความหมาย'),
          t(' '),
          typ('gb19-o9', 'carry', ['carried'], 'v3-clause', 'ใช้ with + noun + V3 (carried) เป็น reduced passive absolute clause ต่อท้ายประโยคหลัก จึงใช้ carried โดยไม่ต้องมี is'),
          t(' out in a fixed '),
          sel('gb19-o10', ['order', 'offer', 'answer'], 'order', 'word-choice', 'in a fixed order = ตามลำดับที่แน่นอน ส่วน offer (ข้อเสนอ) และ answer (คำตอบ) ไม่เข้ากับความหมาย'),
          t(', each stage '),
          typ('gb19-o11', 'complete', ['completed'], 'v3-clause', 'reduced passive clause ต่อขนานกัน จึงใช้ completed โดยไม่ต้องมี is'),
          t(' before the next one '),
          typ('gb19-o12', 'begin', ['begins'], 'verb-tense', 'ประธานเอกพจน์ (the next one) ใน present simple จึงเติม -s เป็น begins'),
          t('.')
        ]
      },
      {
        id: 'gb19-body1',
        role: 'body1',
        labelTh: ROLE_LABEL_TH.body1,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel('gb19-b1', ['First', 'Finally', 'Instead'], 'First', 'transition', 'ขั้นแรกของกระบวนการต้องเปิดด้วย First ส่วน Finally (สุดท้าย) และ Instead (แทนที่) ผิดลำดับ'),
          t(', used plastic items '),
          typ('gb19-b2', 'collect', ['are collected'], 'v3-clause', 'items ถูกเก็บ (ถูกกระทำ) พหูพจน์ + present จึงใช้ passive present: are + collected'),
          t(' from households and '),
          sel('gb19-b3', ['businesses', 'business', 'busyness'], 'businesses', 'word-choice', 'households and businesses = ครัวเรือนและธุรกิจ (พหูพจน์) ส่วน business (เอกพจน์) และ busyness (ความยุ่ง) ผิดรูป/ความหมาย'),
          t('. '),
          sel('gb19-b4', ['Once', 'Unless', 'Whether'], 'Once', 'transition', 'Once = เมื่อ...แล้ว บอกลำดับเวลาในกระบวนการ ส่วน Unless (เว้นแต่) และ Whether (ไม่ว่า) ไม่เข้ากับความหมาย'),
          t(' they '),
          typ('gb19-b5', 'collect', ['are collected'], 'v3-clause', 'they (plastic items) ถูกรวบรวม (ถูกกระทำ) จึงใช้ passive present: are + collected'),
          t(', they '),
          typ('gb19-b6', 'transport', ['are transported'], 'v3-clause', 'plastic ถูกขนส่ง (ถูกกระทำ) พหูพจน์ + present จึงใช้ passive present: are + transported'),
          t(' to a recycling facility, where they '),
          typ('gb19-b7', 'sort', ['are sorted'], 'v3-clause', 'plastic ถูกคัดแยก (ถูกกระทำ) พหูพจน์ + present จึงใช้ passive present: are + sorted'),
          t(' by '),
          sel('gb19-b8', ['type and colour', 'type and colours', 'types and colour'], 'type and colour', 'word-choice', 'sorted by type and colour = คัดแยกตามประเภทและสี ใช้คำนามนับไม่ได้เอกพจน์คู่กัน (type, colour) เป็นสำนวนมาตรฐาน'),
          t('. '),
          sel('gb19-b9', ['Next', 'Lastly', 'Otherwise'], 'Next', 'transition', 'Next = ต่อไป บอกขั้นถัดมา ส่วน Lastly (สุดท้าย) ผิดลำดับ และ Otherwise (มิฉะนั้น) คนละความหมาย'),
          t(', the sorted plastic '),
          typ('gb19-b10', 'crush', ['is crushed'], 'v3-clause', 'plastic ถูกบด/อัด (ถูกกระทำ) เอกพจน์ + present จึงใช้ passive present: is + crushed'),
          t(' into small pieces. '),
          sel('gb19-b11', ['After that', 'By the way', 'For instance'], 'After that', 'transition', 'After that = หลังจากนั้น บอกลำดับต่อไป ส่วน By the way (อีกอย่าง) และ For instance (ตัวอย่างเช่น) ไม่เข้ากับลำดับ'),
          t(', the crushed pieces '),
          typ('gb19-b12', 'wash', ['are washed'], 'v3-clause', 'pieces ถูกล้าง (ถูกกระทำ) พหูพจน์ + present จึงใช้ passive present: are + washed'),
          t(' '),
          sel('gb19-b13', ['in order to', 'in spite of', 'instead of'], 'in order to', 'word-choice', 'in order to + V = เพื่อ...บอกจุดประสงค์ ส่วน in spite of/instead of ตามด้วยคำนามและความหมายต่างกัน'),
          t(' remove dirt and labels.')
        ]
      },
      {
        id: 'gb19-body2',
        role: 'body2',
        labelTh: ROLE_LABEL_TH.body2,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel('gb19-c1', ['Subsequently', 'At first', 'In contrast'], 'Subsequently', 'transition', 'Subsequently = ต่อจากนั้น บอกลำดับถัดไป ส่วน At first (ตอนแรก) และ In contrast (ในทางตรงข้าม) ผิดความหมาย'),
          t(', the clean plastic pieces '),
          typ('gb19-c2', 'melt', ['are melted'], 'v3-clause', 'pieces ถูกหลอม (ถูกกระทำ) พหูพจน์ + present จึงใช้ passive present: are + melted'),
          t(' down at a high '),
          sel('gb19-c3', ['temperature', 'temper', 'tempo'], 'temperature', 'word-choice', 'high temperature = อุณหภูมิสูง ตรงกับการหลอม ส่วน temper (อารมณ์) และ tempo (จังหวะ) คนละความหมาย'),
          t(' until they '),
          typ('gb19-c4', 'turn', ['turn'], 'verb-tense', 'until + ประธานพหูพจน์ (they) ใน present simple ไม่เติม s จึงใช้ turn'),
          t(' into a liquid. '),
          sel('gb19-c5', ['Then', 'Rarely', 'Nearly'], 'Then', 'transition', 'Then = จากนั้น บอกลำดับ ส่วน Rarely (แทบไม่) และ Nearly (เกือบ) ไม่ใช่คำบอกลำดับ'),
          t(', this molten plastic '),
          typ('gb19-c6', 'cool', ['is cooled'], 'v3-clause', 'plastic ถูกทำให้เย็น (ถูกกระทำ) เอกพจน์ + present จึงใช้ passive present: is + cooled'),
          t(' and '),
          typ('gb19-c7', 'cut', ['cut'], 'v3-clause', 'ต่อจาก is cooled and ... ใช้ V3 (cut) ในโครงสร้าง passive เดียวกัน (is ... cut into)'),
          t(' into small '),
          sel('gb19-c8', ['pellets', 'petals', 'panels'], 'pellets', 'word-choice', 'pellets = เม็ดพลาสติกขนาดเล็ก ตรงกับผลผลิตขั้นนี้ ส่วน petals (กลีบดอก) และ panels (แผงแบน) คนละความหมาย'),
          t('. '),
          sel('gb19-c9', ['Finally', 'First', 'Meanwhile'], 'Finally', 'transition', 'Finally = สุดท้าย บอกขั้นตอนปิดท้าย ส่วน First (แรกสุด) และ Meanwhile (ในเวลาเดียวกัน) ผิดลำดับ'),
          t(', the pellets '),
          typ('gb19-c10', 'use', ['are used'], 'v3-clause', 'pellets ถูกนำไปใช้ (ถูกกระทำ) พหูพจน์ + present จึงใช้ passive present: are + used'),
          t(' to manufacture new plastic products, '),
          sel('gb19-c11', ['which', 'who', 'where'], 'which', 'referencing', 'which ใช้แทนสิ่งของ (new plastic products) ส่วน who ใช้กับคน และ where ใช้กับสถานที่'),
          t(' '),
          typ('gb19-c12', 'distribute', ['are then distributed', 'are distributed'], 'v3-clause', 'products ถูกจัดส่ง (ถูกกระทำ) พหูพจน์ + present จึงใช้ passive present: are + distributed'),
          t(' to shops, ready for '),
          sel('gb19-c13', ['sale', 'sail', 'sell'], 'sale', 'word-choice', 'ready for + คำนาม จึงใช้ sale (การขาย) ส่วน sail (แล่นเรือ) และ sell (V) ผิดรูป/ความหมาย'),
          t('.')
        ]
      }
    ]
  }
]

export const getWritingGuidedBuilder = (promptId: string): WgbExercise | null => {
  const exercise =
    WRITING_GUIDED_BUILDERS.find((item) => item.promptId === promptId) ||
    EXTRA_MAP_GUIDED_BUILDERS.find((item) => item.promptId === promptId) ||
    EXTRA_TASK1_GUIDED_BUILDERS.find((item) => item.promptId === promptId) ||
    null
  if (!exercise) return null
  return promptId.startsWith('map-') ? quizMapArticles(exercise) : exercise
}

// Assemble a clean, blank-free model essay from an exercise (used for the
// "show the finished essay" reveal after the student completes all steps).
export const assembleGuidedEssay = (exercise: WgbExercise): { role: WgbStep['role']; labelTh: string; text: string }[] =>
  exercise.steps.map((step) => ({
    role: step.role,
    labelTh: step.labelTh,
    text: step.segments
      .map((segment) => (segment.kind === 'text' ? segment.text : segment.blank.kind === 'select' ? segment.blank.answer : segment.blank.answers[0]))
      .join('')
      .replace(/\s+([,.])/g, '$1')
  }))
