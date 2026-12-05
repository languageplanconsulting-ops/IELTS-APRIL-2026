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
import { buildMistakeReminder, buildProfileEntry, findRuleRepeats, isCurrentProfile, mergeProfileEntries } from '../server/speakingMistakeReminder.mjs'
import { SPEAKING_MISTAKE_RULES, matchSpeakingMistakeRule, speakingMistakeRuleById } from '../server/speakingMistakeRules.mjs'
import { formatThaiShortDate, orderRepeatsFirst, withMistakeRule } from '../src/speakingMistakeRuleFill'
import { canUseFeature } from '../src/featureFlags'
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

// ── 4b. one short rule per mistake (Dec 2026, checked on 842 real mistakes) ────────────
// "because of we need" used to get the a / an tip. Each case: wrong → right, the grader's label,
// the rule the card must show (null = no rule line; the grader's own Thai reason is shown).
for (const [key, rule] of Object.entries(SPEAKING_MISTAKE_RULES)) {
  assert.ok(rule.ruleTh && rule.example, `${key}: rule and example are required`)
  assert.ok(rule.ruleTh.length <= 90, `${key}: keep the rule to one short line`)
  assert.ok(!/แอป|ไวยากรณ์/.test(rule.ruleTh), `${key}: plain words only`)
}
const ruleCases: Array<[string, string, string, string | null]> = [
  ['because of we need to prepare for interview.', 'because we need to prepare for the interview.', 'preposition, article', 'because-of'],
  ['All I think every people should go to work early', 'I think all people should go to work early', 'word order', 'every-all'],
  ['and.Since then, it has become one of my favorite place in my life.', 'and. Since then, it has become one of my favorite places in my life.', 'punctuation, plural', 'one-of-plural'],
  ['So I ask for my parents to tucks me to their.', 'So I ask my parents to take me there.', 'verb pattern', 'ask-someone'],
  ['Moreover.Dairy routines makes me sleep on time', 'Moreover, daily routines make me sleep on time', 'punctuation, spelling, subject-verb agreement', 'verb-no-s'],
  ['my hometown is famous in elephant', 'my hometown is famous for elephants', 'preposition และ plural', 'pair:famous-for'],
  ['the citizen', 'the citizens', 'plural', 'plural-general'],
  ['school is quite near nearby their house', 'school is quite near their house', 'word choice', null],
  ['when I was child', 'when I was a child', 'article', 'a-an-missing'],
  ['As for restaurant itself', 'As for the restaurant itself', 'article', 'the-missing'],
  ['learn the English', 'learn English', 'article', 'the-extra'],
  ['buy a clothes', 'buy clothes', 'article', 'a-an-extra'],
  ['many city', 'many cities', 'plural', 'plural-after-many'],
  ['buying thing', 'buying things', 'plural', 'plural-general'],
  ['more informations', 'more information', 'plural', 'no-s:information'],
  ['It have', 'It has', 'subject-verb agreement', 'verb-s'],
  ['If the clothes is affordable', 'If the clothes are affordable', 'subject-verb agreement', 'verb-no-s'],
  ['I think it\'s depends on the people', 'I think it depends on the people', 'subject-verb agreement', 'be-plus-verb'],
  ['I\'m consider myself', 'I consider myself', 'auxiliary verb', 'be-plus-verb'],
  ['I try pasta', 'I tried pasta', 'tense', 'past-story'],
  ['I never spend', 'I have never spent', 'tense', 'have-v3'],
  ['the music has change a lot', 'the music has changed a lot', 'tense', 'have-v3'],
  ['I still remembered', 'I still remember', 'tense', 'present-habit'],
  ['Is also easy to use.', 'It is also easy to use.', 'missing subject', 'need-subject'],
  ['my mom gave.', 'my mom gave it.', 'article', 'need-object'],
  ['When I taking a shower', 'When I am taking a shower', 'verb form', 'be-adjective'],
  ['spend all day to read', 'spend all day reading', 'verb form', 'spend-ing'],
  ['I prefer go to the Gmail application', 'I prefer to go to the Gmail application', 'infinitive', 'to:prefer'],
  ['and didn\'t did something', 'and didn\'t do something', 'verb form', 'did-v1'],
  ['match to the way', 'match the way', 'verb-pattern', 'no-prep:match'],
  ['discuss about his ideas', 'discuss his ideas', 'preposition', 'no-prep:discuss'],
  ['travel Italy', 'travel to Italy', 'preposition', 'go-to-place'],
  ['in the internet', 'on the internet', 'preposition', 'on-internet'],
  ['During weekdays', 'On weekdays', 'preposition', 'on-day'],
  ['spend a lot of money for clothes', 'spend a lot of money on clothes', 'preposition', 'pair:spend-on'],
  ['economy recession', 'economic recession', 'word form', 'adjective-form'],
  ['try to not think', 'try not to think', 'word-order', null],
  ['I and him', 'he and I', 'pronoun', null],
  ['I listen music every day', 'I listen to music every day', 'preposition', 'pair:listen-to'],
  ['I listen to musics', 'I listen to music', 'plural', 'no-s:music'],
  ['I want more water', 'I want some water', 'word choice', null],
  ['I go to home after school', 'I go home after school', 'preposition', 'no-prep-place'],
  ['in last year I went to Japan', 'last year I went to Japan', 'preposition', 'no-prep-time'],
  ['I enjoy to play football', 'I enjoy playing football', 'verb pattern', 'ing:enjoy'],
  ['I can goes there', 'I can go there', 'verb form', 'modal-v1'],
  ['I want to went there', 'I want to go there', 'verb form', 'to-v1'],
  ['I born in Khon Kaen', 'I was born in Khon Kaen', 'passive', 'born'],
  ['It call som tam', 'It is called som tam', 'passive', 'passive'],
  ['I interest in music', 'I am interested in music', 'verb form', 'feel-ed'],
  ['I am agree', 'I agree', 'verb form', 'be-plus-verb'],
  ['I very like it', 'I really like it', 'word order', 'very-like'],
  ['In my city have many temples', 'There are many temples in my city', 'sentence structure', 'there-is-have'],
  ['there is many shops', 'there are many shops', 'subject-verb agreement', 'there-are'],
  ['Although it rained but we went out', 'Although it rained, we went out', 'sentence structure', 'although-but'],
  ['It makes me to feel happy', 'It makes me feel happy', 'verb pattern', 'make-let'],
  ['I go to shopping', 'I go shopping', 'verb pattern', 'go-ing'],
  ['I use to play football', 'I used to play football', 'tense', 'used-to'],
  ['I live here since 3 years', 'I have lived here for 3 years', 'tense', 'since-for-time'],
  ['in Monday', 'on Monday', 'preposition', 'on-day'],
  ['at Bangkok', 'in Bangkok', 'preposition', 'in-place'],
  ['It is more cheaper', 'It is cheaper', 'comparative', 'more-er'],
  ['it is most beautiful place', 'it is the most beautiful place', 'article', 'the-most'],
  ['a apple', 'an apple', 'article', 'a-an-sound'],
  ['I am boring at home', 'I am bored at home', 'word form', 'ed-ing'],
  ['she speaks English fluent', 'she speaks English fluently', 'word form', 'adverb-ly'],
  ['he is a friend person', 'he is a friendly person', 'word form', 'adjective-form'],
  ['My mother, he likes cooking', 'My mother, she likes cooking', 'pronoun', 'he-she'],
  ['lot of people', 'a lot of people', 'article', 'a-lot-of'],
  ['most of people like it', 'most people like it', 'article', 'most-of'],
  ['almost people like it', 'most people like it', 'word choice', 'almost'],
  ['many peoples', 'many people', 'plural', 'people'],
  ['He go to school', 'He goes to school', 'subject-verb agreement', 'verb-s'],
  ['I watch it in YouTube', 'I watch it on YouTube', 'preposition', 'on-internet'],
  ['in the other hand', 'on the other hand', 'preposition', 'phrase:on the other hand'],
  ['I want go abroad', 'I want to go abroad', 'infinitive', 'to:want'],
  ['good at cook', 'good at cooking', 'verb form', 'prep-ing'],
  ['I look forward to see you', 'I look forward to seeing you', 'verb form', 'forward-to-ing'],
  ['say me the truth', 'tell me the truth', 'word choice', 'tell-say'],
  ['I do my homework yesterday', 'I did my homework yesterday', 'tense', 'past-story'],
  ['If I have time, I will travel', 'If I had time, I would travel', 'tense', 'if-would'],
  ['teachers still be a role model', 'teachers are still role models', 'verb-pattern', 'verb-no-s'],
  ['my families', 'my family', 'plural', 'extra-s'],
  ['each nationalities', 'each nationality', 'plural', 'singular-after-each'],
  ['a part of the societies', 'a part of society', 'plural', 'uncountable'],
  ['or just searching the search engine', 'or just search the search engine', 'verb pattern', 'parallel'],
  ['like go camping', 'like going camping', 'verb pattern', 'ing-after'],
  ['while use', 'while using', 'verb pattern', 'ing-after'],
  ['is that, kind of like, took me back', 'is that, kind of like, it took me back', 'missing subject', 'need-subject'],
  ['I\'m both a lot of clothes every every month', 'I buy a lot of clothes every month', 'word choice', null],
  ['But however', 'However', 'conjunction', 'but-however'],
  ['so because normally', 'because normally', 'conjunction', 'because-so'],
  ['Since I was born there, so I went', 'Since I was born there, I went', 'sentence-structure', 'because-so'],
  ['and brush my teeth', 'and brushing my teeth', 'parallelism', 'parallel'],
  ['like working or exercise', 'like working or exercising', 'parallelism', 'parallel'],
  ['learns and understand', 'learn and understand', 'verb form', 'parallel'],
  ['the only one gave me advice', 'the only one who gave me advice', 'relative clause', 'who-which'],
  ['reminds me the', 'reminds me of the', 'preposition', 'pair:remind-of'],
  ['subscribe them', 'subscribe to them', 'preposition', 'pair:subscribe-to'],
  ['The topic we talk', 'The topic we talk about', 'preposition', 'pair:talk-about'],
  ['I\'ve never thought before', 'I\'ve never thought about before', 'preposition', 'pair:think-about'],
  ['arrive school', 'arrive at school', 'preposition', 'pair:arrive-at'],
  ['I work at the restaurant manager', 'I work as a restaurant manager', 'preposition', 'pair:work-as'],
  ['get access on some contents', 'get access to some content', 'preposition', 'pair:access-to'],
  ['in her earlier birthdays', 'on her earlier birthdays', 'preposition', 'on-day'],
  ['on my free time', 'in my free time', 'preposition', 'phrase:in my free time'],
  ['in the end of the day', 'at the end of the day', 'preposition', 'phrase:at the end of'],
  ['Apart of that', 'Apart from that', 'preposition', 'phrase:apart from'],
  ['good at the field they teach', 'good in the field they teach', 'preposition', 'in-place'],
  ['the most hardest language', 'the hardest language', 'word-form', 'most-est'],
  ['the more popular applications', 'the most popular application', 'superlative', 'the-most'],
  ['I was mature than them', 'I was more mature than them', 'missing-word', 'more-er'],
  ['Italy language', 'Italian language', 'word-form', 'adjective-form'],
  ['digestion system', 'digestive system', 'word-form', 'adjective-form'],
  ['It\'s really benefit for me to', 'It\'s really beneficial for me to', 'word form', 'adjective-form'],
  ['need to be more responsibilities', 'need to be more responsible', 'word-form', 'adjective-form'],
  ['have the negatively effect', 'have a negative effect', 'word class', 'adjective-form'],
  ['adventure places', 'adventurous places', 'word form', 'adjective-form'],
  ['time for do', 'time to do', 'infinitive', 'for-to'],
  ['for me for relaxing', 'for me to relax', 'preposition', 'for-to'],
  ['I have not many opportunities', 'I do not have many opportunities', 'word order', 'do-not'],
  ['they are many types', 'there are many types', 'word-choice', 'there-is-have'],
  ['even I was not good at', 'even though I was not good at it', 'conjunction', 'even-though'],
  ['Even if', 'Even though', 'sentence-structure', 'even-though'],
  ['as YouTube or Netflix', 'such as YouTube or Netflix', 'preposition', 'such-as'],
  ['such as you could learn better', 'for example, you could learn better', 'conjunction', 'such-as'],
  ['if that closes are very expensive', 'if those clothes are very expensive', 'demonstrative pronoun', 'this-these'],
  ['I have been working about five years', 'I have been working for about five years', 'preposition', 'since-for-time'],
  ['with cleans my face', 'with cleaning my face', 'verb form', 'prep-ing'],
  ['on every single day', 'every single day', 'preposition', 'no-prep-time'],
  ['depending on which I would like to do in that day', 'depending on which I would like to do that day', 'preposition', 'no-prep-time'],
  ['the province which is connected to Bangkok', 'the province that is connected to Bangkok', 'sentence-structure', null],
  ['I think I have a passionate about fashion', 'I think I am passionate about fashion', 'word form', null],
  ['understanding cultural', 'understanding culture', 'word form', null],
  ['a koala shirt', 'a polo shirt', 'spelling', null],
  ['I think it it depends on.', 'I think it depends on.', 'repetition', null],
]
for (const [original, corrected, label, expected] of ruleCases) {
  const rule = matchSpeakingMistakeRule({ originalText: original, correctedText: corrected, errorType: label })
  assert.equal(rule ? rule.id : null, expected, `"${original}" → "${corrected}" should get rule ${expected}`)
  if (expected) assert.ok(speakingMistakeRuleById(expected)?.ruleTh, `${expected}: the id must turn back into its rule`)
}
assert.equal(
  matchSpeakingMistakeRule({ originalText: 'because of we need', correctedText: 'because we need', errorType: 'article' })?.ruleTh,
  'because + ประโยค · because of + คำนาม'
)
assert.equal(speakingMistakeRuleById('pair:famous-for')?.ruleTh, 'famous ต้องตามด้วย for เสมอ')
assert.equal(speakingMistakeRuleById('no-prep:discuss', 'about')?.ruleTh, 'discuss + สิ่งที่ตามมาได้เลย ไม่ต้องมี about')
assert.equal(speakingMistakeRuleById('made-up'), null)

