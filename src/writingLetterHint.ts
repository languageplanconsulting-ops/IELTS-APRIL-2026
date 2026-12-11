/**
 * Letter-hint fill-ins: show first 2–3 letters, then one blank per missing letter.
 * Example: motivation → mot_ _ _ _ _ _ _
 */

import { GENERAL_TASK1_THAI_GLOSS, WRITING_THAI_GLOSS_EXTRA } from './writingThaiGlossExtra'

export const LETTER_HINT_FOCUS = 'letter-hint' as const

export type LetterHintMask = {
  answer: string
  prefix: string
  missingCount: number
  /** e.g. mot_ _ _ _ _ _ _ */
  spacedMask: string
  /** e.g. mot_______ */
  compactMask: string
}

const lettersOnly = (value: string) => value.replace(/[^A-Za-z]/g, '')

export const letterHintPrefixLength = (word: string): number => {
  const len = lettersOnly(word).length
  if (len <= 4) return Math.min(1, len)
  if (len <= 7) return 2
  return 3
}

export const buildLetterHintMask = (answer: string): LetterHintMask => {
  const clean = answer.trim()
  const letters = lettersOnly(clean)
  const prefixLen = Math.min(letterHintPrefixLength(letters), Math.max(letters.length - 1, 0))
  const prefix = letters.slice(0, prefixLen)
  const missingCount = Math.max(letters.length - prefixLen, 0)
  const slots = Array.from({ length: missingCount }, () => '_').join(' ')
  return {
    answer: clean,
    prefix,
    missingCount,
    spacedMask: missingCount ? `${prefix}${slots ? ` ${slots}` : ''}` : prefix,
    compactMask: `${prefix}${'_'.repeat(missingCount)}`
  }
}

export const isLetterHintBlank = (blank: { kind?: string; focus?: string; base?: string }): boolean => {
  if (blank.focus === LETTER_HINT_FOCUS || blank.focus === 'letter-hint') return true
  if (blank.kind === 'type' && typeof blank.base === 'string' && /^[A-Za-z]{1,3}_/.test(blank.base)) return true
  return false
}

/**
 * Grade a letter-hint blank on letters only. The mask drops hyphens, spaces and
 * apostrophes, so "in-person" shows as "inp _ _ _ _ _" and the learner types "erson".
 * Comparing with the hyphen kept would mark it wrong every time.
 */
export const matchesLetterHintAnswer = (value: string, answers: string[]): boolean => {
  const given = lettersOnly(value).toLowerCase()
  if (!given) return false
  return answers.some((answer) => lettersOnly(answer).toLowerCase() === given)
}

/** Generic Task 2 vocab-MCQ filler — not a real meaning, so keep looking past it. */
const THAI_GLOSS_PLACEHOLDER = 'เลือกคำศัพท์ที่เหมาะกับบริบทประโยค'

/** Inflected forms the data may use that the gloss maps key under a base form. */
const glossStems = (key: string): string[] => {
  const stems: string[] = []
  const add = (s: string) => {
    if (s.length >= 3 && !stems.includes(s)) stems.push(s)
  }
  if (key.endsWith('ies')) add(`${key.slice(0, -3)}y`)
  if (key.endsWith('es')) add(key.slice(0, -2))
  if (key.endsWith('s')) add(key.slice(0, -1))
  if (key.endsWith('ied')) add(`${key.slice(0, -3)}y`)
  if (key.endsWith('ed')) {
    add(key.slice(0, -2))
    add(key.slice(0, -1))
    add(key.slice(0, -3))
  }
  if (key.endsWith('ing')) {
    add(key.slice(0, -3))
    add(`${key.slice(0, -3)}e`)
    add(key.slice(0, -4))
  }
  if (key.endsWith('ly')) add(key.slice(0, -2))
  if (key.endsWith('ily')) add(`${key.slice(0, -3)}y`)
  if (key.endsWith('er')) add(key.slice(0, -2))
  if (key.endsWith('est')) add(key.slice(0, -3))
  return stems
}

const lookupGloss = (key: string): string =>
  WRITING_THAI_GLOSS_EXTRA[key] || GENERAL_TASK1_THAI_GLOSS[key] || COMMON_THAI_GLOSS[key] || ''

/**
 * Prefer explicit thaiMeaning, else pull from explain text, else the gloss maps,
 * else the same lookup on a de-inflected stem. Returns '' only if nothing matches.
 */
