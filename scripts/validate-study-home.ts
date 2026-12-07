// Home's "ทำต่อจากครั้งที่แล้ว" record (src/studyProgress.ts): bad data never throws,
// two devices merge without losing work, and Writing progress turns into a resume item.
import assert from 'node:assert/strict'
import {
  emptyStudyProgress,
  formatWhenThai,
  latestResume,
  mergeStudyProgress,
  sanitizeStudyProgress,
  withResume,
  withWritingProgress,
  writingProgressKey,
  writingStats,
  type ResumeItem,
  type WritingResumeFlow
} from '../src/studyProgress'
import { FEATURE_AUDIENCE } from '../src/featureFlags'
import { MODULE_COURSE, hasModuleAccess } from '../src/moduleAccess'
import { skillTrackForFoundationCategory, foundationCategoryForSkillTrack } from '../src/listeningJourney'

// 1 · junk in, empty record out (never throws)
for (const junk of [null, undefined, 42, 'x', [], { last: 'no' }, { last: { speaking: { target: { kind: 'nope' } } } }]) {
  const doc = sanitizeStudyProgress(junk)
  assert.deepEqual(doc.last, {}, `junk ${JSON.stringify(junk)} gives no resume items`)
  assert.deepEqual(doc.writing, {})
}

// 2 · a valid item survives a round trip; wrong-skill extras are dropped
const t0 = '2026-12-01T10:00:00.000Z'
const t1 = '2026-12-02T10:00:00.000Z'
const t2 = '2026-12-03T10:00:00.000Z'
const reading: ResumeItem = {
  skill: 'reading',
  title: 'การอ่านพื้นฐาน ด่าน 4',
  detail: 'ตอบไปแล้ว 6 จาก 13 ข้อ',
  done: false,
  at: t1,
  target: { kind: 'reading-exam', examId: 'journey-stage-4', journeyStage: 4 },
  answers: { '1': 'TRUE', '2': 'B' }
}
const roundTrip = sanitizeStudyProgress(JSON.parse(JSON.stringify(withResume(emptyStudyProgress(), reading))))
assert.deepEqual(roundTrip.last.reading, reading, 'reading item with answers survives JSON')
const speakingWithAnswers = sanitizeStudyProgress({
  last: { speaking: { ...reading, skill: 'speaking', target: { kind: 'speaking-full' }, answers: { '1': 'x' } } }
})
assert.equal(speakingWithAnswers.last.speaking?.answers, undefined, 'answers are kept for Reading only')

// 3 · Listening Full Test keeps where it stopped (sections 2–4 only, sane scores)
const full = sanitizeStudyProgress({
  last: {
    listening: {
      title: 'Full Test',
      detail: 'ทำถึง Section 3 จาก 4',
      at: t1,
      target: { kind: 'listening-full', specId: 'cam12-test1', sectionIndex: 2, sectionScores: [8, 7, 99] }
    }
  }
})
assert.deepEqual(full.last.listening?.target, {
  kind: 'listening-full',
  specId: 'cam12-test1',
  sectionIndex: 2,
  sectionScores: [8, 7]
})

// 4 · Writing: each change is saved per prompt, and becomes the Writing resume item
const t1Flow: WritingResumeFlow = { step: 'task1-drill', categoryId: 'line', promptId: 'line-01' }
let doc = withWritingProgress(
  emptyStudyProgress(),
  t1Flow,
  'Task 1 · Line graph · ข้อ 1',
  { stepIndex: 1, values: { b1: 'rose' }, checked: ['intro'], totalSteps: 4 },
  t1
)
assert.equal(doc.writing[writingProgressKey(t1Flow)]?.values.b1, 'rose')
assert.equal(doc.last.writing?.detail, 'ทำถึงขั้น 2 จาก 4')
assert.equal(doc.last.writing?.done, false)
doc = withWritingProgress(
  doc,
  t1Flow,
  'Task 1 · Line graph · ข้อ 1',
  { stepIndex: 3, values: { b1: 'rose' }, checked: ['intro', 'overview', 'body1', 'body2'], totalSteps: 4 },
  t2
)
assert.equal(doc.last.writing?.done, true, 'all steps checked = done')
assert.equal(doc.last.writing?.detail, 'เขียนครบทุกย่อหน้าแล้ว')
assert.equal(writingStats(doc).task1Done, 1)
// Coming back to a finished prompt keeps it finished.
doc = withWritingProgress(doc, t1Flow, 'Task 1 · Line graph · ข้อ 1', { stepIndex: 0, values: {}, checked: [], totalSteps: 4 }, t2)
assert.equal(doc.writing[writingProgressKey(t1Flow)]?.done, true)
assert.equal(writingProgressKey({ step: 'task2-drill', typeId: 'opinion', promptId: 'p1' }), 't2:academic:p1')
assert.equal(
  writingProgressKey({ step: 'task2-drill', typeId: 'opinion', promptId: 'p1', track: 'general-training' }),
  't2:general-training:p1'
)

