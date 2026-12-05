// "ทำไมได้ band นี้" as one table (new Speaking journey, admin-only until released).
//
// The owner picked the table from real long reports (Dec 2026): one row per skill with
// ทำได้แล้ว / ดึงคะแนนลง / ขั้นต่อไปต้อง, a "แก้ประโยคเดียว ได้ 3 ด้าน" box on top, then 5–6
// sentences to say again. Five rules keep long answers short:
//   1. Count, don't list: a number, the types and one example. Every mistake stays open above.
//   2. Each mistake counted once, under one skill (wrong word → Vocabulary, repeats → Fluency).
//   3. Quotes cut to the words that matter (about 8 words).
//   4. The same sentence fixed by several skills shows once, tagged with each skill.
//   5. Real numbers only: our own word and mistake counts, never the grader's "4–5 mistakes".
// Pure, so scripts/validate-speaking-journey-v2.ts can test it. (Not named speakingScoreTable.ts:
// macOS would mix it up with SpeakingScoreTable.tsx.)

import { bandTipsFor } from './speakingBandTips'
import { cleanTickEvidence, isErrorAllowanceTick, normalizeQuote, type ReportMistake } from './speakingReportLayout'

export type ScoreSkillKey = 'grammar' | 'lexical' | 'fluency'
export type ScoreSkillLabel = 'Grammar' | 'Vocabulary' | 'Fluency'

type TickLike = { requirement: string; isMet: boolean; evidence?: string[] }
type ChecklistLike = {
  requirement?: string
  quote?: string
  fix?: string
  originalText?: string
  improvedText?: string
  isPersonalized?: boolean
}
export type ScoreComponentLike = {
  band: number
  requiredTicks?: TickLike[]
  plusOneChecklist?: ChecklistLike[]
  plusOnePlan?: Array<{ quote: string; fix: string }>
}

export type ScoreTableRow = {
  key: ScoreSkillKey
  label: ScoreSkillLabel
  band: number
  nextBand: number
  focus: boolean
  done: Array<{ text: string; quote?: string }>
  down: {
    lines: string[]
    chips: Array<{ label: string; count: number }>
    example?: { said: string; say: string }
    quotes?: string[]
  }
  next: { title: string; point?: string } | null
}

export type ScoreTableSentence = { said: string; say: string; skills: ScoreSkillLabel[] }

export type ScoreTable = {
  overallBand: number
  /** "Grammar 6.5 + Vocabulary 6.5 + Fluency 6.5 = 19.5 ÷ 3 = 6.5", or '' when it doesn't add up. */
  equation: string
  nextBand: number
  rows: ScoreTableRow[]
  sentences: ScoreTableSentence[]
  /** The first sentence that fixes 2+ skills at once. */
  multiFix: ScoreTableSentence | null
  words: number
  questions: number
}

const SKILLS: Array<[ScoreSkillKey, ScoreSkillLabel]> = [
  ['grammar', 'Grammar'],
  ['lexical', 'Vocabulary'],
  ['fluency', 'Fluency']
]

/** Short chip names for the 13 mistake types. */
const CHIP_LABELS: Record<string, string> = {
  article: 'a / an / the',
  plural: '-s',
  preposition: 'in / on / at',
  'missing-word': 'ขาดคำ',
  tense: 'tense',
  'subject-verb': 'กริยาเติม s',
  'verb-pattern': '-ing / to',
  'sentence-structure': 'เชื่อมประโยค',
  'word-form': 'ชนิดคำ',
  'word-order': 'ลำดับคำ',
  pronoun: 'he / she / it',
  other: 'อื่น ๆ'
}

const formatBand = (band: number) => (Number.isInteger(band) ? String(band) : band.toFixed(1))

/** Cut a quote to about `max` words. */
export const shortQuote = (text: string, max = 8) => {
  const parts = String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
  return parts.length > max ? `${parts.slice(0, max).join(' ')} …` : parts.join(' ')
}

/** Cut a pair to the part that changed, so "said → say" fits in a table cell. */
export const shortPair = (said: string, say: string, max = 8) => {
  const a = String(said || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean)
  const b = String(say || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean)
  if (a.length <= max && b.length <= max) return { said: a.join(' '), say: b.join(' ') }
  const same = (x: string, y: string) => normalizeQuote(x) === normalizeQuote(y)
  let start = 0
  while (start < a.length && start < b.length && same(a[start], b[start])) start += 1
  let endA = a.length - 1
  let endB = b.length - 1
  while (endA > start && endB > start && same(a[endA], b[endB])) {
    endA -= 1
    endB -= 1
  }
  const from = Math.max(0, start - 2)
  const cut = (list: string[], end: number) => {
    const piece = list.slice(from, Math.min(list.length, end + 3))
    const trimmed = piece.length > max + 2 ? piece.slice(0, max + 2) : piece
    return `${from > 0 ? '… ' : ''}${trimmed.join(' ')}${from + trimmed.length < list.length ? ' …' : ''}`
  }
  return { said: cut(a, endA), say: cut(b, endB) }
}