// "ผิดซ้ำ": the same rule in an earlier test, even with other words.
const ruleEntry = (id: string, n: number, mistakes: ReturnType<typeof mk>[]) =>
  buildProfileEntry({ id, createdAt: day(n), testMode: 'part1', topicTitle: 'Hometown', mistakes })
const ruleProfile = mergeProfileEntries(null, [
  ruleEntry('t1', 6, [mk('because of we need to prepare', 'because we need to prepare', 'preposition, article')]),
  ruleEntry('t2', 8, [mk('my hometown is famous in elephant', 'my hometown is famous for elephants', 'preposition')]),
  ruleEntry('t3', 9, [mk('because of I like it', 'because I like it', 'preposition')])
])
assert.deepEqual(ruleProfile.reports[0].rules, { 'because-of': 1 })
const repeats = findRuleRepeats(ruleProfile, ['because-of', 'pair:famous-for', 'one-of-plural'])
assert.equal(repeats['because-of'].times, 3, 'Two earlier tests + this one.')
assert.equal(repeats['because-of'].lastOriginal, 'because of I like it', 'The newest earlier sentence is shown.')
assert.equal(repeats['pair:famous-for'].times, 2)
assert.equal(repeats['one-of-plural'], undefined, 'Never broken before: no warning.')
assert.equal(findRuleRepeats(ruleProfile, ['because-of'], { excludeId: 't3' })['because-of'].times, 2, 'The new report never counts itself.')
assert.deepEqual(findRuleRepeats({ version: 1, reports: [] }, ['because-of']), {}, 'An old profile is rebuilt first, not trusted.')
const ruleReminder = buildMistakeReminder(ruleProfile)
assert.ok(ruleReminder)
assert.deepEqual(ruleReminder.rules.map((item) => [item.id, item.tests]), [['because-of', 2]], 'Rules in 2+ tests only.')
assert.equal(ruleReminder.rules[0].own?.originalText, 'because of I like it')
assert.equal(ruleReminder.rules[0].inLastTest, true)

