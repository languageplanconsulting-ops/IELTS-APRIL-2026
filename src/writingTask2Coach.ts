// P'Doy แนะนำ for Task 2, made for the question on screen.
//
// - The pattern for each paragraph comes from the course's Task 2 sheets (the templates every
//   model essay follows — see memory "Writing Task 2 essay patterns"): this file only names the
//   job of each paragraph per question type and quotes THIS question's own words.
// - The sentence openers are read from this essay's model paragraph, so a question whose Body 2
//   gives an opinion ("With regard to my opinion, …") shows that, not "Turning to possible solutions".
// - Nothing here is Task 1: no charts, no "Starting with", no Overview.

import type { WritingTask2Prompt, WritingTask2Role, WritingTask2TypeId } from './writingTask2Data'
import { WRITING_LESSON } from './writingCourseSources'

/** The parts of the question each paragraph answers. */
export type Task2QuestionParts = {
  /** Every sentence before the instruction / questions. */
  statement: string
  /** Discuss both views: the two opinions. */
  viewA: string
  viewB: string
  /** Double question: the two questions. */
  q1: string
  q2: string
  /** The final instruction or question ("To what extent do you agree or disagree?"). */
  ask: string
}

const sentencesOf = (text: string): string[] =>
  (text.replace(/\s+/g, ' ').match(/[^.?!]+[.?!]+/g) || [text]).map((sentence) => sentence.trim()).filter(Boolean)

export const parseTask2Question = (questionText: string): Task2QuestionParts => {
  const sentences = sentencesOf(questionText)
  const questions = sentences.filter((sentence) => sentence.endsWith('?'))
  const ask = sentences.at(-1) ?? ''
  const before = sentences.slice(0, -1)
  const statementSentences = sentences.filter((sentence) => !sentence.endsWith('?') && !/^discuss both/i.test(sentence))
  const statement = statementSentences.join(' ')
  // "Some people think A, while others believe B." or two sentences.
  let viewA = before[0] ?? ''
  let viewB = before[1] ?? ''
  const split = viewA.match(/^(.*?),\s*(?:while|whereas)\s+(others?\b.*)$/i)
  if (split && !viewB) {
    viewA = `${split[1]}.`
    viewB = split[2].charAt(0).toUpperCase() + split[2].slice(1)
  }
  return {
    statement,
    viewA,
    viewB,
    q1: questions.length >= 2 ? questions[questions.length - 2] : '',
    q2: questions.length >= 2 ? questions[questions.length - 1] : '',
    ask
  }
}

/** Pattern phrases from the Task 2 sheets that sit inside a sentence, after its opener. */
const INNER_PATTERNS = [
  'it might seem sensible for some to claim that',
  'it is understandable why some would believe that',
  'I would personally argue in favor of the idea that',
  'this is due to the fact that',
  'this is possibly because',
  'it is evident that',
  'there are a number of',
  'there are several measures',
  'is both beneficial and detrimental',
  'this essay argues that',
  'far greater than the drawbacks',
  'this argument is simply invalid given that',
  'although it is undeniable that',
  'I am of the opinion that',
  '; therefore,'
]

/**
 * One line per sentence of the model paragraph: its opener (up to the first comma / "that" /
 * "because" / "before") plus any sheet pattern phrase inside it, e.g.
 * "In conclusion, … although it is undeniable that … I am of the opinion that …".
 */
export const paragraphOpeners = (paragraph: string): string[] =>
  sentencesOf(paragraph).map((sentence) => {
    const words = sentence.split(/\s+/)
    let openerEnd = 3
    for (let index = 0; index < Math.min(words.length, 20); index += 1) {
      const bare = words[index].replace(/[^A-Za-z]/g, '')
      if (words[index].endsWith(',') || /^(that|because|before)$/i.test(bare)) {
        openerEnd = index + 1
        break
      }
    }
    const opener = words.slice(0, openerEnd).join(' ')
    const rest = words.slice(openerEnd).join(' ').toLowerCase()
    const inner = INNER_PATTERNS.map((phrase) => ({ phrase, at: rest.indexOf(phrase.toLowerCase()) }))
      .filter((item) => item.at >= 0)
      .sort((left, right) => left.at - right.at)
      .map((item) => item.phrase.replace(/^; /, ''))
    return [opener, ...inner].join(' … ') + ' …'
  })

const quote = (text: string, max = 150) => {
  const clean = text.trim()
  return `“${clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean}”`
}

