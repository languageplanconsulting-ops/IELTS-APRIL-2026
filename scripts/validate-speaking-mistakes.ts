import assert from 'node:assert/strict'
import {
  SPEAKING_MISTAKE_TYPES,
  classifySpeakingMistake,
  cleanSpeechTranscript,
  isLikelyMishearing,
  normalizeMistakeType
} from '../server/speakingMistakeQuality.mjs'
import {
  SPEAKING_MISTAKE_PATTERNS,
  SPEAKING_MISTAKE_PATTERN_KEYS,
  SPEAKING_REMINDER_TYPES,
  SPEAKING_REMINDER_TYPE_KEYS,
  reminderTypeOf,
  tagSpeakingMistakePattern
} from '../server/speakingMistakePatterns.mjs'
import { buildMistakeReminder, buildProfileEntry, isCurrentProfile, mergeProfileEntries } from '../server/speakingMistakeReminder.mjs'
import {
  LOADING_FACTS_PER_SESSION,
  LOADING_FACT_TICKS,
  SPEAKING_LOADING_FACTS,
  mixLoadingMessages,
  pickLoadingFacts
} from '../src/speakingLoadingFactData'
import {
  HABIT_MAX_TYPES,
  SPEAKING_HABIT_RULES,
  buildHabitDrills,
  normalizeDrillAnswer
} from '../server/speakingHabits.mjs'

// Real cases from the Nov 2026 audit of 84 speaking reports.
const classify = (originalText: string, correctedText: string, label: string) =>
  classifySpeakingMistake({ errorTypeThai: label, originalText, correctedText })

// ── 1. the machine's errors are never the learner's ─────────────────────────────────────
assert.equal(classify('a koala shirt', 'a polo shirt', 'spelling'), null, 'Spelling is the transcript, not the speaker.')
assert.equal(classify('I can like.F my.', 'I can like my.', 'punctuation'), null, 'Punctuation is the transcript, not the speaker.')
assert.equal(classify('the regular closes', 'the regular clothes', 'word choice'), null, 'closes/clothes is a mishearing.')
assert.equal(classify('daily routine prays a crucial role', 'daily routine plays a crucial role', 'subject-verb agreement'), null)
assert.equal(classify('Dairy routines', 'daily routines', 'word choice'), null)
assert.equal(classify('I like their food', 'I like there food', 'pronoun'), null, 'Homophones can only be the transcript.')

// …but real grammar stays, even when the words look close.
assert.equal(classify('I buy a cloth', 'I buy clothes', 'plural'), 'plural')
assert.equal(classify('I see him yesterday', 'I saw him yesterday', 'tense'), 'tense', 'Irregular past is grammar.')
assert.equal(classify('economy recession', 'economic recession', 'word form'), 'word-form', 'Same word family is grammar.')
assert.equal(classify('the music has change a lot', 'the music has changed a lot', 'tense'), 'tense')
assert.equal(classify('in the weekend', 'on the weekend', 'preposition'), 'preposition', 'Function-word swaps are grammar.')
assert.equal(classify('English help me', 'English helps me', 'subject-verb agreement'), 'subject-verb')
assert.equal(isLikelyMishearing('I go there', 'I goes there'), false)

// Mixed labels still keep the real problem.
assert.equal(
  classify('Moreover.Dairy routines makes me sleep', 'Moreover, daily routines make me sleep', 'punctuation, spelling, subject-verb agreement'),
  'subject-verb'
)

// The change itself overrides a wrong label.
assert.equal(classify('my mom gave.', 'my mom gave it.', 'article'), 'missing-word')
assert.equal(classify('This call available', 'This call is available', 'sentence structure'), 'missing-word')
assert.equal(classify('per a year', 'per year', 'preposition'), 'article')

