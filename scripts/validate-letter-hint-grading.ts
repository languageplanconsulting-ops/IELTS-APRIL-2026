// Every letter-hint blank must be markable as right.
// The blank shows letters only ("in-person" → "inp _ _ _ _ _"), so the learner types the
// missing letters and the input sends prefix + tail. That value must grade as correct.
import assert from 'node:assert/strict'
import { WRITING_GUIDED_BUILDERS } from '../src/writingGuidedBuilder'
import { hardenTask1Exercise } from '../src/writingTask1Harden'
import { WRITING_TASK2_PROMPTS } from '../src/writingTask2Data'
import { getDenseWritingTask2Builder } from '../src/writingTask2Dense'
import { hardenAcademicTask2Exercise } from '../src/writingTask2Harden'
import {
  addPromptContextToExplains,
  buildLetterHintMask,
  isLetterHintBlank,
  matchesLetterHintAnswer,
  resolveThaiMeaning
} from '../src/writingLetterHint'
import { WGB2_NO_ARTICLE } from '../src/writingTask2Builder'
import { GENERAL_TASK1_PROMPTS_BY_REGISTER } from '../src/writingGeneralTask1Data'
import { buildSentenceSegments } from '../src/generalTask1Blanks'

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

// ── Every word blank shows a คำใบ้ (Thai meaning) — same lookups as the screens ─────────────
// Task 1: WritingGuidePage · Task 2: WritingTask2Practice · GT Task 1 letters: GeneralTask1LetterPractice.
// Only punctuation / comma-position blanks have no word, so they have no pill.
let wordBlanks = 0
const noHint: string[] = []
type HintBlank = { kind: string; answer?: string; answers?: string[]; thaiMeaning?: string; explain?: string; focus?: string; base?: string }
const needHint = (where: string, blank: HintBlank, gloss: string) => {
  wordBlanks += 1
  if (!gloss.trim()) noHint.push(`${where}: "${blank.answers?.[0] ?? blank.answer}"`)
}
for (const raw of WRITING_GUIDED_BUILDERS) {
  const exercise = addPromptContextToExplains(hardenTask1Exercise(raw, { maxLetterHints: 14 }), { promptText: '', task: 1 })
  for (const step of exercise.steps)
    for (const segment of step.segments) {
      if (segment.kind !== 'blank') continue
      const blank = segment.blank as HintBlank
      if (isLetterHintBlank(blank)) {
        needHint(`Task 1 ${raw.promptId}`, blank, resolveThaiMeaning(blank.answers![0], blank.kind === 'type' ? blank.thaiMeaning : undefined, blank.explain))
      } else if (blank.kind === 'select') needHint(`Task 1 ${raw.promptId}`, blank, resolveThaiMeaning(blank.answer!))
      else if (blank.kind === 'type') needHint(`Task 1 ${raw.promptId}`, blank, resolveThaiMeaning(blank.answers![0]))
    }
}
for (const prompt of WRITING_TASK2_PROMPTS) {
  const raw = getDenseWritingTask2Builder(prompt.id)
  if (!raw) continue
  const vocabGloss: Record<string, string> = {}
  for (const item of prompt.vocab) vocabGloss[item.word.trim().toLowerCase()] = item.thaiMeaning?.trim() || ''
  const exercise = addPromptContextToExplains(
    hardenAcademicTask2Exercise(raw, prompt.vocab, { maxVocabMcq: 20, vocabFillMode: 'letter-hint', preferLetterHint: true }),
    { promptText: prompt.questionText, task: 2 }
  )
  for (const step of exercise.steps)
    for (const segment of step.segments) {
      if (segment.kind !== 'blank') continue
      const blank = segment.blank as HintBlank
      const word = (blank.kind === 'type' ? blank.answers?.[0] : blank.answer) || ''
      if (blank.kind === 'type' && isLetterHintBlank(blank)) {
        needHint(`Task 2 ${prompt.id}`, blank, resolveThaiMeaning(word, blank.thaiMeaning, blank.explain))
      } else if (blank.kind === 'select' || blank.kind === 'type' || blank.kind === 'drag') {
        if (word === WGB2_NO_ARTICLE) continue // has its own fixed hint
        needHint(`Task 2 ${prompt.id}`, blank, resolveThaiMeaning(word, vocabGloss[word.trim().toLowerCase()]))
      }
    }
}
for (const prompts of Object.values(GENERAL_TASK1_PROMPTS_BY_REGISTER))
  for (const prompt of prompts)
    prompt.paragraphs.forEach((paragraph, paragraphIndex) =>
      paragraph.sentences.forEach((sentence, sentenceIndex) => {
        for (const segment of buildSentenceSegments(sentence, prompt.register, paragraphIndex, sentenceIndex, prompt.practicalVocab)) {
          if (segment.kind !== 'blank') continue
          const blank = segment.blank as HintBlank
          const gloss = blank.kind === 'letter-hint' ? resolveThaiMeaning(blank.answer!, blank.thaiMeaning) : resolveThaiMeaning(blank.answer!)
          needHint(`GT Task 1 ${prompt.id}`, blank, gloss)
        }
      })
    )
assert.ok(wordBlanks > 0, 'Found no word blanks to check for hints.')
assert.deepEqual(
  [...new Set(noHint)].slice(0, 60),
  [],
  `${noHint.length} blanks show no คำใบ้ — add the word to src/writingThaiGlossExtra.ts:\n`
)
console.log(`every word blank has a คำใบ้: ${wordBlanks} blanks`)

assert.ok(checked > 0, 'Found no letter-hint blanks to check.')
assert.deepEqual(failures, [], `Letter-hint blanks that can never be marked right:\n${failures.join('\n')}`)
console.log(`letter-hint grading OK: ${checked} blanks, ${withSymbols} with a hyphen/space/apostrophe`)