/** "band7" for 7, "band65" for 6.5 (the keys of SPEAKING_BAND_TIPS). */
export const bandTipKey = (band: number) => `band${String(band).replace('.', '')}`

/** Overall band from the three skills, rounded the IELTS way (to the nearest 0.5). */
export const roundBand = (value: number) => Math.round(value * 2) / 2

const FILLERS = new Set(['uh', 'um', 'uhm', 'erm', 'er', 'ah', 'hmm', 'mm'])
/** Words people double on purpose ("very very", "bye bye"). */
const LEGIT_DOUBLES = new Set(['very', 'so', 'bye', 'no', 'had', 'that', 'really', 'more', 'many', 'much', 'far', 'again'])

/** Words said twice in a row or cut off and restarted ("during during", "near nearby"). */
export const findRepeats = (answers: string[]) => {
  const quotes: string[] = []
  let count = 0
  for (const answer of answers) {
    const tokens = String(answer || '')
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .split(/\s+/)
      .map((token) => token.replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, ''))
      .filter((token) => token && !FILLERS.has(token))
    for (let index = 1; index < tokens.length; index += 1) {
      const before = tokens[index - 1]
      const word = tokens[index]
      const doubled = before === word && !LEGIT_DOUBLES.has(word) && !/^\d+$/.test(word)
      const restarted = before !== word && before.length >= 2 && word.length > before.length && word.startsWith(before) && !["'s", 's'].includes(word.slice(before.length))
      if (doubled || restarted) {
        count += 1
        if (quotes.length < 2) quotes.push(`${before} ${word}`)
      }
    }
  }
  return { count, quotes }
}

const countWords = (answers: string[]) =>
  answers.reduce(
    (sum, answer) =>
      sum +
      String(answer || '')
        .split(/\s+/)
        .filter((token) => /[a-z0-9]/i.test(token) && !FILLERS.has(token.toLowerCase().replace(/[^a-z]/g, ''))).length,
    0
  )

/** Ticks that state a word count ("180–199 words") are often wrong; we say our own count. */
const mentionsWordCount = (text: string) => /\d+\s*(?:[-–]\s*\d+\s*)?(?:คำ|words?)\b/i.test(String(text || ''))

