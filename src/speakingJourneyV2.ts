// The new Speaking journey (Dec 2026), shown to admins only until the owner releases it.
// Pure helpers, tested by scripts/validate-speaking-journey-v2.ts.
//
// The journey is a loop: วันนี้ (today's practice is picked for the student) → ดูพี่ดอย (watch the
// sample first, then imitate) → พูด (one screen, no pop-ups) → แก้ (repeat mistakes first,
// score locked) → รายงาน (every mistake open, shown once).

import type { SpeakingHabit } from './speakingHabitTypes'
import type { MistakeGroup } from './speakingReportLayout'

// ── target band: asked once, remembered ───────────────────────────────────────────────────

export const SPEAKING_TARGET_STORAGE_KEY = 'english-plan-speaking-target:v1'

const TARGET_IDS = new Set(['band5', 'band55', 'band6', 'band65', 'band7', 'band75', 'band8', 'band85'])

/** Only a real band is remembered; "just testing" (explore) is asked again next time. */
export const isRememberableTarget = (id: string | null | undefined) => TARGET_IDS.has(String(id || ''))

/** "band65" → "Band 6.5" */
export const targetLabel = (id: string | null | undefined) => {
  const match = /^band(\d)(5)?$/.exec(String(id || ''))
  if (!match) return ''
  return `Band ${match[1]}${match[2] ? '.5' : ''}`
}

/** "band65" → 6.5 */
export const targetBandNumber = (id: string | null | undefined) => {
  const match = /^band(\d)(5)?$/.exec(String(id || ''))
  return match ? Number(match[1]) + (match[2] ? 0.5 : 0) : null
}

// ── length: one simple bar instead of a table ─────────────────────────────────────────────

/**
 * The word count to aim for: the lowest row at or above the student's target band, else the
 * first row. Rows look like { band: 'Band 7', minWords: 50 }.
 */
export const pickLengthGoal = (rows: Array<{ band: string; minWords: number }>, targetId: string | null | undefined) => {
  if (!rows.length) return null
  const target = targetBandNumber(targetId)
  const withBand = rows.map((row) => ({ ...row, value: Number(/(\d+(?:\.\d)?)/.exec(row.band)?.[1] || 0) }))
  const hit = target == null ? null : withBand.find((row) => row.value >= target)
  const row = hit || withBand[0]
  return { band: row.band, minWords: row.minWords }
}

// ── วันนี้: pick today's practice ─────────────────────────────────────────────────────────

export type TodayTopic = { id: string; title: string; category: string }

/**
 * Today's topic, in this order: one with a P'Doy sample the student has not tried (so they can
 * imitate it), then any untried topic, then the tried topic with the lowest latest score.
 */
export const pickTodayTopic = <T extends TodayTopic>(
  topics: T[],
  latestScore: (topic: T) => number | undefined,
  hasSample: (topic: T) => boolean
): T | null => {
  if (!topics.length) return null
  const untried = topics.filter((topic) => latestScore(topic) === undefined)
  const withSample = untried.find((topic) => hasSample(topic))
  if (withSample) return withSample
  if (untried.length) return untried[0]
  return [...topics].sort((left, right) => (latestScore(left) ?? 0) - (latestScore(right) ?? 0))[0]
}

// ── progress: last bands and days in a row ────────────────────────────────────────────────

export type BandPoint = { band: number; createdAt: string; topicTitle: string }

export const recentBands = (points: BandPoint[], max = 5) =>
  points
    .filter((point) => Number.isFinite(point.band) && point.band > 0 && !Number.isNaN(new Date(point.createdAt).getTime()))
    .sort((left, right) => new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime())
    .slice(-max)

const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`

/** Days in a row with at least one test, counting back from today (or yesterday, so a streak survives until bedtime). */
export const practiceStreak = (dates: string[], now = new Date()) => {
  const days = new Set(dates.map((value) => new Date(value)).filter((date) => !Number.isNaN(date.getTime())).map(dayKey))
  const cursor = new Date(now)
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1)
  let streak = 0
  while (days.has(dayKey(cursor))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

// ── แก้: a first test has no history, so use this test's biggest mistakes ───────────────────

/** Types that are often the speech-to-text mishearing, not the student: never a fix-first item. */
const WEAK_TYPES = new Set(['other', 'word-choice', 'sentence-structure'])

/**
 * The repeat-mistake panel only appears when a type also showed up in an earlier report, so a
 * first test skipped it. This builds the same panel from this test's 3 biggest mistake types:
 * one example and one sentence to fix for each.
 */
export const buildFirstTestHabits = (groups: MistakeGroup[], max = 3): SpeakingHabit[] =>
  groups
    .filter((group) => !WEAK_TYPES.has(group.type) && group.items.length > 0)
    .slice(0, max)
    .map((group) => {
      const drill = group.items[0]
      const example = group.items[1] || group.items[0]
      return {
        type: group.type,
        label: group.label,
        ruleTh: drill.reasonThai || example.reasonThai || 'ดูตัวอย่างด้านล่าง แล้วพิมพ์ประโยคของนักเรียนใหม่ให้ถูก',
        exampleWrong: example.originalText,
        exampleRight: example.correctedText,
        seenInReports: group.items.length,
        outOfReports: 0,
        drills: [
          {
            id: `first-${group.type}-0`,
            originalText: drill.originalText,
            correctedText: drill.correctedText,
            reasonThai: drill.reasonThai
          }
        ]
      }
    })

/** Mistake groups with the student's repeat types first, then by size (each mistake once). */
export const orderGroupsRepeatFirst = (groups: MistakeGroup[], repeatTypes: string[]) =>
  [...groups].sort((left, right) => {
    const leftRepeat = repeatTypes.includes(left.type) ? 0 : 1
    const rightRepeat = repeatTypes.includes(right.type) ? 0 : 1
    if (leftRepeat !== rightRepeat) return leftRepeat - rightRepeat
    return right.items.length - left.items.length
  })