// ── 2. one fixed type per mistake ───────────────────────────────────────────────────────
assert.equal(normalizeMistakeType('article และ preposition'), 'article')
assert.equal(normalizeMistakeType('tense, plural'), 'tense')
assert.equal(normalizeMistakeType('subject-verb agreement'), 'subject-verb', 'Not mistaken for a plural problem.')
assert.equal(normalizeMistakeType('ประธานและกริยา'), 'subject-verb')
assert.equal(normalizeMistakeType('gerund'), 'verb-pattern')
assert.equal(normalizeMistakeType('missing subject'), 'missing-word')
assert.equal(normalizeMistakeType('word class'), 'word-form')
assert.equal(normalizeMistakeType('verb-pattern'), 'verb-pattern', 'A fixed key passes through.')
assert.equal(normalizeMistakeType('spelling'), 'transcription')
assert.equal(normalizeMistakeType('การเว้นวรรคและตัวพิมพ์ใหญ่'), 'transcription')
assert.equal(normalizeMistakeType('redundancy'), 'other')
assert.equal(normalizeMistakeType(''), 'other')
for (const key of Object.keys(SPEAKING_MISTAKE_TYPES)) {
  assert.ok(SPEAKING_MISTAKE_TYPES[key as keyof typeof SPEAKING_MISTAKE_TYPES], `${key} needs a label`)
}

// ── 3. glued full stops from the browser ────────────────────────────────────────────────
const cleaned = cleanSpeechTranscript('I think the music.Uh, has.Change a lot since.I was young')
assert.ok(!/[a-z]\.[A-Za-z]/.test(cleaned), `still glued: ${cleaned}`)
assert.equal(cleaned, 'I think the music uh, has change a lot since I was young')
assert.equal(cleanSpeechTranscript('I.I think so'), 'I I think so')
assert.equal(cleanSpeechTranscript('I live in the U.S. now'), 'I live in the U.S. now')
assert.equal(cleanSpeechTranscript('things like coffee, e.g. lattes'), 'things like coffee, e.g. lattes')
assert.equal(cleanSpeechTranscript('about 3.5 hours'), 'about 3.5 hours')
assert.equal(cleanSpeechTranscript('my gmail.com account'), 'my gmail.com account')
assert.equal(cleanSpeechTranscript('Yes,I do'), 'Yes, I do')
assert.equal(cleanSpeechTranscript(''), '')

// ── 4. habits ───────────────────────────────────────────────────────────────────────────
const m = (originalText: string, correctedText: string, errorType: string) => ({ originalText, correctedText, errorType, reasonThai: 'เหตุผล' })
const current = [
  m('work in international organization', 'work in an international organization', 'article'),
  m('buy a clothes', 'buy clothes', 'article'),
  m('in the Generation Y', 'in Generation Y', 'article'),
  m('people in nowadays', 'people nowadays', 'preposition'),
  m('English help me', 'English helps me', 'subject-verb'),
  m('last time I have a campaign', 'last time I had a campaign', 'tense')
]
const older = [
  [m('a clothes shop', 'a clothing shop', 'article'), m('perspective as global issues', 'perspective on global issues', 'preposition')],
  [m('in international company', 'in an international company', 'article'), m('people in nowadays', 'people nowadays', 'preposition')],
  // old free-text label is still understood
  [{ originalText: 'go to the school', correctedText: 'go to school', errorTypeThai: 'article และ plural' }],
  [m('English help me', 'English helps me', 'subject-verb')]
]
const habits = buildHabitDrills({ currentMistakes: current, previousReports: older })
assert.deepEqual(habits.map((habit) => habit.type), ['article', 'preposition'], 'Only types also in the last 2 reports.')
assert.equal(habits[0].seenInReports, 3, 'article: both of the last 2 reports + this one.')
assert.equal(habits[0].outOfReports, 3, 'Only the last 2 earlier reports are looked at.')
assert.equal(habits[0].drills.length, 1, 'One drill per habit (max 10 sentences to unlock).')
assert.equal(habits[0].drills[0].originalText, 'buy a clothes', 'Shortest sentence first.')
assert.ok(habits[0].ruleTh && habits[0].exampleWrong && habits[0].exampleRight && habits[0].label)
assert.equal(habits.find((habit) => habit.type === 'subject-verb'), undefined, 'Only in an older report (outside the last 2) → not a habit.')
assert.equal(habits.find((habit) => habit.type === 'tense'), undefined, 'Never seen before → not a habit.')