export const resolveThaiMeaning = (word: string, thaiMeaning?: string, explain?: string): string => {
  const explicit = thaiMeaning?.trim()
  if (explicit && explicit !== THAI_GLOSS_PLACEHOLDER) return explicit
  const fromExplain = explain?.match(/ความหมาย:\s*([^\n]+)/)?.[1]?.trim()
  if (fromExplain && fromExplain !== THAI_GLOSS_PLACEHOLDER) return fromExplain
  // Same word however it is written in the blank: "First of all," · "I’m" · "Earth's" · "drivers'".
  const written = word.trim().toLowerCase().replace(/[‘’]/g, "'")
  // Drop trailing punctuation unless the answer IS punctuation ("," / ";" blanks).
  const key = written.replace(/[\s,.;:!?]+$/, '') || written
  const keys = [key]
  const possessive = key.match(/^(.+?)(?:'s|s')$/)
  if (possessive) keys.push(possessive[1], key.endsWith("s'") ? key.slice(0, -1) : possessive[1])
  for (const candidate of keys) {
    const direct = lookupGloss(candidate)
    if (direct) return direct
  }
  for (const candidate of keys) {
    for (const stem of glossStems(candidate)) {
      const hit = lookupGloss(stem)
      if (hit) return hit
    }
  }
  // Hyphenated compounds: fall back to the head word (e.g. "state-funded" → "funded").
  if (key.includes('-')) {
    for (const part of key.split('-')) {
      const hit = lookupGloss(part)
      if (hit) return hit
    }
  }
  return explicit || ''
}

const COMMON_THAI_GLOSS: Record<string, string> = {
  increased: 'เพิ่มขึ้น',
  decreased: 'ลดลง',
  declined: 'ลดลง',
  rose: 'เพิ่มขึ้น',
  fell: 'ลดลง',
  remaining: 'ที่ยังคงเหลือ',
  respectively: 'ตามลำดับ',
  significantly: 'อย่างมีนัยสำคัญ',
  dramatically: 'อย่างมาก / อย่างน่าทึ่ง',
  steadily: 'อย่างสม่ำเสมอ',
  gradually: 'อย่างค่อยเป็นค่อยไป',
  proportion: 'สัดส่วน',
  percentage: 'เปอร์เซ็นต์',
  overall: 'โดยรวม',
  peaking: 'ขึ้นถึงจุดสูงสุด',
  reaching: 'ไปถึง',
  followed: 'ตามด้วย',
  compared: 'เมื่อเปรียบเทียบ',
  fluctuation: 'ความผันผวน',
  fluctuated: 'ผันผวน',
  motivation: 'แรงจูงใจ',
  flexible: 'ยืดหยุ่น',
  flexibility: 'ความยืดหยุ่น',
  unreliable: 'ไม่น่าเชื่อถือ / ไม่แน่นอน',
  reliable: 'น่าเชื่อถือ',
  congestion: 'ความแออัด / การจราจรติดขัด',
  considerably: 'อย่างมาก',
  substantially: 'อย่างมาก / อย่างมีนัย',
  affordable: 'ราคาไม่แพง / จ่ายไหว',
  efficient: 'มีประสิทธิภาพ',
  extensive: 'กว้างขวาง / ครอบคลุม',
  limited: 'จำกัด',
  worsening: 'ที่แย่ลง',
  responsibility: 'ความรับผิดชอบ',
  independent: 'เป็นอิสระ',
  independence: 'ความเป็นอิสระ',
  community: 'ชุมชน',
  practical: 'เชิงปฏิบัติ',
  significant: 'สำคัญ / มีนัยสำคัญ'
}

type ExplainInput = {
  answer: string
  focus?: string
  userAnswer?: string
  thaiMeaning?: string
  authoredExplain?: string
}

/** Add lines to an explanation, skipping empty lines and lines it already has (explains get rebuilt at answer time). */
const joinExplain = (base: string, extras: string[]): string => {
  let out = base.trim()
  for (const extra of extras) {
    const line = extra.trim()
    if (!line || out.includes(line)) continue
    out = out ? `${out}\n${line}` : line
  }
  return out
}

/** Letters of `answer` the student left out, and letters they added (longest-common-subsequence diff). */
const letterDiff = (answer: string, typed: string): { missing: string[]; extra: string[] } => {
  const a = [...answer]
  const b = [...typed]
  const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
  }
  const missing: string[] = []
  const extra: string[] = []
  let i = 0
  let j = 0
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      missing.push(a[i++])
    } else {
      extra.push(b[j++])
    }
  }
  while (i < a.length) missing.push(a[i++])
  while (j < b.length) extra.push(b[j++])
  return { missing, extra }
}

