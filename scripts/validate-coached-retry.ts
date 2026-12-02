import assert from 'node:assert/strict'
import { canUseFeature } from '../src/featureFlags'
import {
  buildCoachedRetryContext,
  buildCorrectedAnswer,
  buildFocusGroups,
  compareCoachedRetry,
  findMistakeSentence,
  isComparableRetry,
  isFixCorrect,
  pickFocusGroup,
  reportKeyFromAnswers,
  splitAroundQuote,
  toFirstLetterCue
} from '../src/speakingCoachedRetryLogic'

// A Part 1 answer shaped like the real reports (one question per answer, mistakes quoted verbatim).
const answers = [
  'Yes, I really enjoyed it. When I was younger I go to art class every Friday and I can draw anything I like.',
  "To be honest, not really. I am very busy, so I don't have a time to draw.",
  'The last time was about two months ago. I went to a exhibition in Bangkok and the pictures was very colourful.',
  'I prefer simple paintings, and they match with the style of my room.'
]
const mistakes = [
  { originalText: 'When I was younger I go to art class', correctedText: 'When I was younger, I went to art class', errorType: 'tense' },
  { originalText: 'I can draw anything I like', correctedText: 'I could draw anything I liked', errorType: 'tense' },
  { originalText: "I don't have a time to draw", correctedText: "I don't have time to draw", errorType: 'article' },
  { originalText: 'I went to a exhibition', correctedText: 'I went to an exhibition', errorType: 'article' },
  { originalText: 'the pictures was very colourful', correctedText: 'the pictures were very colourful', errorType: 'subject-verb' },
  { originalText: 'they match with the style of my room', correctedText: 'they match the style of my room', errorType: 'preposition' },
  { originalText: 'I went to a exhibition', correctedText: 'I went to an exhibition', errorType: 'article' }
]

// ── the switch: admin only until the owner releases it ────────────────────────────────────
assert.equal(canUseFeature('speakingCoachedRetry', 'admin'), true)
assert.equal(canUseFeature('speakingCoachedRetry', 'student'), false, 'Students must not see ซ้อมแก้ before release.')
assert.equal(canUseFeature('speakingCoachedRetry', 'trial'), false)
assert.equal(canUseFeature('speakingCoachedRetry', undefined), false)

// ── step 1: one focus type, a repeat type first ────────────────────────────────────────────
const groups = buildFocusGroups(mistakes)
assert.equal(groups.reduce((sum, group) => sum + group.items.length, 0), 6, 'A repeated quote counts once.')
assert.equal(pickFocusGroup(groups)?.type, 'tense', 'No history: the biggest group (tie keeps the grader order).')
assert.equal(pickFocusGroup(groups, ['article'])?.type, 'article', 'A repeat type wins.')
assert.equal(
  pickFocusGroup(buildFocusGroups([{ originalText: 'a gym course', correctedText: 'gym clothes', errorType: 'word-choice' }, ...mistakes.slice(5, 6)]))?.type,
  'preposition',
  'Word choice is mostly mishearing: never the default focus while something else exists.'
)
assert.equal(pickFocusGroup([]), null)

// ── step 2: the student makes the fix ──────────────────────────────────────────────────────
const exhibition = mistakes[3]
assert.equal(isFixCorrect('I went to an exhibition', exhibition), true)
assert.equal(isFixCorrect('i went to an exhibition.', exhibition), true, 'Case and full stops do not matter.')
assert.equal(isFixCorrect('I went to a exhibition', exhibition), false, 'Leaving it unchanged is not a fix.')
assert.equal(isFixCorrect('Last month I went to an exhibition', exhibition), true, 'A longer sentence with the fix is fine.')
assert.equal(isFixCorrect('', exhibition), false)
const addsWord = { originalText: 'art class', correctedText: 'the art class' }
assert.equal(isFixCorrect('I loved the art class', addsWord), true, 'When the fix only adds a word, the old words may stay.')
assert.equal(findMistakeSentence(answers, exhibition.originalText), 'I went to a exhibition in Bangkok and the pictures was very colourful.')
assert.deepEqual(splitAroundQuote('I went to a exhibition in Bangkok.', 'a exhibition'), {
  before: 'I went to ',
  mark: 'a exhibition',
  after: ' in Bangkok.'
})