// 5 · merge: newer wins per skill and per prompt; Listening ticks add up
const phone = sanitizeStudyProgress({
  updatedAt: t2,
  last: { reading: { ...reading, at: t2, detail: 'ตอบไปแล้ว 9 จาก 13 ข้อ' } },
  listeningFoundation: { q1: 'correct' },
  speakingLatest: { 'part1:a': 6 }
})
const laptop = sanitizeStudyProgress({
  updatedAt: t1,
  last: {
    reading,
    speaking: { skill: 'speaking', title: 'Part 2 · A teacher', detail: 'ส่งตรวจแล้ว · Band 6.0', done: true, at: t0, target: { kind: 'speaking-topic', mode: 'part2', topicId: 'teacher' } }
  },
  listeningFoundation: { q2: 'correct' },
  speakingLatest: { 'part1:a': 5.5, 'part2:teacher': 6 }
})
const merged = mergeStudyProgress(laptop, phone)
assert.equal(merged.last.reading?.detail, 'ตอบไปแล้ว 9 จาก 13 ข้อ', 'newer reading place wins')
assert.equal(merged.last.speaking?.title, 'Part 2 · A teacher', 'a skill only one device has is kept')
assert.deepEqual(Object.keys(merged.listeningFoundation).sort(), ['q1', 'q2'])
assert.equal(merged.speakingLatest['part1:a'], 5.5, 'this device keeps its own score when both have one')
assert.equal(merged.updatedAt, t2)
assert.deepEqual(mergeStudyProgress(merged, merged), merged, 'merge is stable')

// 6 · latest place, only among skills this student can open
assert.equal(latestResume(merged, () => true)?.skill, 'reading')
assert.equal(latestResume(merged, (skill) => skill !== 'reading')?.skill, 'speaking')
assert.equal(latestResume(emptyStudyProgress(), () => true), null)

// 7 · withResume does not churn when nothing changed (no endless saves)
const same = withResume(merged, { ...merged.last.reading!, at: '2027-01-01T00:00:00.000Z' })
assert.equal(same, merged, 'same place again = same object')

// 8 · Thai "when" labels
const now = new Date('2026-12-08T12:00:00+07:00')
assert.equal(formatWhenThai('2026-12-08T11:59:30+07:00', now), 'เมื่อสักครู่')
assert.equal(formatWhenThai('2026-12-08T11:30:00+07:00', now), '30 นาทีที่แล้ว')
assert.equal(formatWhenThai('2026-12-07T20:00:00+07:00', now), 'เมื่อวาน')

// 9 · locks and course links: every skill has a course page; students only open what they bought
for (const skill of ['speaking', 'reading', 'listening', 'writing'] as const) {
  assert.match(MODULE_COURSE[skill].url, /^https:\/\/www\.language-plan\.com\//, `${skill} course link`)
}
const speakingReading = { role: 'student', enabledModules: ['speaking', 'reading'] as const }
assert.equal(hasModuleAccess({ ...speakingReading, enabledModules: [...speakingReading.enabledModules] }, 'listening'), false)
assert.equal(hasModuleAccess({ ...speakingReading, enabledModules: [...speakingReading.enabledModules] }, 'writing'), false)
assert.equal(hasModuleAccess({ ...speakingReading, enabledModules: [...speakingReading.enabledModules] }, 'reading'), true)
assert.equal(hasModuleAccess({ role: 'admin' }, 'writing'), true)

// 10 · Listening track <-> set category round trip (Home opens the right track)
for (const track of ['part1-detail', 'part2-mc', 'part34-advanced'] as const) {
  assert.equal(skillTrackForFoundationCategory(foundationCategoryForSkillTrack(track)), track)
}

assert.ok(FEATURE_AUDIENCE.studyHome, 'studyHome flag exists')
console.log('✓ study home: record, merge, Writing progress, locks and Listening tracks all check out')