assert.deepEqual(
  buildHabitDrills({ currentMistakes: current, previousReports: [older[0]] }).map((habit) => habit.type),
  ['article', 'preposition'],
  'Made again in the very next report = a habit.'
)
assert.deepEqual(buildHabitDrills({ currentMistakes: current, previousReports: [] }), [], 'First report ever: nothing to repeat.')
assert.deepEqual(
  buildHabitDrills({ currentMistakes: current, previousReports: [[], [], older[3]] }),
  [],
  'A mistake only in the 3rd-newest report is too old to count.'
)
assert.deepEqual(buildHabitDrills({ currentMistakes: [], previousReports: older }), [])
assert.deepEqual(buildHabitDrills({ currentMistakes: undefined, previousReports: undefined }), [])

// Spelling "habits" never appear, even if every report had them.
const spellingOnly = [m('a koala shirt', 'a polo shirt', 'spelling')]
assert.deepEqual(buildHabitDrills({ currentMistakes: spellingOnly, previousReports: [spellingOnly, spellingOnly, spellingOnly] }), [])

// Never more than the cap.
const many = Object.keys(SPEAKING_HABIT_RULES).map((type) => m(`wrong sentence for ${type}`, `right sentence for ${type}`, type))
assert.ok(buildHabitDrills({ currentMistakes: many, previousReports: [many, many, many] }).length <= HABIT_MAX_TYPES)

// Every habit type has a rule and a real example pair.
for (const [type, rule] of Object.entries(SPEAKING_HABIT_RULES)) {
  assert.ok(SPEAKING_MISTAKE_TYPES[type as keyof typeof SPEAKING_MISTAKE_TYPES], `${type} must be a fixed type`)
  assert.ok(rule.ruleTh.length > 10 && rule.ruleTh.length < 220, `${type}: keep the rule short`)
  assert.notEqual(normalizeDrillAnswer(rule.exampleWrong), normalizeDrillAnswer(rule.exampleRight), `${type}: example must change`)
}

// The drill box ignores case, punctuation and spacing.
assert.equal(normalizeDrillAnswer('  Buy   Clothes! '), normalizeDrillAnswer('buy clothes'))
assert.equal(normalizeDrillAnswer('I’m 11 years older'), normalizeDrillAnswer("i'm 11 years older"))
assert.notEqual(normalizeDrillAnswer('buy a clothes'), normalizeDrillAnswer('buy clothes'))

// ── 3. the 25 repeat-mistake patterns (Dec 2026 review of 103 reports) ─────────────────
const tag = (originalText: string, correctedText: string, errorType: string) =>
  tagSpeakingMistakePattern({ errorType, originalText, correctedText })

assert.equal(SPEAKING_REMINDER_TYPE_KEYS.length, 10, 'Students and the teacher see exactly 10 mistake types.')
assert.equal(SPEAKING_MISTAKE_PATTERN_KEYS.length, 25, 'Underneath: exactly 25 exact patterns (for the tip).')
for (const type of SPEAKING_REMINDER_TYPE_KEYS) {
  assert.ok(SPEAKING_MISTAKE_PATTERN_KEYS.some((key) => reminderTypeOf(key) === type), `${type}: needs at least one pattern`)
}
for (const [key, info] of Object.entries(SPEAKING_MISTAKE_PATTERNS)) {
  assert.ok(SPEAKING_REMINDER_TYPES[info.type as keyof typeof SPEAKING_REMINDER_TYPES], `${key}: must belong to one of the 10 types`)
  assert.ok(info.label && info.cue && info.tipTh && info.wrong && info.right, `${key}: label, cue, tip and example are required`)
  assert.ok(info.tipTh.length < 140, `${key}: keep the tip to one short line`)
  assert.ok(info.cue.length <= 20, `${key}: the cue is a 2–3 word chip`)
  assert.notEqual(normalizeDrillAnswer(info.wrong), normalizeDrillAnswer(info.right), `${key}: example must change`)
}