export function buildScoreTable({
  componentReports,
  overallBand,
  nextBand,
  grammarMistakes,
  vocabSuggestions,
  answers,
  rawAnswers
}: {
  componentReports: Partial<Record<ScoreSkillKey, ScoreComponentLike | undefined>>
  overallBand: number
  nextBand: number
  /** Every grammar mistake, already de-duplicated (word-choice ones count under Vocabulary). */
  grammarMistakes: ReportMistake[]
  vocabSuggestions: Array<{ sourcePhrase: string; replacement: string }>
  /** Clean answers (one per question): words and questions are counted from these. */
  answers: string[]
  /** Raw speech, when kept: repeats are found here, since the clean text drops some. */
  rawAnswers?: string[]
}): ScoreTable | null {
  const present = SKILLS.filter(([key]) => componentReports[key] && Number.isFinite(Number(componentReports[key]?.band)))
  if (!present.length) return null

  const bands = present.map(([key]) => Number(componentReports[key]!.band))
  const lowest = Math.min(...bands)
  const sum = bands.reduce((total, band) => total + band, 0)
  const average = sum / bands.length
  const equation =
    present.length === 3 && roundBand(average) === overallBand
      ? `${present.map(([key, label]) => `${label} ${formatBand(Number(componentReports[key]!.band))}`).join(' + ')} = ${formatBand(sum)} ÷ 3 = ${
          average === overallBand ? formatBand(overallBand) : `${average.toFixed(2)} → ปัดเป็น ${formatBand(overallBand)}`
        }`
      : ''

  const tips = bandTipsFor(bandTipKey(nextBand))
  const allMistakes = grammarMistakes
  const words = countWords(answers)
  const questions = answers.filter((answer) => String(answer || '').trim()).length
  const repeats = findRepeats(rawAnswers && rawAnswers.some((text) => String(text || '').trim()) ? rawAnswers : answers)

  const rows: ScoreTableRow[] = present.map(([key, label]) => {
    const report = componentReports[key]!
    const band = Number(report.band)
    const ticks = Array.isArray(report.requiredTicks) ? report.requiredTicks : []

    // ✓ ทำได้แล้ว: met ticks, never a tick about "allowed mistakes", never a quote that is a mistake.
    const done: ScoreTableRow['done'] = ticks
      .filter((tick) => tick.isMet && !isErrorAllowanceTick(tick.requirement) && !mentionsWordCount(tick.requirement))
      .slice(0, 3)
      .map((tick) => {
        const quote = cleanTickEvidence(Array.isArray(tick.evidence) ? tick.evidence : [], allMistakes)[0]
        return { text: tick.requirement, ...(quote ? { quote: shortQuote(quote) } : {}) }
      })
    if (key === 'fluency' && words > 0) done.unshift({ text: `ตอบ ${questions} ข้อ · ยาว ${words} คำ` })

    // ✗ ดึงคะแนนลง: our own counts. Unmet ticks that describe a problem join here too.
    const unmet = ticks
      .filter((tick) => !tick.isMet && !isErrorAllowanceTick(tick.requirement) && !mentionsWordCount(tick.requirement))
      .slice(0, 2)
      .map((tick) => `ยังไม่ถึง: ${tick.requirement}`)
    const down: ScoreTableRow['down'] = { lines: [], chips: [] }
    if (key === 'grammar') {
      const grammarOnly = allMistakes.filter((mistake) => mistake.errorType !== 'word-choice')
      if (grammarOnly.length) {
        down.lines.push(`ผิด ${grammarOnly.length} จุด`)
        const counts = new Map<string, number>()
        for (const mistake of grammarOnly) {
          const label = CHIP_LABELS[mistake.errorType || 'other'] || CHIP_LABELS.other
          counts.set(label, (counts.get(label) || 0) + 1)
        }
        down.chips = [...counts.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 4)
          .map(([chip, count]) => ({ label: chip, count }))
        const pick = grammarOnly.find((mistake) => mistake.repeat) || grammarOnly.find((mistake) => mistake.ruleTh) || grammarOnly[0]
        down.example = shortPair(pick.originalText, pick.correctedText)
      } else {
        down.lines.push('ไม่พบจุดผิดไวยากรณ์')
      }
    } else if (key === 'lexical') {
      const wrongWords = allMistakes.filter((mistake) => mistake.errorType === 'word-choice')
      if (wrongWords.length) down.lines.push(`เลือกคำผิด ${wrongWords.length} จุด`)
      if (vocabSuggestions.length) down.lines.push(`คำที่ควรเปลี่ยนให้ดีขึ้น ${vocabSuggestions.length} คำ`)
      const first = wrongWords[0]
        ? { said: wrongWords[0].originalText, say: wrongWords[0].correctedText }
        : vocabSuggestions[0]
          ? { said: vocabSuggestions[0].sourcePhrase, say: vocabSuggestions[0].replacement }
          : null
      if (first) down.example = shortPair(first.said, first.say)
      if (!down.lines.length) down.lines.push('ไม่พบคำที่ใช้ผิด')
    } else {
      if (repeats.count) {
        down.lines.push(`พูดซ้ำ / พูดติด ${repeats.count} จุด`)
        down.quotes = repeats.quotes
      } else {
        down.lines.push('ไม่พบการพูดคำเดิมซ้ำ')
      }
    }
    down.lines.push(...unmet)

    const tip = tips.find((group) => group.skill === label)
    return {
      key,
      label,
      band,
      nextBand,
      focus: band === lowest && bands.some((other) => other !== lowest),
      done,
      down,
      next: tip ? { title: tip.title, ...(tip.points[0] ? { point: tip.points[0] } : {}) } : null
    }
  })

  // Sentences to say again: each one once, tagged with every skill that fixed it, 2+ skills first.
  const byKey = new Map<string, ScoreTableSentence & { order: number }>()
  let order = 0
  for (const [key, label] of present) {
    const report = componentReports[key]!
    const items: ChecklistLike[] =
      Array.isArray(report.plusOneChecklist) && report.plusOneChecklist.length
        ? report.plusOneChecklist
        : (report.plusOnePlan || []).map((plan) => ({ quote: plan.quote, fix: plan.fix }))
    for (const item of items) {
      const said = String(item.originalText || item.quote || '').trim()
      const say = String(item.improvedText || item.fix || '').trim()
      if (item.isPersonalized === false) continue
      const keyText = normalizeQuote(said)
      if (!keyText || !normalizeQuote(say) || keyText === normalizeQuote(say)) continue
      const found = byKey.get(keyText)
      if (found) {
        if (!found.skills.includes(label)) found.skills.push(label)
        continue
      }
      byKey.set(keyText, { said, say, skills: [label], order: order++ })
    }
  }
  const sentences = [...byKey.values()]
    .sort((a, b) => b.skills.length - a.skills.length || a.order - b.order)
    .slice(0, 6)
    .map(({ said, say, skills }) => ({ said, say, skills }))
  const multiFix = sentences.find((sentence) => sentence.skills.length >= 2) || null

  return { overallBand, equation, nextBand, rows, sentences, multiFix, words, questions }
}
