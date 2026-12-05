// "Before you start" reminder: the mistake patterns a student keeps repeating in Speaking.
//
// Each student gets one small "mistake profile" file (one line per saved report: which of the 25
// patterns it had, plus a few of the student's own wrong → right sentences). It is written when a
// report is saved and built once from old reports the first time it is needed, so showing the
// reminder costs one small storage read and no AI call.
//
// Pure functions only — tested by scripts/validate-speaking-mistakes.ts.

import { SPEAKING_MISTAKE_PATTERNS, SPEAKING_REMINDER_TYPES, tagSpeakingMistakePattern } from './speakingMistakePatterns.mjs'
import { cleanSpeechTranscript } from './speakingMistakeQuality.mjs'
import { matchSpeakingMistakeRule, speakingMistakeRuleById } from './speakingMistakeRules.mjs'

/**
 * Bump when the pattern tagger or the rules change, so stored profiles are rebuilt from the reports.
 * 2 (Dec 2026): each report line also keeps its rules ("because-of", "pair:famous-for" …).
 */
export const MISTAKE_PROFILE_VERSION = 2
/** Profile keeps this many reports (newest first). */
export const MISTAKE_PROFILE_MAX_REPORTS = 40
/** Only the newest reports keep example sentences; older ones keep counts only. */
export const MISTAKE_PROFILE_EXAMPLE_REPORTS = 10
const EXAMPLES_PER_REPORT = 6
const RULE_EXAMPLES_PER_REPORT = 10
const MAX_EXAMPLE_LENGTH = 120

/** The reminder looks at this many recent tests. */
export const REMINDER_WINDOW = 10
/** A mistake type is a "repeat" when it shows up in at least this many of those tests. */
export const REMINDER_MIN_TESTS = 2
export const REMINDER_MAX_TOP = 3
export const REMINDER_MAX_LAST_TEST = 3

