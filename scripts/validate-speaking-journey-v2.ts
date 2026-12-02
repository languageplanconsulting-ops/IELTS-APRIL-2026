import assert from 'node:assert/strict'
import { canUseFeature } from '../src/featureFlags'
import { groupMistakes } from '../src/speakingReportLayout'
import {
  buildFirstTestHabits,
  isRememberableTarget,
  orderGroupsRepeatFirst,
  pickLengthGoal,
  pickTodayTopic,
  practiceStreak,
  recentBands,
  targetBandNumber,
  targetLabel
} from '../src/speakingJourneyV2'

// ── the switch: admins only until the owner releases it ────────────────────────────────────
assert.equal(canUseFeature('speakingJourneyV2', 'admin'), true)
assert.equal(canUseFeature('speakingJourneyV2', 'student'), false, 'Students keep the current journey.')
assert.equal(canUseFeature('speakingJourneyV2', 'trial'), false)

// ── target band ────────────────────────────────────────────────────────────────────────────
assert.equal(isRememberableTarget('band7'), true)
assert.equal(isRememberableTarget('explore'), false, '"Just testing" is asked again.')
assert.equal(targetLabel('band65'), 'Band 6.5')
assert.equal(targetLabel('band7'), 'Band 7')
assert.equal(targetBandNumber('band75'), 7.5)
assert.equal(targetBandNumber('explore'), null)

// ── length goal: one row, at or above the target ───────────────────────────────────────────
const part1 = [
  { band: 'Band 7', minWords: 50 },
  { band: 'Band 8', minWords: 60 },
  { band: 'Band 9', minWords: 70 }
]
const part2 = [
  { band: 'Band 6', minWords: 160 },
  { band: 'Band 7', minWords: 200 },
  { band: 'Band 8', minWords: 224 }
]
assert.deepEqual(pickLengthGoal(part1, 'band6'), { band: 'Band 7', minWords: 50 }, 'Below the table: first row.')
assert.deepEqual(pickLengthGoal(part1, 'band75'), { band: 'Band 8', minWords: 60 })
assert.deepEqual(pickLengthGoal(part2, 'band65'), { band: 'Band 7', minWords: 200 })
assert.deepEqual(pickLengthGoal(part2, null), { band: 'Band 6', minWords: 160 })
assert.equal(pickLengthGoal([], 'band7'), null)

// ── today's topic ──────────────────────────────────────────────────────────────────────────
const topics = [
  { id: 'age', title: 'Age', category: 'Part 1 - Age' },
  { id: 'art', title: 'Art', category: 'Part 1 - Art' },
  { id: 'music', title: 'Music', category: 'Part 1 - Music' }
]
const scores: Record<string, number> = { age: 6 }
const samples = new Set(['music'])
assert.equal(pickTodayTopic(topics, (t) => scores[t.id], (t) => samples.has(t.id))?.id, 'music', 'Untried with a sample first.')
assert.equal(pickTodayTopic(topics, (t) => scores[t.id], () => false)?.id, 'art', 'Then any untried topic.')
const allTried: Record<string, number> = { age: 6.5, art: 5.5, music: 7 }
assert.equal(pickTodayTopic(topics, (t) => allTried[t.id], () => true)?.id, 'art', 'Then the lowest score.')
assert.equal(pickTodayTopic([], () => undefined, () => false), null)

// ── progress ───────────────────────────────────────────────────────────────────────────────
const points = [
  { band: 6, createdAt: '2026-11-28T10:00:00Z', topicTitle: 'Age' },
  { band: 6.5, createdAt: '2026-11-30T10:00:00Z', topicTitle: 'Art' },
  { band: 5.5, createdAt: '2026-11-20T10:00:00Z', topicTitle: 'Music' },
  { band: 0, createdAt: '2026-11-29T10:00:00Z', topicTitle: 'Broken' },
  { band: 7, createdAt: 'not a date', topicTitle: 'Bad' }
]
assert.deepEqual(recentBands(points).map((p) => p.band), [5.5, 6, 6.5], 'Oldest first, broken rows dropped.')
assert.deepEqual(recentBands(points, 2).map((p) => p.band), [6, 6.5])
const now = new Date('2026-12-02T09:00:00')
assert.equal(practiceStreak(['2026-12-02T08:00:00', '2026-12-01T20:00:00', '2026-11-30T20:00:00'], now), 3)
assert.equal(practiceStreak(['2026-12-01T20:00:00', '2026-11-30T20:00:00'], now), 2, 'No test yet today still counts until bedtime.')
assert.equal(practiceStreak(['2026-11-29T20:00:00'], now), 0)
assert.equal(practiceStreak([], now), 0)

// ── first test: this test's biggest mistakes become the fix-first panel ─────────────────────
const groups = groupMistakes([
  { originalText: 'I went to a exhibition', correctedText: 'I went to an exhibition', errorType: 'article', reasonThai: 'หน้าเสียงสระใช้ an' },
  { originalText: "I don't have a time", correctedText: "I don't have time", errorType: 'article', reasonThai: 'time นับไม่ได้' },
  { originalText: 'I go to art class', correctedText: 'I went to art class', errorType: 'tense', reasonThai: 'อดีตใช้ V2' },
  { originalText: 'a gym course', correctedText: 'gym clothes', errorType: 'word-choice' },
  { originalText: 'the pictures was', correctedText: 'the pictures were', errorType: 'subject-verb' },
  { originalText: 'match with the style', correctedText: 'match the style', errorType: 'preposition' }
])
const habits = buildFirstTestHabits(groups)
assert.equal(habits.length, 3)
assert.equal(habits[0].type, 'article')
assert.equal(habits[0].seenInReports, 2, 'Count in this test.')
assert.equal(habits[0].outOfReports, 0, 'Marks a first-test panel.')
assert.equal(habits[0].drills.length, 1)
assert.equal(habits[0].exampleWrong, "I don't have a time", 'The example is a different sentence from the drill when there is one.')
assert.ok(!habits.some((habit) => habit.type === 'word-choice'), 'Never a likely mishearing.')
assert.deepEqual(buildFirstTestHabits([]), [])

assert.deepEqual(
  orderGroupsRepeatFirst(groups, ['subject-verb']).map((group) => group.type).slice(0, 2),
  ['subject-verb', 'article'],
  'Repeat types first, then by size.'
)

console.log('speaking journey v2 checks passed')