/** What exactly went wrong in the student's answer — e.g. petro-powered → ขาดตัว "l". */
export const wrongAnswerNoteTh = (answer: string, userAnswer?: string): string => {
  const typed = userAnswer?.trim() || ''
  if (!typed || typed.toLowerCase() === answer.trim().toLowerCase()) return ''
  const lowerAnswer = answer.trim().toLowerCase()
  const lowerTyped = typed.toLowerCase()
  if (lowerAnswer.startsWith(lowerTyped) && lowerAnswer.length - lowerTyped.length <= 4) {
    return `นักเรียนพิมพ์ "${typed}" — ขาด "-${lowerAnswer.slice(lowerTyped.length)}" ท้ายคำ → ที่ถูกคือ "${answer}"`
  }
  const { missing, extra } = letterDiff(lowerAnswer, lowerTyped)
  const close = missing.length + extra.length <= 3 && missing.length + extra.length < answer.trim().length / 2
  if (!close) return `นักเรียนตอบ "${typed}" — คำที่ถูกคือ "${answer}"`
  const quote = (chars: string[]) => chars.map((c) => `"${c === ' ' ? 'เว้นวรรค' : c}"`).join(' ')
  const bits = [
    missing.length ? `ขาดตัว ${quote(missing)}` : '',
    extra.length ? `เกินตัว ${quote(extra)}` : ''
  ].filter(Boolean)
  return `นักเรียนพิมพ์ "${typed}" — สะกดผิด ${bits.join(', ')} → ที่ถูกคือ "${answer}"`
}

const partOfSpeechTh = (word: string): string => {
  const w = word.toLowerCase()
  if (/ly$/.test(w)) return 'adverb'
  if (/(?:tion|sion|ment|ness|ity|ance|ence|ship)s?$/.test(w)) return 'คำนาม'
  if (/(?:ous|ful|ive|able|ible|al|ic|less)$/.test(w)) return 'adjective'
  return ''
}

const escapeForRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const hasWholeWord = (text: string, word: string) =>
  new RegExp(`(^|[^a-z])${escapeForRegExp(word.toLowerCase())}($|[^a-z])`).test(text.toLowerCase())
const sharedPrefixLength = (a: string, b: string) => {
  let n = 0
  while (n < a.length && n < b.length && a[n] === b[n]) n++
  return n
}

/**
 * Why THIS word, told from the question itself (teacher's rule):
 * - the question already uses it → a normal word, no synonym needed, the score comes from grammar;
 * - it is written on the chart → use it as it is;
 * - the question uses another form of it → same word, different form;
 * - otherwise it is our own describing word.
 */
export const promptContextNoteTh = (
  answer: string,
  context: { promptText: string; chartWords?: string[]; task: 1 | 2 }
): string => {
  const word = answer.trim()
  const lower = word.toLowerCase()
  if (!word || !context.promptText.trim()) return ''
  if (hasWholeWord(context.promptText, lower)) {
    return [
      `โจทย์ใช้คำว่า "${word}" อยู่แล้ว เป็นคำธรรมดา ไม่ต้องหา synonym (คำพ้องความหมาย) — ใช้คำเดิมจากโจทย์ได้เลย`,
      'ข้อนี้เราเพิ่มคะแนนด้วยการเปลี่ยนโครงสร้างประโยค (grammar) แทน ถ้าไม่แน่ใจ ไม่ต้องลองคำศัพท์ใหม่ — นี่คือทางลัดสู่ Band 7'
    ].join('\n')
  }
  if ((context.chartWords || []).some((label) => hasWholeWord(label, lower))) {
    return `"${word}" เป็นชื่อที่เขียนอยู่ในกราฟ — ใช้ตามกราฟได้เลย ไม่ต้องเปลี่ยนคำ`
  }
  // Taught Introduction paraphrase: the question "shows", our sentence "compares".
  if (/^compares?$/.test(lower) && /\bshows?\b/i.test(context.promptText)) {
    return `โจทย์ใช้คำว่า "shows" — ใน Introduction เราเปลี่ยนเป็น "${word}" ทุกครั้ง (กราฟเดียว → compares · หลายกราฟ → compare)`
  }
  const pos = partOfSpeechTh(word)
  const promptWords = [...new Set(context.promptText.toLowerCase().match(/[a-z][a-z-]{3,}/g) || [])]
  const family = promptWords.find(
    (candidate) =>
      candidate !== lower &&
      sharedPrefixLength(candidate, lower) >= Math.max(4, Math.min(candidate.length, lower.length) - 2)
  )
  if (family) {
    return `โจทย์ใช้คำว่า "${family}" — ตรงนี้ใช้รูป "${word}"${pos ? ` (${pos})` : ''} ให้เข้ากับตำแหน่งในประโยค เป็นคำเดิมจากโจทย์ แค่เปลี่ยนรูปคำ ไม่ต้องหาคำใหม่`
  }
  return `"${word}" ไม่มีในโจทย์ — เป็นคำที่เราใช้${context.task === 1 ? 'บรรยายกราฟ' : 'เขียนเรียงความเรื่องนี้'}${pos ? ` (${pos})` : ''}`
}

