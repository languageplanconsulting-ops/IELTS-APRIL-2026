// "English Plan's Recommendations" phrase cards in Speaking = P'Doy's class, word for word.
//
// Every phrase here is copied from a study sheet of the Speaking class (checked against
// scripts/fixtures/speaking-class-allowlist.json by npm run verify:speaking-class). Each card says
// which lesson and video of the course teaches it ("📺 เรียนในบท … · วิดีโอ …").

import { SPEAKING_CLASS_TOPIC_VOCAB, classLessonLine } from '../server/speakingClassTechniques.mjs'

/** "📺 เรียนในบท … · วิดีโอ …" for a technique id, sheet key or lesson key. */
export { classLessonLine }

export type ClassRecommendationSource = 'topic' | 'intent' | 'general'

export type ClassRecommendationItem = {
  phrase: string
  /** Plain Thai: what the phrase is for, from the sheet's heading. */
  tip: string
  /** Where it is taught: "📺 เรียนในบท Day 3 : … · วิดีโอ Part 1 : Summary" (classLessonLine). */
  lesson: string
  source: ClassRecommendationSource
}

type Mode = 'part1' | 'part2' | 'part3'
// `sheet` = the sheet key, or a technique id when that part of the sheet has its own video.
type BankItem = { phrase: string; tip: string; sheet: string }
const item = (sheet: string, phrase: string, tip: string): BankItem => ({ sheet, phrase, tip })

// ── Class techniques every answer of that part can use ───────────────────────────
const GENERAL: Record<Mode, BankItem[]> = {
  part1: [
    item('part1Summary', 'I used to… However, I….', 'Pattern 1: เล่าอดีตด้วย used to แล้วต่อด้วย However + ตอนนี้'),
    item('part1Summary', 'Currently… However, in the future, I…', 'Pattern 2: ตอนนี้ แล้วต่อด้วย However, in the future'),
    item('part1Summary', 'Many things actually…. Firstly, Secondly, and most importantly', 'Pattern 3: ตอบเป็นข้อ ๆ'),
    item('part1Summary', 'whether it be… or…', 'Pattern 3 อีกแบบ: รวมหลายอย่างไว้ในประโยคเดียว'),
    item('part1Summary', 'Yes/no (definitely, not really), because, for example…', 'Pattern 4: ตอบ yes / no แล้วตามด้วย because และ for example'),
    item('part1Summary', 'Personally, I believe that', 'Filler words: ขึ้นต้นคำตอบแล้วพูดต่อได้ทันที'),
    item('part1Summary', 'that’s about it', 'ปิดจบคำตอบ'),
    item('part1Summary', 'that’s all I can think of right now', 'ปิดจบคำตอบ')
  ],
  part2: [
    item('twoMinutes', 'Throughout my life,', 'ส่วนที่ 1 (20–25 วินาที): เปิดเรื่องจากประสบการณ์ของนักเรียน'),
    item('twoMinutes', 'Generally speaking,', 'ส่วนที่ 1: เปิดเรื่องจากตัวนักเรียน'),
    item('twoMinutes', 'However, I decided that I am going to talk about', 'ส่วนที่ 1: บอกว่าจะเล่าเรื่องไหน'),
    item('twoMinutes', 'To start off,', 'ส่วนที่ 2: เล่าอดีตหรือเรื่องตัวเอง (what / where / when / why)'),
    item('twoMinutes', 'Moving on to the', 'ส่วนที่ 3: บรรยายเป็นข้อ หรือบอกเหตุผล'),
    item('movie', 'The first reason that comes to my mind is that', 'ส่วนที่ 3: เหตุผลข้อแรก'),
    item('movie', 'But most importantly', 'ส่วนที่ 3: เหตุผลข้อสำคัญที่สุด'),
    item('twoMinutes', 'In the near future, if I have an opportunity or time, I would definitely', 'ส่วนที่ 4 (20–25 วินาที): พูดถึงอนาคต'),
    item('events', 'Looking back, I am glad that', 'ส่วนที่ 4: ปิดเรื่องในอดีต'),
    item('objects', 'Though, I have to warn them that', 'ส่วนที่ 4: ปิดเรื่องสิ่งของ บอกข้อควรระวัง')
  ],
  part3: [
    item('part3', 'The reason why I said this is because', 'Justify your response: ให้เหตุผล'),
    item('part3', 'My reasoning is that', 'Justify your response: ให้เหตุผล'),
    item('part3', 'For example,', 'Give an example: ยกตัวอย่าง'),
    item('part3', 'There are a number of cases/ situations where', 'Give an example: ยกตัวอย่าง'),
    item('summingUp', 'on the one hand… on the other hand', 'Discuss two points of view: พูดสองมุมมอง'),
    item('day2', 'Well, I have mixed feelings about this', 'ตอบสองฝั่ง ก่อนพูด on the one hand / on the other hand'),
    item('o-organize', 'The first thing that comes to my mind is that', 'เรียงความคิด: ข้อแรก'),
    item('o-organize', 'But most importantly', 'เรียงความคิด: ข้อสำคัญที่สุด')
  ]
}

