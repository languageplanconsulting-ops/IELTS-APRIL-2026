import { matchSpeakingMistakeRule, speakingMistakeRuleById } from '../server/speakingMistakeRules.mjs'
import type { ReportMistake, ReportMistakeRepeat } from './speakingReportLayout'

// Pure helpers for the rule line on each Speaking mistake (component: SpeakingMistakeRuleLine.tsx).
// New reports carry ruleId / ruleTh / ruleExample / repeat from the server (stamped at grading).
// Older reports (opened from the Notebook) get their rule from the same matcher here; they have
// no repeat information, because repeats are worked out against the student's history.

const THAI_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']

/** "6 ต.ค." ('' for a missing or broken date). */
export const formatThaiShortDate = (iso?: string) => {
  const date = new Date(iso || '')
  if (!iso || !Number.isFinite(date.getTime())) return ''
  return `${date.getDate()} ${THAI_MONTHS[date.getMonth()]}`
}

const cleanRepeat = (repeat: ReportMistakeRepeat | undefined): ReportMistakeRepeat | undefined => {
  const times = Math.round(Number(repeat?.times))
  if (!repeat || !Number.isFinite(times) || times < 2) return undefined
  return {
    times,
    lastAt: String(repeat.lastAt || ''),
    lastOriginal: String(repeat.lastOriginal || ''),
    lastCorrected: String(repeat.lastCorrected || '')
  }
}

/**
 * The mistake with its rule filled in: the server's rule when it knows the id, otherwise the
 * matcher's. `show` false (feature not released to this account) strips every rule field so
 * nothing downstream shows it.
 */
export const withMistakeRule = <T extends ReportMistake>(mistake: T, show: boolean): T => {
  const { ruleId, ruleTh, ruleExample, repeat, ...rest } = mistake
  if (!show) return rest as T
  const known = ruleId ? speakingMistakeRuleById(ruleId) : null
  if (known) {
    return {
      ...rest,
      ruleId: known.id,
      // The server fills word rules in ("ไม่ต้องมี about"); keep its text when it sent one.
      ruleTh: String(ruleTh || '').trim() || known.ruleTh,
      ruleExample: String(ruleExample || '').trim() || known.example,
      ...(cleanRepeat(repeat) ? { repeat: cleanRepeat(repeat) } : {})
    } as T
  }
  const matched = matchSpeakingMistakeRule({
    originalText: mistake.originalText,
    correctedText: mistake.correctedText,
    errorType: mistake.errorType,
    pattern: mistake.pattern || null
  })
  return (matched ? { ...rest, ruleId: matched.id, ruleTh: matched.ruleTh, ruleExample: matched.example } : rest) as T
}

/** Repeated rules first (most repeats on top); everything else keeps the grader's order. */
export const orderRepeatsFirst = <T extends ReportMistake>(mistakes: T[]): T[] =>
  mistakes
    .map((mistake, index) => ({ mistake, index }))
    .sort((left, right) => (right.mistake.repeat?.times || 0) - (left.mistake.repeat?.times || 0) || left.index - right.index)
    .map((item) => item.mistake)
