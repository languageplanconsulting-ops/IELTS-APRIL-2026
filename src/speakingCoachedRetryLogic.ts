// ซ้อมแก้ — a coached second try after a Speaking report (logic only, so it can be tested).
//
// Why: in 104 real reports a plain retry of the same topic only took mistakes from 10.2 to
// 8.9. Research on speaking practice points the same way: repeating a task mostly builds
// fluency, while accuracy improves when the learner (1) works on one or two mistake types at a
// time, (2) produces the fix themselves before seeing it, and (3) rehearses without time
// pressure before speaking again. The steps are:
//   1 pick one focus type  2 fix every mistake of that type  3 rehearse the corrected answer
//   4 record the same topic again and compare with the first try.

import {
  groupMistakes,
  normalizeQuote,
  segmentAnswerWithMistakes,
  type MistakeGroup,
  type ReportMistake
} from './speakingReportLayout'

/** Types that are often the speech-to-text mishearing, not the student: never the default focus. */
const WEAK_FOCUS_TYPES = new Set(['other', 'word-choice', 'sentence-structure'])

/**
 * The focus for this round: a repeat type (one the student keeps making) if there is one,
 * otherwise the biggest group. Ties keep the grader's order.
 */
export const pickFocusGroup = (groups: MistakeGroup[], repeatTypes: string[] = []) => {
  const usable = groups.filter((group) => !WEAK_FOCUS_TYPES.has(group.type))
  const pool = usable.length ? usable : groups
  const repeat = pool.find((group) => repeatTypes.includes(group.type))
  return repeat || pool[0] || null
}

export const buildFocusGroups = (mistakes: ReportMistake[]) => groupMistakes(mistakes)

const containsWords = (haystack: string, needle: string) => {
  const hay = ` ${normalizeQuote(haystack)} `
  const ndl = normalizeQuote(needle)
  return ndl.length > 0 && hay.includes(` ${ndl} `)
}

/**
 * Did the student make this fix? Accepts the corrected words exactly, or a longer answer that
 * contains them without the original mistake still in it.
 */
export const isFixCorrect = (value: string, mistake: Pick<ReportMistake, 'originalText' | 'correctedText'>) => {
  const typed = normalizeQuote(value)
  const right = normalizeQuote(mistake.correctedText)
  const wrong = normalizeQuote(mistake.originalText)
  if (!typed || !right) return false
  if (typed === right) return true
  if (!containsWords(typed, right)) return false
  // "went to an exhibition" contains "an exhibition" — fine. But if the corrected words already
  // contain the original ("art class" → "the art class"), the original being there proves nothing.
  if (wrong && containsWords(right, wrong)) return true
  return !containsWords(typed, wrong)
}

/** The sentence of the answer that holds the mistake, so the student sees it in context. */
export const findMistakeSentence = (answers: string[], originalText: string) => {
  const quote = normalizeQuote(originalText)
  if (!quote) return ''
  for (const answer of answers) {
    const sentences = String(answer || '').match(/[^.!?]+[.!?]*/g) || []
    const hit = sentences.find((sentence) => containsWords(sentence, quote))
    if (hit) return hit.trim()
  }
  return ''
}

/** Split a sentence around the mistake so the screen can underline only that part. */
export const splitAroundQuote = (sentence: string, quote: string) => {
  const text = String(sentence || '')
  const needle = String(quote || '').trim().toLowerCase()
  const start = needle ? text.toLowerCase().indexOf(needle) : -1
  if (start < 0) return { before: text, mark: '', after: '' }
  return { before: text.slice(0, start), mark: text.slice(start, start + needle.length), after: text.slice(start + needle.length) }
}

export type CorrectedPiece = { text: string; fixed: boolean }

/** The student's own answer with every fix already in, fixed parts flagged for highlighting. */
export const buildCorrectedAnswer = (answer: string, mistakes: ReportMistake[]): CorrectedPiece[] =>
  segmentAnswerWithMistakes(answer, mistakes).map((segment) =>
    segment.mistake ? { text: segment.mistake.correctedText, fixed: true } : { text: segment.text, fixed: false }
  )

/**
 * Round 2 of the rehearsal: every word longer than 3 letters shrinks to its first letter
 * ("l___"), short words and the fixed parts stay in full. The student has to say the whole
 * answer from memory and the cues.
 */