type ExerciseWithBlanks = {
  steps: { segments: Array<{ kind: string; blank?: { focus?: string; explain?: string; answers?: string[]; answer?: unknown } }> }[]
}

/** Put the question-based "why this word" line first on every letter-hint blank. */
export const addPromptContextToExplains = <E extends ExerciseWithBlanks>(
  exercise: E,
  context: { promptText: string; chartWords?: string[]; task: 1 | 2 }
): E => ({
  ...exercise,
  steps: exercise.steps.map((step) => ({
    ...step,
    segments: step.segments.map((segment) => {
      const blank = segment.kind === 'blank' ? segment.blank : undefined
      if (!blank || blank.focus !== LETTER_HINT_FOCUS) return segment
      const answer = blank.answers?.[0] ?? (typeof blank.answer === 'string' ? blank.answer : '')
      const note = promptContextNoteTh(answer, context)
      if (!note) return segment
      return { ...segment, blank: { ...blank, explain: joinExplain(note, [blank.explain || '']) } }
    })
  }))
})

const pastSimpleHint = (answer: string) => {
  const lower = answer.toLowerCase()
  if (/ed$/i.test(lower)) {
    return `Past simple (กริยาช่อง 2) โครงสร้างคือ V + -ed สำหรับกริยาปกติ เช่น work → worked, increase → increased — คำตอบที่ถูกคือ "${answer}"`
  }
  return `Past simple (กริยาช่อง 2) — กริยานี้เป็นรูปไม่ปกติ (irregular) ไม่เติม -ed ตรง ๆ ต้องจำรูป เช่น go→went, rise→rose, fall→fell — คำตอบที่ถูกคือ "${answer}"`
}

const presentPerfectHint = (answer: string) =>
  `Present perfect โครงสร้างคือ have/has + V3 (past participle) เช่น has increased, have risen — คำตอบที่ถูกคือ "${answer}"`

const continuousHint = (answer: string) =>
  `รูป continuous / V-ing โครงสร้างคือ be + V-ing หรือใช้ V-ing เป็น adjective/gerund เช่น is rising, peaking at — คำตอบที่ถูกคือ "${answer}"`

const pluralHint = (answer: string) => {
  const lower = answer.toLowerCase()
  if (/ies$/i.test(lower)) {
    return `พหูพจน์: คำนามที่ลงท้ายด้วยพยัญชนะ + y ให้เปลี่ยน y เป็น ies เช่น city → cities — คำตอบที่ถูกคือ "${answer}"`
  }
  if (/es$/i.test(lower)) {
    return `พหูพจน์: คำนามที่ลงท้ายด้วย -s/-sh/-ch/-x/-o มักเติม -es เช่น box → boxes — คำตอบที่ถูกคือ "${answer}"`
  }
  if (/s$/i.test(lower)) {
    return `พหูพจน์: คำนามนับได้ทั่วไป เติม -s เช่น student → students — คำตอบที่ถูกคือ "${answer}"`
  }
  return `ดูจำนวนในประโยค (many/these/several → พหูพจน์; a/an/each → เอกพจน์) — คำตอบที่ถูกคือ "${answer}"`
}

const articleHint = (answer: string) => {
  if (answer === 'a' || answer === 'an') {
    return `คำนำหน้าไม่ชี้เฉพาะ: ใช้ a หน้าพยัญชนะเสียง และ an หน้าสระเสียง (a university / an hour) — คำตอบที่ถูกคือ "${answer}"`
  }
  if (answer === 'the') {
    return `ใช้ the เมื่อเจาะจงสิ่งที่รู้กันแล้วหรือพูดถึงไปแล้วในประโยค/กราฟ — คำตอบที่ถูกคือ "the"`
  }
  return `บางตำแหน่งไม่ต้องใส่ article (นามทั่วไปพหูพจน์ / นามนับไม่ได้) — คำตอบที่ถูกคือ "${answer || '(ไม่ใส่)'}"`
}