export type Task2StepCoach = {
  /** What this paragraph does, for this question type. */
  jobTh: string
  /** The part of THIS question the paragraph answers. */
  questionTh: string
  /** The sentence openers, in order, from this essay's model paragraph. */
  openers: string[]
}

const JOB_TH: Record<WritingTask2TypeId, Partial<Record<WritingTask2Role, string>>> = {
  'to-what-extent': {
    intro: 'Intro: ปูทั้งสองฝั่งของโจทย์ แล้วบอกจุดยืนเราให้ชัดในประโยคสุดท้าย',
    body1: 'Body 1 = ฝั่งที่เราไม่ได้เลือก: บอกว่าทำไมบางคนคิดแบบนั้น + ตัวอย่าง แล้วสรุปย่อ',
    body2: 'Body 2 = ฝั่งที่เราเลือก: เหตุผลของเรา + ตัวอย่างจริง แล้วสรุปย่อ',
    conclusion: 'Conclusion = 1 ประโยค: ยอมรับอีกฝั่งนิดหนึ่ง (although) แล้วย้ำจุดยืนเดิม'
  },
  'discuss-both-views': {
    intro: 'Intro: บอกสองมุมมองในโจทย์ แล้วบอกว่าจะอธิบายทั้งสองก่อนให้ความเห็นเรา',
    body1: 'Body 1 = มุมมองแรกในโจทย์: เหตุผล + ตัวอย่าง',
    body2: 'Body 2 = มุมมองที่สองในโจทย์: เหตุผล + ตัวอย่าง',
    body3: 'Body 3 = ความเห็นของเรา (โจทย์สั่ง give your own opinion): เหตุผล + ตัวอย่าง',
    conclusion: 'Conclusion = 1 ประโยค: ยอมรับอีกฝั่งนิดหนึ่ง (although) แล้วย้ำความเห็นเรา'
  },
  'advantages-disadvantages': {
    intro: 'Intro: บอกว่าเรื่องนี้มีทั้งข้อดีและข้อเสีย แล้วตอบเลยว่าข้อดีมากกว่า',
    body1: 'Body 1 = ข้อดี 2 ข้อ แต่ละข้อมีตัวอย่าง',
    body2: 'Body 2 = ข้อเสียที่คนกังวล + ตัวอย่าง แล้วแย้งกลับว่าทำไมไม่หนักเท่า',
    conclusion: 'Conclusion = 1 ประโยค: ยอมรับข้อเสีย แล้วย้ำว่าข้อดี (2 ข้อ) มากกว่า'
  },
  'double-question': {
    intro: 'Intro: ปูหัวข้อ แล้วบอกว่าจะตอบคำถามที่ 1 ก่อน แล้วค่อยตอบคำถามที่ 2',
    body1: 'Body 1 = ตอบคำถามที่ 1 เท่านั้น: 2 ข้อ แต่ละข้อมีตัวอย่าง',
    body2: 'Body 2 = ตอบคำถามที่ 2 เท่านั้น: โครงเดียวกับ Body 1',
    conclusion: 'Conclusion = 1 ประโยค: สรุปคำตอบทั้งสองคำถาม'
  }
}

const questionLine = (type: WritingTask2TypeId, role: WritingTask2Role, parts: Task2QuestionParts): string => {
  if (type === 'double-question') {
    if (role === 'body1') return `คำถามที่ 1: ${quote(parts.q1)}`
    if (role === 'body2') return `คำถามที่ 2: ${quote(parts.q2)}`
    return `คำถามที่ 1: ${quote(parts.q1, 90)} · คำถามที่ 2: ${quote(parts.q2, 90)}`
  }
  if (type === 'discuss-both-views') {
    // Some questions write only one view; the second view is its opposite.
    const second = (max: number) =>
      parts.viewB ? `มุมมองที่สอง: ${quote(parts.viewB, max)}` : 'มุมมองที่สอง: ฝั่งตรงข้ามของประโยคนี้ (โจทย์ไม่ได้เขียนไว้)'
    if (role === 'body1') return `มุมมองแรก: ${quote(parts.viewA)}`
    if (role === 'body2') return parts.viewB ? second(150) : `มุมมองที่สอง = ฝั่งตรงข้ามของ ${quote(parts.viewA)}`
    if (role === 'body3') return `โจทย์สั่ง: ${quote(parts.ask)}`
    return `มุมมองแรก: ${quote(parts.viewA, 90)} · ${second(90)}`
  }
  if (type === 'advantages-disadvantages') {
    if (role === 'body1' || role === 'body2') return `เรื่องในโจทย์: ${quote(parts.statement)}`
    return `โจทย์ถาม: ${quote(parts.ask)}`
  }
  if (role === 'conclusion') return `ตอบให้ตรงคำถาม: ${quote(parts.ask)}`
  return `โจทย์: ${quote(parts.statement)}`
}