// ── step 3: their own answer with every fix in, then first-letter cues ─────────────────────
const corrected = buildCorrectedAnswer(answers[2], mistakes)
assert.equal(
  corrected.map((piece) => piece.text).join(''),
  'The last time was about two months ago. I went to an exhibition in Bangkok and the pictures were very colourful.'
)
assert.deepEqual(corrected.filter((piece) => piece.fixed).map((piece) => piece.text), ['I went to an exhibition', 'the pictures were very colourful'])
const cue = toFirstLetterCue(corrected).map((piece) => piece.text).join('')
assert.ok(cue.startsWith('The l___ t___ was a____ two m_____ ago.'), cue)
assert.ok(cue.includes('I went to an exhibition'), 'Fixed parts stay in full.')

// ── step 4: record again and compare ───────────────────────────────────────────────────────
const fromKey = reportKeyFromAnswers(answers)
const focus = pickFocusGroup(groups, ['article'])!
const context = buildCoachedRetryContext({
  topicTitle: 'Art',
  testMode: 'part1',
  focus,
  groups,
  fromReportKey: fromKey,
  now: new Date('2026-12-02T10:00:00Z')
})
assert.equal(context.before.total, 6)
assert.equal(context.before.focusCount, 2)
const later = new Date('2026-12-02T11:00:00Z').getTime()
assert.equal(isComparableRetry(context, { topicTitle: 'Art', testMode: 'part1', reportKey: fromKey }, later), false, 'Never against itself.')
const retryAnswers = [
  'Yes, I really enjoyed it. When I was younger, I went to art class every Friday and I could draw anything I liked.',
  "To be honest, not really. I am very busy, so I don't have time to draw.",
  'The last time was about two months ago. I went to an exhibition in Bangkok and the pictures were very colourful.',
  'I prefer simple paintings, and they match with the style of my room. It make me calm.'
]
const retryKey = reportKeyFromAnswers(retryAnswers)
assert.equal(isComparableRetry(context, { topicTitle: 'art', testMode: 'part1', reportKey: retryKey }, later), true)
assert.equal(isComparableRetry(context, { topicTitle: 'Age', testMode: 'part1', reportKey: retryKey }, later), false, 'Other topic.')
assert.equal(
  isComparableRetry(context, { topicTitle: 'Part 1 - Art', testMode: 'part1', reportKey: retryKey }, later),
  true,
  'A saved report may carry the category name instead of the title.'
)
assert.equal(
  isComparableRetry(context, { topicTitle: 'Part 1 - Modern Art', testMode: 'part1', reportKey: retryKey }, later),
  true,
  'Ends with the same words: accepted (names are short, collisions are rare).'
)
assert.equal(
  isComparableRetry(context, { topicTitle: 'Artists', testMode: 'part1', reportKey: retryKey }, later),
  false,
  'Not just any title that starts the same.'
)
assert.equal(
  isComparableRetry(context, { topicTitle: 'Art', testMode: 'part1', reportKey: retryKey }, later + 3 * 864e5),
  false,
  'Too old.'
)
const result = compareCoachedRetry(
  context,
  [
    { originalText: 'they match with the style of my room', correctedText: 'they match the style of my room', errorType: 'preposition' },
    { originalText: 'It make me calm', correctedText: 'It makes me calm', errorType: 'subject-verb' }
  ],
  retryAnswers
)
assert.equal(result.beforeTotal, 6)
assert.equal(result.afterTotal, 2)
assert.equal(result.focusBefore, 2)
assert.equal(result.focusAfter, 0)
assert.equal(result.notRepeated, 5, 'Five old wrong phrases were not said again.')
assert.equal(result.saidRight, 5)
assert.equal(result.newMistakes, 1, '"It make me calm" is new.')
assert.equal(result.passed, true, '2 or fewer left = pass.')

console.log('coached retry checks passed')