const adverbHint = (answer: string) =>
  `ต้องการ adverb ขยายกริยา/คุณศัพท์/ทั้งประโยค มักลงท้าย -ly เช่น significantly, dramatically — อย่าเลือก adjective รูปเดิม — คำตอบที่ถูกคือ "${answer}"`

const adjectiveHint = (answer: string) =>
  `ต้องการ adjective ขยายคำนาม หรือหลัง linking verb (is/was/remain + adj) — อย่าเลือก noun/adverb — คำตอบที่ถูกคือ "${answer}"`


/**
 * Detailed Thai explanation for a wrong blank — not a generic "ลองใหม่".
 * Prefers authored explain when it already looks specific, then enriches with structure notes.
 */
export const buildDetailedThaiExplain = ({
  answer,
  focus = '',
  userAnswer,
  thaiMeaning,
  authoredExplain
}: ExplainInput): string => {
  const authored = (authoredExplain || '').trim()
  const looksGeneric =
    !authored ||
    /ตรวจดูความหมาย|ลองใหม่|ไม่ถูกต้อง|เลือกคำศัพท์\/รูปคำที่เหมาะ/.test(authored)

  if (focus === LETTER_HINT_FOCUS || focus === 'letter-hint' || focus === 'word-choice') {
    // No generic "count the letters" tip: the question-based reason is added by
    // addPromptContextToExplains; here only the meaning, the answer and what the student got wrong.
    return joinExplain(authored && !looksGeneric ? authored : '', [
      thaiMeaning ? `ความหมาย: ${thaiMeaning}` : '',
      `คำที่ถูกคือ "${answer}"`,
      wrongAnswerNoteTh(answer, userAnswer)
    ])
  }

  let structure = ''
  switch (focus) {
    case 'verb-tense': {
      const lower = answer.toLowerCase()
      if (/ed$/i.test(lower) || /went|rose|fell|grew|began|became|took|made|saw|had$/.test(lower)) {
        structure = pastSimpleHint(answer)
      } else if (/ing$/i.test(lower)) {
        structure = continuousHint(answer)
      } else if (/en$|ne$|wn$|ught$/.test(lower)) {
        structure = presentPerfectHint(answer)
      } else {
        structure = `เช็ครูปกริยาให้ตรง tense ในประโยค (past = V2/-ed, perfect = have/has+V3, modal/to = base form) — คำตอบที่ถูกคือ "${answer}"`
      }
      break
    }
    case 'plural':
      structure = pluralHint(answer)
      break
    case 'article':
      structure = articleHint(answer)
      break
    case 'adverb':
    case 'degree-adverb':
      structure = adverbHint(answer)
      break
    case 'adjective':
      structure = adjectiveHint(answer)
      break
    case 'participle':
    case 'ving-clause':
      structure = continuousHint(answer)
      break
    case 'v3-clause':
      structure = `Passive / V3 clause โครงสร้างคือ be + V3 หรือ V3 ทำหน้าที่ขยายนาม (past participle) เช่น followed by, compared with — คำตอบที่ถูกคือ "${answer}"`
      break
    case 'transition':
      structure = `คำเชื่อมต้องตรงความสัมพันธ์ของประโยค (ขัดแย้ง / ยกตัวอย่าง / ผลลัพธ์ / เสริม) — คำตอบที่ถูกคือ "${answer}"`
      break
    case 'paraphrase':
      structure = `ต้องถอดความให้ความหมายเดิม แต่ใช้คำคนละชุดกับโจทย์ — คำตอบที่ถูกคือ "${answer}"`
      break
    case 'trend-phrase':
      structure = `วลีแนวโน้มกราฟต้องเข้าคู่กับทิศทางข้อมูล (เพิ่มขึ้น/ลดลง/คงที่) และไวยากรณ์รอบ ๆ — คำตอบที่ถูกคือ "${answer}"`
      break
    case 'referencing':
      structure = `คำอ้างอิง (this/that/these/those/that of) ต้องชี้ไปยังนามที่ถูกต้องและตรงจำนวน — คำตอบที่ถูกคือ "${answer}"`
      break
    default:
      structure = `คำตอบที่ถูกคือ "${answer}" — อ่านทั้งประโยคแล้วเลือก/สะกดให้ตรงชนิดคำและความหมาย`
  }

  if (authored && !looksGeneric) {
    return joinExplain(authored, [structure])
  }
  return structure
}