const patternCases: Array<[string, string, string, string | null]> = [
  ['when I was child', 'when I was a child', 'article', 'a-an-missing'],
  ['As for restaurant itself', 'As for the restaurant itself', 'article', 'the-missing'],
  ['learn the English', 'learn English', 'article', 'the-extra'],
  ['buy a clothes', 'buy clothes', 'article', 'a-an-extra'],
  ['it has become one of my favorite place', 'it has become one of my favorite places', 'plural', 'plural-quantity'],
  ['many city', 'many cities', 'plural', 'plural-quantity'],
  ['buying thing', 'buying things', 'plural', 'plural-general'],
  ['more informations', 'more information', 'plural', 'uncountable-s'],
  ['It have', 'It has', 'subject-verb agreement', 'subject-verb'],
  ['If the clothes is affordable', 'If the clothes are affordable', 'subject-verb agreement', 'subject-verb'],
  ["I think it's depends on the people", 'I think it depends on the people', 'subject-verb agreement', 'extra-be'],
  ["I'm consider myself", 'I consider myself', 'auxiliary verb', 'extra-be'],
  ['I try pasta', 'I tried pasta', 'tense', 'past-simple'],
  ['when I move to Bangkok', 'when I moved to Bangkok', 'tense', 'past-simple'],
  ['I never spend', 'I have never spent', 'tense', 'present-perfect'],
  ['the music has change a lot', 'the music has changed a lot', 'tense', 'present-perfect'],
  ['I still remembered', 'I still remember', 'tense', 'tense-now'],
  ['Is also easy to use.', 'It is also easy to use.', 'missing subject', 'missing-it'],
  ['my mom gave.', 'my mom gave it.', 'article', 'missing-it'],
  ['When I taking a shower', 'When I am taking a shower', 'verb form', 'missing-be'],
  ['spend all day to read', 'spend all day reading', 'verb form', 'ing-or-to'],
  ['I prefer go to the Gmail application', 'I prefer to go to the Gmail application', 'infinitive', 'ing-or-to'],
  ["and didn't did something", "and didn't do something", 'verb form', 'verb-form'],
  ['match to the way', 'match the way', 'verb-pattern', 'prep-extra'],
  ['discuss about his ideas', 'discuss his ideas', 'preposition', 'prep-extra'],
  ['travel Italy', 'travel to Italy', 'preposition', 'prep-missing'],
  ['in the internet', 'on the internet', 'preposition', 'prep-in-on-at'],
  ['During weekdays', 'On weekdays', 'preposition', 'prep-in-on-at'],
  ['spend a lot of money for clothes', 'spend a lot of money on clothes', 'preposition', 'prep-partner'],
  ['economy recession', 'economic recession', 'word form', 'word-form'],
  ['try to not think', 'try not to think', 'word-order', 'word-order'],
  ['I and him', 'he and I', 'pronoun', 'pronoun'],
  // Not the learner's grammar: never counted.
  ['I think it it depends on.', 'I think it depends on.', 'repetition', null],
  ['a koala shirt', 'a polo shirt', 'spelling', null],
  ['the regular closes', 'the regular clothes', 'word choice', null]
]
for (const [original, corrected, label, expected] of patternCases) {
  assert.equal(tag(original, corrected, label), expected, `"${original}" → "${corrected}" should be ${expected}`)
}