// ── Pattern for the kind of question ─────────────────────────────────────────────
const INTENT: Record<Mode, Array<{ match: RegExp; items: BankItem[] }>> = {
  part1: [
    { match: /\bwhy\b|reason/i, items: [
      item('day2', 'The reason why … was that', 'ตอบคำถาม why: บอกเหตุผลตรง ๆ'),
      item('part3', 'Mainly because', 'ให้เหตุผล')
    ] },
    { match: /how often|usually|every day|normally|routine/i, items: [
      item('fluency', 'It depends on the day, but generally I would', 'เรื่องปกติ: present simple'),
      item('day1', 'Generally speaking,', 'Present Simple = เรื่องปกติ'),
      item('activity', 'on a regular basis', 'ทำเป็นประจำ')
    ] },
    { match: /prefer|rather|better|or\b/i, items: [
      item('day2', 'Personally, I would say that I prefer', 'ออกความเห็น: Personally + I would say that'),
      item('part1Band7', 'I’d rather', 'บอกว่าเลือกอะไรมากกว่า'),
      item('fluency', 'instead of', 'แทนที่จะ…: Instead of + V.ing')
    ] },
    { match: /future|plan|would you like|will you|going to/i, items: [
      item('t-hopefully-unfortunately', 'Hopefully,', 'พูดถึงอนาคต ใช้ Hopefully / Unfortunately'),
      item('t-present-cont-future', 'I am planning to', 'Present Continuous ก็บอก future ได้'),
      item('t-future-continuous', 'I will be attending', 'future แบบมั่นใจ: will + be + V.ing')
    ] },
    { match: /child|young|when you were|used to|past|school days/i, items: [
      item('day1', 'When I was younger, I used to', 'used to + V.infinitive = เคย'),
      item('t-however-though', 'However, in the past, I used to', 'ใช้ However แยกอดีตกับปัจจุบัน'),
      item('day1', 'back when I was in high school', 'เล่าอดีต')
    ] },
    { match: /like|enjoy|favou?rite|love|interest/i, items: [
      item('day1', 'is my favorite thing to do in my free time', 'บอกสิ่งที่ชอบที่สุด'),
      item('fluency', 'when it comes to', 'เปลี่ยนเรื่องย่อยด้วย When it comes to')
    ] },
    { match: /do you think|important|should|is it good/i, items: [
      item('day2', 'Honestly, I think that', 'ออกความเห็น'),
      item('day1', 'it is absolutely crucial', 'คำศัพท์ในชีท: crucial / essential / vital'),
      item('day2', 'Even though ____, ______.', 'ยอมรับอีกฝั่งก่อน แล้วค่อยบอกความเห็น')
    ] },
    { match: /last time|when was|when did/i, items: [
      item('part1Band7', 'I think the last time … was', 'เล่าครั้งล่าสุด ใช้ V.2'),
      item('part1Band7', 'it was a very long time ago because ever since', 'นานมากแล้ว แล้วบอกเหตุผล')
    ] },
    { match: /popular|in your country|people in|most people/i, items: [
      item('day2', 'if I have to answer your question, I would say that', 'คำถามที่ไม่แน่ใจคำตอบ'),
      item('day2', 'I would assume that', 'เดาอย่างมีเหตุผล'),
      item('day2', 'It depends/ varies', 'ขึ้นอยู่กับ… แล้วบอกว่าขึ้นอยู่กับอะไร')
    ] }
  ],
  part2: [
    { match: /time when|event|occasion|journey|trip|happened|experience|decision|meeting/i, items: [
      item('events', 'At that moment/ at that time', 'เล่าเหตุการณ์ด้วย past simple'),
      item('events', 'I had to/ I wanted to/ I decided to', 'เล่าเหตุการณ์ด้วย past simple'),
      item('events', 'I wish I had known better', 'Looking back แบบเสียดาย')
    ] },
    { match: /person|people|someone|teacher|friend|family|member|famous/i, items: [
      item('people', 'I remember meeting xxxx when + past simple', 'บอกว่ารู้จักกันได้ยังไง'),
      item('people', 'Even though we are both very busy,', 'ส่วนที่ 4: พูดถึงอนาคตกับคนนั้น')
    ] }
  ],
  part3: [
    { match: /\bwhy\b|reason|cause/i, items: [
      item('part3', 'Mainly because', 'ให้เหตุผลสนับสนุนคำตอบ (Justify your response)'),
      item('part3', 'According to the statistics,', 'อ้างสถิติเพื่อให้เหตุผล (Justify your response)')
    ] },
    { match: /advantage|benefit|positive|good/i, items: [
      item('summingUp', 'I can think of a couple of benefits, but the most important benefit, in my opinion, would be', 'ตอบข้อดี')
    ] },
    { match: /disadvantage|problem|negative|risk|danger|bad/i, items: [
      item('money', 'I think that the most important risk would be', 'ตอบข้อเสีย / ความเสี่ยง'),
      item('environment', 'there are a lot of problems right now, but they vary from country to country', 'ตอบเรื่องปัญหา')
    ] },
    { match: /compare|differ|older|younger|past|nowadays|change/i, items: [
      item('o-organize', 'The first difference that I can think of is that', 'ตอบความแตกต่าง'),
      item('t-however-though', 'However, nowadays', 'ใช้ However แยกอดีตกับปัจจุบัน')
    ] },
    { match: /future|will\b|next/i, items: [
      item('day1', 'in the future, I think that', 'พูดถึงอนาคต'),
      item('t-hopefully-unfortunately', 'Hopefully,', 'พูดถึงอนาคต')
    ] },
    { match: /government|should|solve|tackle|reduce|improve/i, items: [
      item('environment', 'I think the government should', 'เสนอทางแก้'),
      item('fluency', 'Rather than … , I think that the government should', 'แทนที่จะ… รัฐบาลควร…: Rather than')
    ] },
    { match: /do you think|agree|is it|are there|necessary|important/i, items: [
      item('environment', 'I definitely don’t think so because', 'ไม่เห็นด้วย แล้วบอกเหตุผล'),
      item('art', 'Not necessarily. For example,', 'ไม่เสมอไป แล้วยกตัวอย่าง'),
      item('education', 'To some extent, but that depends on', 'เห็นด้วยบางส่วน')
    ] }
  ]
}