export const toFirstLetterCue = (pieces: CorrectedPiece[]): CorrectedPiece[] =>
  pieces.map((piece) =>
    piece.fixed
      ? piece
      : {
          fixed: false,
          text: piece.text.replace(/[A-Za-z][A-Za-z']*/g, (word) =>
            word.length <= 3 ? word : `${word[0]}${'_'.repeat(Math.min(word.length - 1, 6))}`
          )
        }
  )

// ── step 4: record again and compare ──────────────────────────────────────────────────────

export type CoachedRetryContext = {
  version: 1
  topicTitle: string
  testMode: string
  focusType: string
  focusLabel: string
  /** Report the student practised from; the comparison never runs against itself. */
  fromReportKey: string
  createdAt: string
  before: {
    total: number
    focusCount: number
    mistakes: Array<{ originalText: string; correctedText: string; type: string }>
  }
}

export const COACHED_RETRY_STORAGE_KEY = 'english-plan-coached-retry:v1'
/** A comparison only makes sense for a retry soon after the practice. */
export const COACHED_RETRY_MAX_AGE_MS = 48 * 60 * 60 * 1000

const hashText = (text: string) => {
  let hash = 5381
  for (let index = 0; index < text.length; index += 1) hash = ((hash << 5) + hash + text.charCodeAt(index)) | 0
  return (hash >>> 0).toString(36)
}

/** Stable id for one report, from its own words. */
export const reportKeyFromAnswers = (answers: string[]) => hashText(normalizeQuote(answers.join(' ')).slice(0, 2000))

export const buildCoachedRetryContext = ({
  topicTitle,
  testMode,
  focus,
  groups,
  fromReportKey,
  now = new Date()
}: {
  topicTitle: string
  testMode: string
  focus: MistakeGroup
  groups: MistakeGroup[]
  fromReportKey: string
  now?: Date
}): CoachedRetryContext => {
  const mistakes = groups.flatMap((group) =>
    group.items.map((item) => ({ originalText: item.originalText, correctedText: item.correctedText, type: group.type }))
  )
  return {
    version: 1,
    topicTitle,
    testMode,
    focusType: focus.type,
    focusLabel: focus.label,
    fromReportKey,
    createdAt: now.toISOString(),
    before: { total: mistakes.length, focusCount: focus.items.length, mistakes }
  }
}

/** "Part 1 - Art" (category) and "Art" (title) name the same topic, so either may be stored. */
export const sameTopicTitle = (left: string, right: string) => {
  const a = normalizeQuote(left)
  const b = normalizeQuote(right)
  if (!a || !b) return false
  return a === b || a.endsWith(` ${b}`) || b.endsWith(` ${a}`)
}

export const isComparableRetry = (
  context: CoachedRetryContext | null,
  report: { topicTitle: string; testMode: string; reportKey: string },
  now = Date.now()
) => {
  if (!context || context.version !== 1) return false
  if (context.fromReportKey === report.reportKey) return false
  if (!sameTopicTitle(context.topicTitle, report.topicTitle)) return false
  if (context.testMode && report.testMode && context.testMode !== report.testMode) return false
  const age = now - new Date(context.createdAt).getTime()
  return Number.isFinite(age) && age >= 0 && age <= COACHED_RETRY_MAX_AGE_MS
}

export type CoachedRetryComparison = {
  beforeTotal: number
  afterTotal: number
  /** Old wrong phrases the student did not say again. */
  notRepeated: number
  /** Old mistakes whose corrected words the student actually said this time. */
  saidRight: number
  focusBefore: number
  focusAfter: number
  /** Mistakes in this try that were not in the first one. */
  newMistakes: number
  passed: boolean
  left: ReportMistake[]
}

/** Two or fewer mistakes left on the same topic counts as a pass (the owner's 10 → 2 goal). */
export const COACHED_RETRY_PASS_MAX = 2

export const compareCoachedRetry = (
  context: CoachedRetryContext,
  currentMistakes: ReportMistake[],
  currentAnswers: string[]
): CoachedRetryComparison => {
  const answerText = currentAnswers.join(' ')
  const groups = groupMistakes(currentMistakes)
  const current = groups.flatMap((group) => group.items.map((item) => ({ ...item, type: group.type })))
  const beforeQuotes = new Set(context.before.mistakes.map((item) => normalizeQuote(item.originalText)))
  const notRepeated = context.before.mistakes.filter((item) => !containsWords(answerText, item.originalText)).length
  const saidRight = context.before.mistakes.filter(
    (item) =>
      containsWords(answerText, item.correctedText) &&
      (!containsWords(answerText, item.originalText) || containsWords(item.correctedText, item.originalText))
  ).length
  const focusAfter = current.filter((item) => item.type === context.focusType).length
  const newMistakes = current.filter((item) => !beforeQuotes.has(normalizeQuote(item.originalText))).length
  return {
    beforeTotal: context.before.total,
    afterTotal: current.length,
    notRepeated,
    saidRight,
    focusBefore: context.before.focusCount,
    focusAfter,
    newMistakes,
    passed: current.length <= COACHED_RETRY_PASS_MAX,
    left: current
  }
}