// ── 4. the "before your next test" reminder ─────────────────────────────────────────────
const mk = (originalText: string, correctedText: string, errorType: string) => ({ originalText, correctedText, errorType })
const day = (n: number) => new Date(Date.UTC(2026, 10, n, 9)).toISOString()
const entry = (id: string, n: number, mistakes: ReturnType<typeof mk>[]) =>
  buildProfileEntry({ id, createdAt: day(n), testMode: 'part1', topicTitle: 'Hometown', mistakes })

assert.equal(buildMistakeReminder(null), null, 'No profile: no card.')
assert.equal(buildMistakeReminder(mergeProfileEntries(null, [])), null, 'No reports: no card.')

const oldest = entry('r1', 1, [mk('when I was child', 'when I was a child', 'article'), mk('many city', 'many cities', 'plural')])
const middle = entry('r2', 5, [
  mk('use smartphone', 'use a smartphone', 'article'),
  mk('going to cafe', 'going to a cafe', 'article'),
  mk('many experience', 'many experiences', 'plural'),
  mk('but however', 'however', 'sentence structure'),
  mk('Even if', 'Even though', 'sentence structure')
])
const newest = entry('r3', 9, [mk('I try pasta', 'I tried pasta', 'tense'), mk('rely on smartphone', 'rely on a smartphone', 'article'), mk('it is easy to.', 'it is easy to use.', 'sentence fragment')])
const doubleSave = { ...middle, id: 'r2-copy', createdAt: day(5) }
const profile = mergeProfileEntries(null, [oldest, newest, middle, doubleSave])
assert.equal(profile.reports.length, 3, 'A double save of the same answer counts once.')
assert.deepEqual(profile.reports.map((report) => report.id), ['r3', 'r2', 'r1'], 'Newest first.')

const reminder = buildMistakeReminder(profile)
assert.ok(reminder)
assert.equal(reminder.testsCounted, 3)
assert.deepEqual(reminder.top.map((item) => item.type), ['article', 'plural'], 'Types in 2+ tests, most tests first.')
assert.equal(reminder.top[0].label, 'นามเอกพจน์นับได้ ต้องมี a / an')
assert.equal(reminder.top[0].detail, 'ลืม a / an', 'The tip names the exact slip inside the type.')
assert.equal(reminder.top[0].tests, 3)
assert.equal(reminder.top[0].times, 4)
assert.equal(reminder.top[0].inLastTest, true)
assert.equal(reminder.top[1].inLastTest, false, 'Not in the last test: the card can praise it.')
assert.equal(reminder.top[0].example.own, true, "The student's own sentence beats the fixed example.")
assert.equal(reminder.top[0].example.fromLastTest, true)
assert.equal(reminder.top[0].example.originalText, 'rely on smartphone', 'Their own sentence from the last test comes first.')
assert.equal(reminder.top[1].example.fromLastTest, false)
assert.ok(!reminder.top.some((item) => item.type === 'sentence'), 'Sentence problems (often speech-to-text) are never a repeat warning.')

// Two different slips of one type add up: "the" too many + "a" missing = one article habit.
const mixed = buildMistakeReminder(
  mergeProfileEntries(null, [
    entry('x1', 2, [mk('learn the English', 'learn English', 'article')]),
    entry('x2', 3, [mk('when I was child', 'when I was a child', 'article')])
  ])
)
assert.ok(mixed)
assert.deepEqual(mixed.top.map((item) => [item.type, item.tests]), [['article', 2]])
assert.equal(mixed.top[0].detail, 'ลืม a / an', 'Tip follows the sentence shown (the last test).')
assert.equal(reminder.lastTest.mistakeCount, 3)
assert.ok(
  !reminder.lastTest.items.some((item) => item.originalText === 'rely on smartphone'),
  'A sentence already shown in the top list is not repeated under "last time".'
)
assert.deepEqual(
  reminder.lastTest.items.map((item) => item.pattern),
  ['past-simple'],
  'Last test: clear grammar points only (sentence problems are often the speech-to-text).'
)
assert.equal(reminder.lastTest.items[0].isRepeat, false)

