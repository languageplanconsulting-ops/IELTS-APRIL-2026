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
import { SPEAKING_BAND_TIPS, bandTipsFor } from '../src/speakingBandTips'
import { bandTipKey, buildScoreTable, findRepeats, roundBand, shortPair, shortQuote } from '../src/speakingScoreTableData'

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

// ── P'Doy's band tips: every band, 3 skills, plain bullets + real example sentences ────────
for (const id of ['band5', 'band55', 'band6', 'band65', 'band7', 'band75', 'band8', 'band85']) {
  const groups = bandTipsFor(id)
  assert.deepEqual(groups.map((group) => group.skill), ['Grammar', 'Vocabulary', 'Fluency'], `${id}: three skills in order`)
  for (const group of groups) {
    assert.ok(group.title.trim(), `${id} ${group.skill}: has a title`)
    assert.ok(group.points.length >= 1 && group.points.length <= 4, `${id} ${group.skill}: 1–4 short points`)
    assert.ok(group.examples.length >= 1, `${id} ${group.skill}: at least one example sentence`)
    for (const point of group.points) {
      assert.ok(!/Recommendation|subordinating|referencing|lexical error/i.test(point), `${id}: no grammar-book wording: ${point}`)
      assert.ok(point.length <= 90, `${id}: point is short: ${point}`)
    }
    for (const example of group.examples) {
      assert.match(example.en, /^[A-Z].*[.?!]$/, `${id}: example is a full sentence: ${example.en}`)
      assert.ok(!/[\u0E00-\u0E7F]/.test(example.en), `${id}: example is English only: ${example.en}`)
      assert.ok(!/ respectively/.test(example.en) || /, respectively/.test(example.en))
    }
  }
}
assert.deepEqual(bandTipsFor('explore'), [], '"Just testing" has no band tips.')
assert.equal(Object.keys(SPEAKING_BAND_TIPS).length, 8)
// The class does not teach passive voice as a point, so no band asks for it (CLAUDE.md → Speaking).
for (const id of Object.keys(SPEAKING_BAND_TIPS)) {
  for (const group of bandTipsFor(id)) {
    assert.ok(!group.points.some((point) => /passive/i.test(point)), `${id} ${group.skill}: no passive-voice requirement`)
  }
}