// ── 4c. the report side: rule + "ผิดซ้ำ" fields reach only accounts that have the feature ─────
assert.equal(canUseFeature('speakingMistakeRules', 'admin'), true)
assert.equal(canUseFeature('speakingMistakeRules', 'student'), false, 'Students see rules only after the owner approves.')
{
  const stamped = {
    originalText: 'because of I like it',
    correctedText: 'because I like it',
    errorType: 'sentence-structure',
    ruleId: 'because-of',
    ruleTh: 'because + ประโยค · because of + คำนาม',
    ruleExample: 'because it rained · because of the rain',
    repeat: { times: 3, lastAt: '2026-10-06T10:00:00+07:00', lastOriginal: 'because of we need', lastCorrected: 'because we need' }
  }
  const hidden = withMistakeRule(stamped, false)
  assert.equal(hidden.ruleTh, undefined, 'Feature off: no rule line.')
  assert.equal(hidden.repeat, undefined, 'Feature off: no ผิดซ้ำ bar.')
  assert.equal(hidden.originalText, stamped.originalText)
  const shown = withMistakeRule(stamped, true)
  assert.equal(shown.ruleId, 'because-of')
  assert.equal(shown.repeat?.times, 3)
  assert.equal(shown.repeat?.lastOriginal, 'because of we need')
  // An old report (no ruleId) gets its rule from the matcher; no history → no repeat.
  const old = withMistakeRule({ originalText: 'one of my favorite place', correctedText: 'one of my favorite places', errorType: 'plural' }, true)
  assert.equal(old.ruleId, 'one-of-plural')
  assert.equal(old.repeat, undefined)
  // A made-up id from a tampered payload is ignored and re-matched.
  assert.equal(withMistakeRule({ ...stamped, ruleId: 'made-up', ruleTh: 'x' }, true).ruleId, 'because-of')
  // times 1 is not a repeat.
  assert.equal(withMistakeRule({ ...stamped, repeat: { times: 1 } }, true).repeat, undefined)
  // No rule fits (word choice) → no rule line; the card keeps the grader's reason.
  assert.equal(withMistakeRule({ originalText: 'As for sharing my itself', correctedText: 'As for sharing myself', errorType: 'word-choice', reasonThai: 'r' }, true).ruleTh, undefined)
  const ordered = orderRepeatsFirst([
    { originalText: 'a', correctedText: 'b' },
    { originalText: 'c', correctedText: 'd', repeat: { times: 2 } },
    { originalText: 'e', correctedText: 'f', repeat: { times: 4 } },
    { originalText: 'g', correctedText: 'h' }
  ])
  assert.deepEqual(ordered.map((item) => item.originalText), ['e', 'c', 'a', 'g'], 'Most-repeated rules first, the rest keep their order.')
  assert.equal(formatThaiShortDate('2026-10-06T10:00:00+07:00'), '6 ต.ค.')
  assert.equal(formatThaiShortDate(''), '')
  assert.equal(formatThaiShortDate('not a date'), '')
}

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