// A repeat with a different sentence last time is flagged as a repeat.
const repeatLast = buildMistakeReminder(
  mergeProfileEntries(profile, [entry('r5', 13, [mk('when I was student', 'when I was a student', 'article')])])
)
assert.ok(repeatLast)
assert.equal(repeatLast.top[0].example.originalText, 'when I was student')
assert.equal(repeatLast.lastTest.items.length, 0, 'Its only sentence is already in the top list.')

// One clean test after mistakes: the card says so.
const clean = mergeProfileEntries(profile, [entry('r4', 12, [])])
const cleanReminder = buildMistakeReminder(clean)
assert.ok(cleanReminder)
assert.equal(cleanReminder.lastTest.mistakeCount, 0)
assert.deepEqual(cleanReminder.lastTest.items, [])

// Only the newest reports keep example sentences; the profile stays small.
const manyReports = Array.from({ length: 50 }, (_, index) => entry(`m${index}`, 1 + (index % 28), [mk(`I try pasta ${index}`, `I tried pasta ${index}`, 'tense')]))
const big = mergeProfileEntries(null, manyReports)
assert.ok(big.reports.length <= 40)
assert.ok(big.reports.slice(10).every((report) => report.examples.length === 0))
assert.ok(JSON.stringify(big).length < 30_000, 'Profile file stays small.')
assert.equal(isCurrentProfile(big), true)
assert.equal(isCurrentProfile({ version: 0, reports: [] }), false, 'An old profile format gets rebuilt.')

// ── 5. "รู้ไหม?" loading facts ─────────────────────────────────────────────────────────
assert.equal(SPEAKING_LOADING_FACTS.length, 50, 'Exactly 50 loading facts.')
assert.equal(new Set(SPEAKING_LOADING_FACTS.map((item) => item.th)).size, 50, 'No fact is written twice.')
for (const area of ['data', 'fluency', 'vocabulary', 'grammar', 'pronunciation']) {
  assert.equal(SPEAKING_LOADING_FACTS.filter((item) => item.area === area).length, 10, `${area}: 10 facts`)
}
for (const item of SPEAKING_LOADING_FACTS) {
  assert.ok(item.th.startsWith('รู้ไหม? ') && item.th.length <= 130, `Keep it short: ${item.th}`)
  assert.ok(item.en.length > 8 && item.en.length <= 80, `Tip must be one short line: ${item.en}`)
  assert.ok(!/แอป|\bapp\b|%/i.test(item.th + item.en), `No "app" and no percentages: ${item.th}`)
}
// A student sees all 50 before any repeats: 8 loading screens in a row share no fact.
const memory = new Map<string, string>()
const factStore = { getItem: (key: string) => memory.get(key) ?? null, setItem: (key: string, value: string) => void memory.set(key, value) }
const seenFacts = new Set<string>()
const firstFacts: string[] = []
for (let session = 0; session < 8; session += 1) {
  const picked = pickLoadingFacts(factStore).slice(0, LOADING_FACTS_PER_SESSION)
  firstFacts.push(picked[0].th)
  for (const item of picked) {
    assert.ok(!seenFacts.has(item.th), 'A fact came back before the queue was used up.')
    seenFacts.add(item.th)
  }
}
assert.equal(seenFacts.size, 48)
assert.equal(pickLoadingFacts(factStore).length, 50, 'The queue reshuffles when it runs out.')
assert.equal(pickLoadingFacts(null).length, 50, 'No storage: still works.')
const mixedLines = mixLoadingMessages([{ th: 'a', en: 'a' }, { th: 'b', en: 'b' }, { th: 'c', en: 'c' }, { th: 'd', en: 'd' }], SPEAKING_LOADING_FACTS)
assert.equal(mixedLines.length, 4 + 2 * LOADING_FACT_TICKS, 'A fact after every two status lines.')
assert.equal(mixedLines[2].th, SPEAKING_LOADING_FACTS[0].th)

console.log('Speaking mistake + habit + repeat-reminder + loading-fact validation passed.')