/** The bubble for a step when no blank is focused — this question, this paragraph. */
export const getTask2StepCoach = (prompt: WritingTask2Prompt, role: WritingTask2Role): Task2StepCoach => {
  const parts = parseTask2Question(prompt.questionText)
  const paragraph = prompt.paragraphs.find((item) => item.role === role)?.text ?? ''
  return {
    jobTh: JOB_TH[prompt.typeId]?.[role] ?? '',
    questionTh: questionLine(prompt.typeId, role, parts),
    openers: paragraphOpeners(paragraph)
  }
}

// ── Pick the pattern before writing ──────────────────────────────────────────────────────

export type Task2TypeGuide = {
  id: WritingTask2TypeId
  titleEn: string
  titleTh: string
  /** How to spot this type in the question. */
  spotTh: string
  /** The course lesson that teaches this type (video + sheet). */
  lessonKey: string
}

export const TASK2_TYPE_GUIDES: Record<WritingTask2TypeId, Task2TypeGuide> = {
  'to-what-extent': {
    id: 'to-what-extent',
    titleEn: 'To what extent (Agree or disagree)',
    titleTh: 'เห็นด้วยแค่ไหน',
    spotTh: 'โจทย์ให้ประโยคความเห็นมา แล้วถาม “To what extent do you agree or disagree?” หรือ “Do you agree or disagree?”',
    lessonKey: WRITING_LESSON.toWhatExtent
  },
  'discuss-both-views': {
    id: 'discuss-both-views',
    titleEn: 'Discuss both views and give your opinion',
    titleTh: 'สองมุมมอง + ความเห็นเรา',
    spotTh: 'โจทย์ให้ความเห็นสองฝั่ง (Some people … Others …) แล้วสั่ง “Discuss both views and give your own opinion.”',
    lessonKey: WRITING_LESSON.discussBothViews
  },
  'advantages-disadvantages': {
    id: 'advantages-disadvantages',
    titleEn: 'Advantages and disadvantages',
    titleTh: 'ข้อดี-ข้อเสีย',
    spotTh: 'โจทย์ถาม “Do the advantages (benefits) outweigh the disadvantages (drawbacks)?”',
    lessonKey: WRITING_LESSON.advantagesDisadvantages
  },
  'double-question': {
    id: 'double-question',
    titleEn: 'Double question',
    titleTh: 'สองคำถาม',
    spotTh: 'โจทย์มีคำถาม 2 ข้อ (เครื่องหมาย ? สองตัว) เช่น “What are the reasons? What measures could be taken?”',
    lessonKey: WRITING_LESSON.doubleQuestion
  }
}

export const TASK2_TYPE_ORDER: WritingTask2TypeId[] = [
  'to-what-extent',
  'discuss-both-views',
  'advantages-disadvantages',
  'double-question'
]

/** Wrong pick: say what that type looks like, then send them back to this question's last line. */
export const task2WrongPickTh = (picked: WritingTask2TypeId, prompt: WritingTask2Prompt): string =>
  `ยังไม่ใช่ครับ — แบบ “${TASK2_TYPE_GUIDES[picked].titleTh}” ${TASK2_TYPE_GUIDES[picked].spotTh.replace(/^โจทย์/, 'โจทย์จะ')} ` +
  `ลองอ่านท้ายโจทย์ข้อนี้อีกครั้ง: ${quote(parseTask2Question(prompt.questionText).ask)}`

const ROLE_LABEL_TH: Record<WritingTask2Role, string> = {
  intro: 'Intro',
  body1: 'Body 1',
  body2: 'Body 2',
  body3: 'Body 3',
  conclusion: 'Conclusion'
}

/** This question's paragraph plan: each paragraph's job + the openers its model paragraph uses. */
export const task2PatternPlan = (prompt: WritingTask2Prompt) =>
  prompt.paragraphs.map((paragraph) => ({
    role: paragraph.role,
    label: ROLE_LABEL_TH[paragraph.role],
    jobTh: (JOB_TH[prompt.typeId]?.[paragraph.role] ?? '').replace(/^[A-Za-z0-9 ]+(?:=|:)\s*/, ''),
    openers: paragraphOpeners(paragraph.text)
  }))
