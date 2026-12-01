// "Before you start" reminder: the mistake patterns a student keeps repeating in Speaking.
//
// Each student gets one small "mistake profile" file (one line per saved report: which of the 25
// patterns it had, plus a few of the student's own wrong → right sentences). It is written when a
// report is saved and built once from old reports the first time it is needed, so showing the
// reminder costs one small storage read and no AI call.
//
// Pure functions only — tested by scripts/validate-speaking-mistakes.ts.

import { SPEAKING_MISTAKE_PATTERNS, tagSpeakingMistakePattern } from './speakingMistakePatterns.mjs'
import { cleanSpeechTranscript } from './speakingMistakeQuality.mjs'

/** Bump when the pattern tagger changes, so stored profiles are rebuilt from the reports. */
export const MISTAKE_PROFILE_VERSION = 1
/** Profile keeps this many reports (newest first). */
export const MISTAKE_PROFILE_MAX_REPORTS = 40
/** Only the newest reports keep example sentences; older ones keep counts only. */
export const MISTAKE_PROFILE_EXAMPLE_REPORTS = 10
const EXAMPLES_PER_REPORT = 6
const MAX_EXAMPLE_LENGTH = 120

/** The reminder looks at this many recent tests. */
export const REMINDER_WINDOW = 10
/** A pattern is a "repeat" when it shows up in at least this many of those tests. */
export const REMINDER_MIN_TESTS = 2
export const REMINDER_MAX_TOP = 3
export const REMINDER_MAX_LAST_TEST = 2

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
  for (const mistake of Array.isArray(mistakes) ? mistakes : []) {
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
    reports: reports.map((entry, index) => (index < MISTAKE_PROFILE_EXAMPLE_REPORTS ? entry : { ...entry, examples: [] }))
  }
}

export const isCurrentProfile = (profile) =>
  Boolean(profile && profile.version === MISTAKE_PROFILE_VERSION && Array.isArray(profile.reports))

const describePattern = (pattern) => {
  const info = SPEAKING_MISTAKE_PATTERNS[pattern]
  return { pattern, label: info.label, cue: info.cue, tipTh: info.tipTh }
}

/**
 * What the card shows. null = show nothing (no reports, or no grammar mistakes at all).
 * - top: patterns in ≥2 of the last 10 tests, most tests first (max 3), each with the student's
 *   own newest example when we have one, else the fixed example.
 * - lastTest: the newest test and up to 2 of its mistakes not already shown above, repeats first.
 */
export const buildMistakeReminder = (profile) => {
  if (!isCurrentProfile(profile) || !profile.reports.length) return null
  const recent = profile.reports.slice(0, REMINDER_WINDOW)
  const tests = {}
  const times = {}
  for (const entry of recent) {
    for (const [pattern, count] of Object.entries(entry.patterns || {})) {
      if (!SPEAKING_MISTAKE_PATTERNS[pattern]) continue
      tests[pattern] = (tests[pattern] || 0) + 1
      times[pattern] = (times[pattern] || 0) + Number(count || 0)
    }
  }
  if (!Object.keys(tests).length) return null

  const order = Object.keys(SPEAKING_MISTAKE_PATTERNS)
  // The student's own newest short sentence for this pattern; the fixed example when none is short.
  const newestExample = (pattern) => {
    const own = recent
      .flatMap((entry) => (entry.examples || []).filter((example) => example.pattern === pattern))
      .find((example) => example.originalText.length <= SHORT_EXAMPLE && example.correctedText.length <= SHORT_EXAMPLE)
    if (own) return { originalText: own.originalText, correctedText: own.correctedText, own: true }
    const info = SPEAKING_MISTAKE_PATTERNS[pattern]
    return { originalText: info.wrong, correctedText: info.right, own: false }
  }
  const last = recent[0]
  const top = Object.keys(tests)
    .filter((pattern) => tests[pattern] >= REMINDER_MIN_TESTS && isCoachable(pattern))
    .sort((a, b) => tests[b] - tests[a] || times[b] - times[a] || order.indexOf(a) - order.indexOf(b))
    .slice(0, REMINDER_MAX_TOP)
    .map((pattern) => ({
      ...describePattern(pattern),
      tests: tests[pattern],
      times: times[pattern],
      inLastTest: Boolean(last.patterns?.[pattern]),
      example: newestExample(pattern)
    }))

  const topSet = new Set(top.map((item) => item.pattern))
  // Sentences already shown in the top list are not repeated under "last time".
  const shown = new Set(top.map((item) => item.example.originalText.toLowerCase()))
  const lastItems = [...(last.examples || [])]
    .filter(
      (example) =>
        isCoachable(example.pattern) &&
        example.originalText.length <= SHORT_EXAMPLE &&
        !shown.has(example.originalText.toLowerCase())
    )
    .sort(
      (a, b) =>
        Number(topSet.has(b.pattern)) - Number(topSet.has(a.pattern)) ||
        Number(isCoachable(b.pattern)) - Number(isCoachable(a.pattern)) ||
        (last.patterns[b.pattern] || 0) - (last.patterns[a.pattern] || 0) ||
        a.originalText.length - b.originalText.length
    )
    .slice(0, REMINDER_MAX_LAST_TEST)
    .map((example) => ({
      ...describePattern(example.pattern),
      originalText: example.originalText,
      correctedText: example.correctedText,
      isRepeat: topSet.has(example.pattern)
    }))
  const lastTotal = Object.values(last.patterns || {}).reduce((sum, count) => sum + Number(count || 0), 0)

  return {
    testsCounted: recent.length,
    top,
    lastTest: {
      createdAt: last.createdAt,
      testMode: last.testMode,
      topicTitle: last.topicTitle,
      mistakeCount: lastTotal,
      items: lastItems
    }
  }
}
