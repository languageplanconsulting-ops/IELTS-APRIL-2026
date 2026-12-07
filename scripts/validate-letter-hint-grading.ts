// Every letter-hint blank must be markable as right.
// The blank shows letters only ("in-person" → "inp _ _ _ _ _"), so the learner types the
// missing letters and the input sends prefix + tail. That value must grade as correct.
import assert from 'node:assert/strict'
import { WRITING_GUIDED_BUILDERS } from '../src/writingGuidedBuilder'
import { hardenTask1Exercise } from '../src/writingTask1Harden'
import { WRITING_TASK2_PROMPTS } from '../src/writingTask2Data'
import { getDenseWritingTask2Builder } from '../src/writingTask2Dense'
import { hardenAcademicTask2Exercise } from '../src/writingTask2Harden'
import { buildLetterHintMask, isLetterHintBlank, matchesLetterHintAnswer } from '../src/writingLetterHint'

// The helper itself.
assert.ok(matchesLetterHintAnswer('inperson', ['in-person']), 'in-person typed as letters')
assert.ok(matchesLetterHintAnswer('petrolpowered', ['petrol-powered']), 'petrol-powered typed as letters')
assert.ok(matchesLetterHintAnswer('anumberof', ['a number of']), 'multi-word answer typed as letters')
assert.ok(matchesLetterHintAnswer('Motivation ', ['motivation']), 'case and edge spaces ignored')
assert.ok(!matchesLetterHintAnswer('motivaton', ['motivation']), 'a misspelling stays wrong')
assert.ok(!matchesLetterHintAnswer('', ['in-person']), 'empty stays wrong')

type AnyBlank = { kind?: string; focus?: string; base?: string; answers?: string[] }
const typedByLearner = (answer: string) => {
  const mask = buildLetterHintMask(answer)
  const letters = answer.replace(/[^A-Za-z]/g, '')
  return mask.prefix + letters.slice(mask.prefix.length)
}

let checked = 0
let withSymbols = 0
const failures: string[] = []
const checkBlank = (where: string, blank: AnyBlank) => {
  if (!isLetterHintBlank(blank) || !blank.answers?.length) return
  const answer = blank.answers[0]
  checked += 1
  if (/[^A-Za-z]/.test(answer.trim())) withSymbols += 1
  if (!matchesLetterHintAnswer(typedByLearner(answer), blank.answers)) failures.push(`${where}: "${answer}"`)
}

for (const raw of WRITING_GUIDED_BUILDERS) {
  const exercise = hardenTask1Exercise(raw, { maxLetterHints: 14 })
  for (const step of exercise.steps)
    for (const segment of step.segments) if (segment.kind === 'blank') checkBlank(`Task 1 ${raw.promptId}`, segment.blank)
}

for (const prompt of WRITING_TASK2_PROMPTS) {
  const raw = getDenseWritingTask2Builder(prompt.id)
  if (!raw) continue
  const exercise = hardenAcademicTask2Exercise(raw, prompt.vocab, {
    maxVocabMcq: 20,
    vocabFillMode: 'letter-hint',
    preferLetterHint: true
  })
  for (const step of exercise.steps)
    for (const segment of step.segments) if (segment.kind === 'blank') checkBlank(`Task 2 ${prompt.id}`, segment.blank as AnyBlank)
}

assert.ok(checked > 0, 'Found no letter-hint blanks to check.')
assert.deepEqual(failures, [], `Letter-hint blanks that can never be marked right:\n${failures.join('\n')}`)
console.log(`letter-hint grading OK: ${checked} blanks, ${withSymbols} with a hyphen/space/apostrophe`)