const toItem = (bankItem: BankItem, source: ClassRecommendationSource): ClassRecommendationItem => ({
  phrase: bankItem.phrase,
  tip: bankItem.tip,
  lesson: classLessonLine(bankItem.sheet),
  source
})

const topicItems = (mode: Mode, context: string): ClassRecommendationItem[] => {
  const topic = SPEAKING_CLASS_TOPIC_VOCAB.find((entry) => entry.parts.includes(mode) && entry.match.test(context))
  if (!topic) return []
  return topic.phrases.map(([phrase, thai]) => ({
    phrase,
    tip: thai,
    lesson: classLessonLine(topic.sheet),
    source: 'topic' as const
  }))
}

const dedupe = (items: ClassRecommendationItem[]) => {
  const seen = new Set<string>()
  return items.filter((entry) => {
    const key = entry.phrase.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

/** The cards for one question: topic words, the pattern for this kind of question, then the core techniques. */
export const getClassRecommendations = (mode: Mode, question: string, extraContext: string[] = []) => {
  const context = [question, ...extraContext].filter(Boolean).join(' ')
  const intents = INTENT[mode].filter((entry) => entry.match.test(question || context)).flatMap((entry) => entry.items)
  return dedupe([
    ...topicItems(mode, context),
    ...intents.map((entry) => toItem(entry, 'intent')),
    ...GENERAL[mode].map((entry) => toItem(entry, 'general'))
  ]).slice(0, 16)
}

/** Every card the app can show, for the build check. */
export const classRecommendationBanks = (): Record<string, ClassRecommendationItem[]> => {
  const banks: Record<string, ClassRecommendationItem[]> = {}
  for (const mode of ['part1', 'part2', 'part3'] as Mode[]) {
    banks[`${mode}-general`] = GENERAL[mode].map((entry) => toItem(entry, 'general'))
    banks[`${mode}-intent`] = INTENT[mode].flatMap((entry) => entry.items.map((bankItem) => toItem(bankItem, 'intent')))
  }
  for (const topic of SPEAKING_CLASS_TOPIC_VOCAB) {
    banks[`topic-${topic.id}`] = topic.phrases.map(([phrase, thai]) => ({
      phrase,
      tip: thai,
      lesson: classLessonLine(topic.sheet),
      source: 'topic' as const
    }))
  }
  return banks
}