const clip = (value) => {
  const text = cleanSpeechTranscript(String(value || ''))
    .replace(/\s+/g, ' ')
    // "when when the" → "when the": a slip the learner fixed while speaking.
    .replace(/\b([A-Za-z']+)( \1\b)+/gi, '$1')
    .trim()
  return text.length > MAX_EXAMPLE_LENGTH ? '' : text
}

/** Readable on a phone: short sentences first. */
const SHORT_EXAMPLE = 60
const isCoachable = (pattern) => SPEAKING_MISTAKE_PATTERNS[pattern] && SPEAKING_MISTAKE_PATTERNS[pattern].coachable !== false

/**
 * One profile line from one saved report. `mistakes` = report.componentReports.grammar.grammarMistakes.
 * Uses the `pattern` the grader saved when present, otherwise tags the mistake now.
 */
export const buildProfileEntry = ({ id, createdAt, testMode, topicTitle, mistakes }) => {
  const patterns = {}
  const examples = []
  const seenExample = new Set()
  const rules = {}
  const ruleExamples = new Map()
  for (const mistake of Array.isArray(mistakes) ? mistakes : []) {
    // Rules are found from the words again (not the saved ruleId), so old reports count too.
    const rule = matchSpeakingMistakeRule(mistake || {})
    if (rule) {
      rules[rule.id] = (rules[rule.id] || 0) + 1
      const ruleOriginal = clip(mistake?.originalText)
      const ruleCorrected = clip(mistake?.correctedText)
      const current = ruleExamples.get(rule.id)
      if (ruleOriginal && ruleCorrected && (!current || ruleOriginal.length < current.originalText.length)) {
        ruleExamples.set(rule.id, { rule: rule.id, originalText: ruleOriginal, correctedText: ruleCorrected })
      }
    }
    const pattern =
      mistake?.pattern && SPEAKING_MISTAKE_PATTERNS[mistake.pattern]
        ? mistake.pattern
        : tagSpeakingMistakePattern(mistake || {})
    if (!pattern) continue
    patterns[pattern] = (patterns[pattern] || 0) + 1
    const originalText = clip(mistake?.originalText)
    const correctedText = clip(mistake?.correctedText)
    const key = originalText.toLowerCase()
    if (originalText && correctedText && !seenExample.has(key) && examples.length < EXAMPLES_PER_REPORT * 3) {
      seenExample.add(key)
      examples.push({ pattern, originalText, correctedText })
    }
  }
  // Prefer one example per pattern, shortest first (easiest to read on a phone).
  const byPattern = new Map()
  for (const example of examples.sort((a, b) => a.originalText.length - b.originalText.length)) {
    if (!byPattern.has(example.pattern)) byPattern.set(example.pattern, example)
  }
  const picked = [...byPattern.values()]
    .sort((a, b) => (patterns[b.pattern] || 0) - (patterns[a.pattern] || 0))
    .slice(0, EXAMPLES_PER_REPORT)
  return {
    id: String(id || ''),
    createdAt: String(createdAt || ''),
    testMode: String(testMode || ''),
    topicTitle: String(topicTitle || '').slice(0, 120),
    patterns,
    examples: picked,
    rules,
    ruleExamples: [...ruleExamples.values()]
      .sort((a, b) => (rules[b.rule] || 0) - (rules[a.rule] || 0) || a.originalText.length - b.originalText.length)
      .slice(0, RULE_EXAMPLES_PER_REPORT),
    // Same answer saved twice (double submit) must count once.
    fingerprint: Object.keys(patterns).length
      ? examples.map((example) => example.originalText.toLowerCase()).sort().join('|').slice(0, 400)
      : ''
  }
}

const emptyProfile = () => ({ version: MISTAKE_PROFILE_VERSION, reports: [] })

/** Add entries (any order) to a profile: newest first, no duplicate saves, capped. */
export const mergeProfileEntries = (profile, entries) => {
  const base = profile && profile.version === MISTAKE_PROFILE_VERSION && Array.isArray(profile.reports) ? profile : emptyProfile()
  const all = [...(Array.isArray(entries) ? entries : []), ...base.reports]
    .filter((entry) => entry && entry.id)
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
  const seenIds = new Set()
  const seenFingerprints = new Set()
  const reports = []
  for (const entry of all) {
    if (seenIds.has(entry.id)) continue
    seenIds.add(entry.id)
    if (entry.fingerprint) {
      if (seenFingerprints.has(entry.fingerprint)) continue
      seenFingerprints.add(entry.fingerprint)
    }
    reports.push(entry)
    if (reports.length >= MISTAKE_PROFILE_MAX_REPORTS) break
  }
  return {
    version: MISTAKE_PROFILE_VERSION,
    updatedAt: new Date().toISOString(),
    reports: reports.map((entry, index) => (index < MISTAKE_PROFILE_EXAMPLE_REPORTS ? entry : { ...entry, examples: [], ruleExamples: [] }))
  }
}

/**
 * "You made this mistake before": for each rule in the new report, the earlier tests that broke
 * the same rule. `profile` must not contain the new report yet (pass its id as `excludeId` to be safe).
 * Returns { [ruleId]: { times, lastAt, lastOriginal, lastCorrected } } — times counts this test too.
 */
export const findRuleRepeats = (profile, ruleIds, { excludeId = '', before = '' } = {}) => {
  const out = {}
  if (!isCurrentProfile(profile)) return out
  const cutoff = before ? new Date(before).getTime() : Infinity
  const earlier = profile.reports.filter(
    (entry) => entry.id !== excludeId && !(new Date(entry.createdAt || 0).getTime() >= cutoff)
  )
  for (const id of new Set((Array.isArray(ruleIds) ? ruleIds : []).filter(Boolean))) {
    const hits = earlier.filter((entry) => entry.rules && entry.rules[id])
    if (!hits.length) continue
    const newest = hits[0]
    const example = hits.map((entry) => (entry.ruleExamples || []).find((item) => item.rule === id)).find(Boolean)
    out[id] = {
      times: hits.length + 1,
      lastAt: newest.createdAt || '',
      lastOriginal: example ? example.originalText : '',
      lastCorrected: example ? example.correctedText : ''
    }
  }
  return out
}

export const isCurrentProfile = (profile) =>
  Boolean(profile && profile.version === MISTAKE_PROFILE_VERSION && Array.isArray(profile.reports))

const describePattern = (pattern) => {
  const info = SPEAKING_MISTAKE_PATTERNS[pattern]
  return { pattern, type: info.type, label: info.label, cue: info.cue, tipTh: info.tipTh }
}

/**
 * What the card shows. null = show nothing (no reports, or no grammar mistakes at all).
 * Counting is by the 10 types (a / an / the, plural -s, tense …); the tip comes from the exact
 * pattern the student makes most inside that type ("you forget a / an").
 * - top: types in ≥2 of the last 10 tests, most tests first (max 3), each with the student's own
 *   sentence — from the last test when it happened there — else the fixed example.
 * - lastTest: the newest test and up to 3 more of the student's own sentences from it.
 */
export const buildMistakeReminder = (profile) => {
  if (!isCurrentProfile(profile) || !profile.reports.length) return null
  const recent = profile.reports.slice(0, REMINDER_WINDOW)
  const last = recent[0]
  const tests = {}
  const times = {}
  const patternTimes = {}
  let any = false
  for (const entry of recent) {
    const typesHere = new Set()
    for (const [pattern, count] of Object.entries(entry.patterns || {})) {
      if (!SPEAKING_MISTAKE_PATTERNS[pattern]) continue
      any = true
      if (!isCoachable(pattern)) continue
      const type = SPEAKING_MISTAKE_PATTERNS[pattern].type
      typesHere.add(type)
      times[type] = (times[type] || 0) + Number(count || 0)
      patternTimes[pattern] = (patternTimes[pattern] || 0) + Number(count || 0)
    }
    for (const type of typesHere) tests[type] = (tests[type] || 0) + 1
  }
  if (!any) return null

  const typeOrder = Object.keys(SPEAKING_REMINDER_TYPES)
  const patternsOf = (type) =>
    Object.keys(patternTimes)
      .filter((pattern) => SPEAKING_MISTAKE_PATTERNS[pattern].type === type)
      .sort((a, b) => patternTimes[b] - patternTimes[a])
  const isShort = (example) => example.originalText.length <= SHORT_EXAMPLE && example.correctedText.length <= SHORT_EXAMPLE
  const lastTypes = new Set(
    Object.keys(last.patterns || {})
      .filter(isCoachable)
      .map((pattern) => SPEAKING_MISTAKE_PATTERNS[pattern].type)
  )

  // The student's own newest short sentence for this type (last test first, because `recent`
  // is newest first); the fixed example of their most common pattern when none is short.
  const ownExample = (type, mainPattern) => {
    const ofType = (entry) =>
      (entry.examples || []).filter(
        (example) => isCoachable(example.pattern) && SPEAKING_MISTAKE_PATTERNS[example.pattern].type === type && isShort(example)
      )
    const own = (hit, fromLastTest) => ({ pattern: hit.pattern, originalText: hit.originalText, correctedText: hit.correctedText, own: true, fromLastTest })
    // 1. Last test: whatever they said there for this type.
    const fromLast = ofType(last)
    if (fromLast.length) return own(fromLast.find((example) => example.pattern === mainPattern) || fromLast[0], true)
    // 2. Earlier tests: their most common slip first, then any.
    const earlier = recent.slice(1).flatMap(ofType)
    const hit = earlier.find((example) => example.pattern === mainPattern) || earlier[0]
    if (hit) return own(hit, false)
    const info = SPEAKING_MISTAKE_PATTERNS[mainPattern]
    return { pattern: mainPattern, originalText: info.wrong, correctedText: info.right, own: false, fromLastTest: false }
  }

  const top = Object.keys(tests)
    .filter((type) => tests[type] >= REMINDER_MIN_TESTS)
    .sort((a, b) => tests[b] - tests[a] || times[b] - times[a] || typeOrder.indexOf(a) - typeOrder.indexOf(b))
    .slice(0, REMINDER_MAX_TOP)
    .map((type) => {
      const mainPattern = patternsOf(type)[0]
      const example = ownExample(type, mainPattern)
      // Tip for the exact slip in the sentence shown, so the rule and the example always match.
      const tipPattern = example.pattern
      return {
        type,
        label: SPEAKING_REMINDER_TYPES[type].label,
        detail: SPEAKING_MISTAKE_PATTERNS[tipPattern].label,
        cue: SPEAKING_MISTAKE_PATTERNS[tipPattern].cue,
        tipTh: SPEAKING_MISTAKE_PATTERNS[tipPattern].tipTh,
        tests: tests[type],
        times: times[type],
        inLastTest: lastTypes.has(type),
        example: { originalText: example.originalText, correctedText: example.correctedText, own: example.own, fromLastTest: example.fromLastTest }
      }
    })

  const topSet = new Set(top.map((item) => item.type))
  // Sentences already shown in the top list are not repeated under "last time".
  const shown = new Set(top.map((item) => item.example.originalText.toLowerCase()))
  const lastItems = [...(last.examples || [])]
    .filter((example) => isCoachable(example.pattern) && isShort(example) && !shown.has(example.originalText.toLowerCase()))
    .sort(
      (a, b) =>
        Number(topSet.has(SPEAKING_MISTAKE_PATTERNS[b.pattern].type)) - Number(topSet.has(SPEAKING_MISTAKE_PATTERNS[a.pattern].type)) ||
        (last.patterns[b.pattern] || 0) - (last.patterns[a.pattern] || 0) ||
        a.originalText.length - b.originalText.length
    )
    .slice(0, REMINDER_MAX_LAST_TEST)
    .map((example) => ({
      ...describePattern(example.pattern),
      originalText: example.originalText,
      correctedText: example.correctedText,
      isRepeat: topSet.has(SPEAKING_MISTAKE_PATTERNS[example.pattern].type)
    }))
  const lastTotal = Object.values(last.patterns || {}).reduce((sum, count) => sum + Number(count || 0), 0)

  // The exact rules broken in 2+ of the recent tests ("because + ประโยค · because of + คำนาม"),
  // most tests first, each with the student's own newest sentence.
  const ruleTests = {}
  const ruleTimes = {}
  for (const entry of recent) {
    for (const [id, count] of Object.entries(entry.rules || {})) {
      ruleTests[id] = (ruleTests[id] || 0) + 1
      ruleTimes[id] = (ruleTimes[id] || 0) + Number(count || 0)
    }
  }
  const rules = Object.keys(ruleTests)
    .filter((id) => ruleTests[id] >= REMINDER_MIN_TESTS && speakingMistakeRuleById(id))
    .sort((a, b) => ruleTests[b] - ruleTests[a] || ruleTimes[b] - ruleTimes[a])
    .slice(0, REMINDER_MAX_TOP)
    .map((id) => {
      const rule = speakingMistakeRuleById(id)
      const own = recent.map((entry) => (entry.ruleExamples || []).find((item) => item.rule === id)).find(Boolean)
      return {
        id,
        ruleTh: rule.ruleTh,
        example: rule.example,
        tests: ruleTests[id],
        times: ruleTimes[id],
        inLastTest: Boolean(last.rules && last.rules[id]),
        own: own ? { originalText: own.originalText, correctedText: own.correctedText } : null
      }
    })

  return {
    testsCounted: recent.length,
    top,
    rules,
    lastTest: {
      createdAt: last.createdAt,
      testMode: last.testMode,
      topicTitle: last.topicTitle,
      mistakeCount: lastTotal,
      items: lastItems
    }
  }
}