// ── "ทำไมได้ band นี้" table: real counts, each sentence once ──────────────────────────────
assert.equal(bandTipKey(7), 'band7')
assert.equal(bandTipKey(6.5), 'band65')
assert.equal(roundBand(19 / 3), 6.5)
assert.equal(roundBand(6.25), 6.5)
assert.equal(roundBand(6.75), 7)
assert.equal(roundBand(6.1), 6)
assert.equal(shortQuote('one two three four five six seven eight nine ten'), 'one two three four five six seven eight …')
{
  const pair = shortPair(
    'Uh there are a lot of things that change over the years and my hometown is famous in elephant and many people go there',
    'Uh there are a lot of things that change over the years and my hometown is famous for elephants and many people go there'
  )
  assert.ok(pair.said.includes('famous in elephant') && pair.say.includes('famous for elephants'), 'Long pairs are cut around the change.')
  assert.ok(pair.said.split(' ').length <= 14, pair.said)
}
{
  const repeats = findRepeats(['during during the festival, near nearby my house', 'it is very very good and it it\'s fine'])
  assert.equal(repeats.count, 2, 'during during + near nearby; "very very" and "it it\'s" are fine.')
  assert.deepEqual(repeats.quotes, ['during during', 'near nearby'])
  assert.equal(findRepeats(['uh uh I think um um so']).count, 0, 'Fillers are not counted as repeats.')
}
{
  const componentReports = {
    grammar: {
      band: 6.5,
      requiredTicks: [
        { requirement: 'เชื่อมประโยคด้วย because / which', isMet: true, evidence: ['because my province is famous', 'famous in elephant'] },
        { requirement: 'มี grammar error 4-5 ครั้ง แต่ยังเข้าใจได้', isMet: true, evidence: [] },
        { requirement: 'ใช้ conditionals ได้ถูก', isMet: false, evidence: [] }
      ],
      plusOneChecklist: [
        { originalText: 'my hometown is famous in elephant', improvedText: 'my hometown is famous for elephants', isPersonalized: true },
        { originalText: 'generic advice', improvedText: 'better generic advice', isPersonalized: false }
      ]
    },
    lexical: {
      band: 6.5,
      requiredTicks: [{ requirement: 'คำคู่ที่คนพูดจริง', isMet: true, evidence: ['learn the culture'] }],
      plusOneChecklist: [
        { originalText: 'My hometown is famous in elephant.', improvedText: 'my hometown is famous for elephants', isPersonalized: true },
        { originalText: 'the right band of the cities', improvedText: 'the right balance of the city', isPersonalized: true }
      ]
    },
    fluency: {
      band: 6,
      requiredTicks: [
        { requirement: 'พูดได้ 180-199 words', isMet: true, evidence: [] },
        { requirement: 'ชี้กลับด้วย this / it', isMet: true, evidence: ['this event'] }
      ],
      plusOnePlan: [{ quote: 'my hometown is famous in elephant', fix: 'my hometown is famous for elephants' }]
    }
  }
  const table = buildScoreTable({
    componentReports,
    overallBand: 6.5,
    nextBand: 7,
    grammarMistakes: [
      { originalText: 'famous in elephant', correctedText: 'famous for elephants', errorType: 'preposition' },
      { originalText: 'the citizen', correctedText: 'the citizens', errorType: 'plural' },
      { originalText: 'many tourist', correctedText: 'many tourists', errorType: 'plural' },
      { originalText: 'the right band', correctedText: 'the right balance', errorType: 'word-choice' }
    ],
    vocabSuggestions: [{ sourcePhrase: 'good', replacement: 'pleasant' }],
    answers: ['My hometown is famous for its elephant festival.', 'It is near nearby the sea.'],
    rawAnswers: ['uh my hometown is is famous for its elephant festival', 'it is near nearby the sea']
  })
  assert.ok(table)
  assert.equal(table.equation, 'Grammar 6.5 + Vocabulary 6.5 + Fluency 6 = 19 ÷ 3 = 6.33 → ปัดเป็น 6.5')
  const [grammar, lexical, fluency] = table.rows
  assert.equal(grammar.down.lines[0], 'ผิด 3 จุด', 'Word-choice mistakes count under Vocabulary, not Grammar.')
  assert.deepEqual(grammar.down.chips[0], { label: '-s', count: 2 })
  assert.ok(grammar.down.lines.includes('ยังไม่ถึง: ใช้ conditionals ได้ถูก'))
  assert.equal(grammar.done.length, 1, 'The "4-5 errors" tick is never shown as done.')
  assert.equal(grammar.done[0].quote, 'because my province is famous', 'Evidence that is a mistake is never quoted as proof.')
  assert.equal(lexical.down.lines[0], 'เลือกคำผิด 1 จุด')
  assert.equal(lexical.down.lines[1], 'คำที่ควรเปลี่ยนให้ดีขึ้น 1 คำ')
  assert.equal(fluency.focus, true, 'The lowest skill is the focus.')
  assert.equal(grammar.focus, false)
  assert.equal(fluency.done[0].text, 'ตอบ 2 ข้อ · ยาว 14 คำ', 'Our own word count, not the grader\'s "180-199 words".')
  assert.ok(!fluency.done.some((item) => /180/.test(item.text)))
  assert.equal(fluency.down.lines[0], 'พูดซ้ำ / พูดติด 2 จุด')
  assert.equal(grammar.next?.title, SPEAKING_BAND_TIPS.band7.find((group) => group.skill === 'Grammar')?.title)
  assert.equal(table.sentences.length, 2, 'Each sentence once; generic advice left out.')
  assert.deepEqual(table.sentences[0].skills, ['Grammar', 'Vocabulary', 'Fluency'], 'Fixed by all 3 skills → first.')
  assert.equal(table.multiFix?.say, 'my hometown is famous for elephants')
  assert.equal(
    buildScoreTable({ componentReports: {}, overallBand: 6, nextBand: 7, grammarMistakes: [], vocabSuggestions: [], answers: [] }),
    null
  )
  const flat = buildScoreTable({
    componentReports: { grammar: { band: 6 }, lexical: { band: 6 }, fluency: { band: 6 } },
    overallBand: 6,
    nextBand: 7,
    grammarMistakes: [],
    vocabSuggestions: [],
    answers: ['I like it.']
  })
  assert.equal(flat?.equation, 'Grammar 6 + Vocabulary 6 + Fluency 6 = 18 ÷ 3 = 6')
  assert.equal(flat?.rows.some((row) => row.focus), false, 'All equal → no focus tag.')
  assert.equal(flat?.rows[0].down.lines[0], 'ไม่พบจุดผิดไวยากรณ์')
  assert.equal(flat?.multiFix, null)
}

console.log('speaking journey v2 checks passed')
