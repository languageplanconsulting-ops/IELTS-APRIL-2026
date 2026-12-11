/**
 * Unit test for the personalised "unlock next band" pipeline.
 * Run: node scripts/test-unlock-personalization.mjs
 *
 * Covers:
 *  - filterUnlockRewrites keeps verbatim quotes that apply a class technique, drops
 *    hallucinated / no-op / duplicate / empty / non-class ones, and caps the list.
 *  - buildChecklistUnlockItems emits personalised (isPersonalized) items when
 *    rewrites exist, and falls back to generic requirement lines when they don't.
 */
import { __testables } from '../server/index.mjs'

const { filterUnlockRewrites, buildChecklistUnlockItems } = __testables

let passed = 0
let failed = 0
const check = (name, cond) => {
  if (cond) {
    passed++
    console.log(`  ✓ ${name}`)
  } else {
    failed++
    console.log(`  ✗ ${name}`)
  }
}

// The learner's real transcript (already punctuated).
const transcript =
  'I like reading books because it is fun. My favourite place is my home. ' +
  'I usually go there every day after work to relax.'
const comparableSource = __testables.normalizeForQuoteMatch(transcript)

console.log('filterUnlockRewrites:')

// A mix of good, hallucinated, no-op, duplicate and empty items.
const modelItems = [
  {
    techniqueId: 'p1-yes-because-example',
    requirement: 'ใช้ complex sentence',
    originalText: 'I like reading books because it is fun.',
    improvedText: 'Definitely, I like reading books because it is fun. For example, I read every night before bed.',
    reasonThai: 'เพิ่มโครงสร้างซับซ้อนและคำศัพท์'
  },
  {
    // Hallucinated — never said "I hate swimming".
    techniqueId: 'p1-used-to-however',
    requirement: 'ยกระดับคำศัพท์',
    originalText: 'I hate swimming in the ocean.',
    improvedText: 'I am not fond of swimming.',
    reasonThai: 'x'
  },
  {
    // No-op — improved is identical to original (ignoring punctuation/case).
    techniqueId: 'p1-used-to-however',
    requirement: 'no change',
    originalText: 'My favourite place is my home.',
    improvedText: 'my favourite place is my home',
    reasonThai: 'x'
  },
  {
    // Duplicate of the first original.
    techniqueId: 'p1-used-to-however',
    requirement: 'dup',
    originalText: 'I like reading books because it is fun.',
    improvedText: 'Something else entirely.',
    reasonThai: 'x'
  },
  {
    // Valid second item.
    techniqueId: 'p1-used-to-however',
    requirement: 'เพิ่มคำเชื่อม',
    originalText: 'I usually go there every day after work to relax.',
    improvedText: 'I used to go there only on weekends. However, I now go there every day after work to relax.',
    reasonThai: 'ใช้ Pattern 1 I used to… However, I….'
  },
  {
    // Not a class technique (idioms) → dropped, even though the quote is real.
    techniqueId: 'use-idioms',
    requirement: 'ใช้สำนวน',
    originalText: 'My favourite place is my home.',
    improvedText: 'There is no place like home for me.',
    reasonThai: 'x'
  },
  {
    // No technique id at all → dropped.
    requirement: 'ยกระดับคำศัพท์',
    originalText: 'My favourite place is my home.',
    improvedText: 'My home is where I feel most comfortable.',
    reasonThai: 'x'
  },
  {
    // Empty improvedText → dropped.
    requirement: 'empty',
    originalText: 'My favourite place is my home.',
    improvedText: '',
    reasonThai: 'x'
  }
]

const filtered = filterUnlockRewrites(modelItems, comparableSource)
check('keeps only the 2 verbatim, useful rewrites', filtered.length === 2)
check('first kept item is the reading sentence', filtered[0]?.originalText.startsWith('I like reading'))
check('second kept item is the "go there" sentence', filtered[1]?.originalText.startsWith('I usually go there'))
check('drops the hallucinated "swimming" quote', !filtered.some((r) => /swimming/.test(r.originalText)))
check('carries requirement label + reasonThai', Boolean(filtered[0]?.requirement && filtered[0]?.reasonThai))
check('drops rewrites that are not a class technique', !filtered.some((r) => /no place like home|most comfortable/.test(r.improvedText)))
check('label is the class line, not the model wording', filtered[0]?.requirement !== 'ใช้ complex sentence' && filtered[0]?.techniqueId === 'p1-yes-because-example')
check('empty items array returns []', filterUnlockRewrites([], comparableSource).length === 0)

// Cap at MAX_UNLOCK_ITEMS (5): build 7 distinct valid sentences.
const longSource =
  'Sentence one alpha. Sentence two beta. Sentence three gamma. Sentence four delta. ' +
  'Sentence five epsilon. Sentence six zeta. Sentence seven eta.'
const longItems = ['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'zeta', 'eta'].map((w, i) => ({
  techniqueId: 'p1-used-to-however',
  requirement: `r${i}`,
  originalText: `Sentence ${['one', 'two', 'three', 'four', 'five', 'six', 'seven'][i]} ${w}.`,
  improvedText: `A much better sentence number ${i} indeed.`,
  reasonThai: 'ok'
}))
const capped = filterUnlockRewrites(longItems, __testables.normalizeForQuoteMatch(longSource))
check('caps the list at 5 items', capped.length === 5)

console.log('\nbuildChecklistUnlockItems:')

// With rewrites present → personalised items.
const personalised = buildChecklistUnlockItems({
  criterion: 'grammar',
  currentBand: 6,
  testMode: 'part2',
  punctuatedTranscript: transcript,
  questionBreakdown: [],
  plusOnePlan: [],
  unlockRewrites: filtered
})
check('returns one entry per rewrite', personalised.length === filtered.length)
check('every entry is isPersonalized', personalised.every((p) => p.isPersonalized === true))
check(
  'each carries originalText + improvedText (strikethrough + green)',
  personalised.every((p) => p.originalText && p.improvedText)
)
check('reasonThai is preserved for the Thai explanation', personalised[0]?.reasonThai.length > 0)

// With no rewrites → generic fallback, never marked personalised.
const generic = buildChecklistUnlockItems({
  criterion: 'grammar',
  currentBand: 6,
  testMode: 'part2',
  punctuatedTranscript: transcript,
  questionBreakdown: [],
  plusOnePlan: [],
  unlockRewrites: []
})
check('falls back to generic requirement lines', generic.length > 0)
check('fallback items are NOT personalised', generic.every((p) => p.isPersonalized === false))

console.log(`\n${passed} passed, ${failed} failed`)
process.exit(failed === 0 ? 0 : 1)
