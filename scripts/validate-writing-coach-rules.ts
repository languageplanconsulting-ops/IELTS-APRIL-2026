import assert from 'node:assert/strict'
import React, { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { WritingCoachRules } from '../src/WritingCoachRulesPanel'
import {
  WRITING_COACH_RULES,
  WRITING_COACH_RULE_BY_ID,
  getTask1CoachRules,
  getTask2CoachRules,
  type CoachExample
} from '../src/writingCoachRules'
import { BLANK_COACH_TH, STEP_COACH_TH, STEP_COACH_TH_BY_KIND } from '../src/writingGuidedBuilder'
import { WGB2_BLANK_COACH_TH, WGB2_STEP_COACH_TH } from '../src/writingTask2Builder'
import {
  COACH_RULE_LESSONS,
  TASK1_FOCUS_LESSON,
  TASK2_FOCUS_LESSON,
  WRITING_LESSON,
  coachRuleSourceLine,
  task1StepLesson,
  task2StepLesson,
  writingLessonSheets,
  writingLessonSource,
  writingLessonUrl
} from '../src/writingCourseSources'
import { Task2PatternPicker } from '../src/Task2PatternPicker'
import { WritingPatternPicker } from '../src/WritingPatternPicker'
import { WRITING_TASK1_SECTIONS, getWritingTask1ExamStem } from '../src/writingGuideData'
import { getTask1StepCoachTh, getWritingGuidedBuilder } from '../src/writingGuidedBuilder'
import { hardenTask1Exercise } from '../src/writingTask1Harden'
import {
  TASK1_TRANSITIONS,
  TASK1_TYPE_GUIDES,
  TASK1_TYPE_ORDER,
  task1PatternPlan,
  task1PlanNoteTh,
  task1QuestionLine,
  task1TypeLessons,
  task1TypeOf,
  task1WrongPickTh
} from '../src/writingTask1Coach'
import { WRITING_TASK2_PROMPTS } from '../src/writingTask2Data'
import { TASK2_TYPE_GUIDES, TASK2_TYPE_ORDER, getTask2StepCoach, parseTask2Question } from '../src/writingTask2Coach'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

// tsx uses the classic JSX transform for the component file, which expects React in scope.
;(globalThis as { React?: unknown }).React = React

// ── structure ───────────────────────────────────────────────────────────────────────────
const ids = WRITING_COACH_RULES.map((rule) => rule.id)
assert.equal(new Set(ids).size, ids.length, 'Rule ids must be unique.')

// Task 1 SOP (CLAUDE.md): body sentences open with a taught opener or one of the 8 transitions.
const ALLOWED_TASK1_STARTS = [
  'Starting with',
  'In terms of',
  'Starting in',
  'From ',
  'However,',
  'On the other hand,',
  'In contrast,',
  'Likewise,',
  'Similarly,',
  'Interestingly,',
  'Surprisingly,',
  'It is interesting to note that ',
  'It is noticeable that ',
  'Overall, it can be clearly observed that '
]
const BANNED_TASK1_STARTS =
  /^(By contrast|By comparison|Notably|Together|Meanwhile|Moreover|Furthermore|In addition|Although|While|The remaining|This gap)\b/
const OVERVIEW_OPENER = 'Overall, it can be clearly observed that '

const checkExamples = (ruleId: string, task: 1 | 2, examples: CoachExample[] | undefined) => {
  if (!examples) return
  assert.equal(examples.length, 3, `${ruleId}: Task ${task} must have exactly 3 examples.`)
  examples.forEach((example) => {
    const where = `${ruleId} / Task ${task}: "${example.en.slice(0, 50)}…"`
    assert.ok(example.en.trim().length > 10, `${where} is empty.`)
    if (example.mark) assert.ok(example.en.includes(example.mark), `${where} — mark "${example.mark}" is not in the sentence.`)
    if (/respectively/i.test(example.en)) {
      assert.ok(/, respectively/.test(example.en), `${where} — "respectively" needs a comma before it.`)
    }
    if (task !== 1) return

    assert.ok(!BANNED_TASK1_STARTS.test(example.en), `${where} — opener is not on the SOP list.`)
    if (ruleId === 'overview' || ruleId === 'trend') {
      assert.ok(example.en.startsWith(OVERVIEW_OPENER), `${where} — an Overview must open with "${OVERVIEW_OPENER}…".`)
      assert.ok(!/\d/.test(example.en), `${where} — an Overview has no numbers.`)
      assert.ok(!/contrasting with|leaving other sources|highlighting/i.test(example.en), `${where} — banned Overview phrase.`)
    } else if (ruleId === 'intro' || ruleId === 'paraphrase') {
      assert.ok(example.en.startsWith('The '), `${where} — an Introduction starts with "The [chart]".`)
      assert.ok(!/[.!?]\s+[A-Z]/.test(example.en), `${where} — an Introduction is ONE sentence.`)
      assert.ok(!/presenting|allowing|highlighting/i.test(example.en), `${where} — no extra clause after the Introduction.`)
      assert.ok(!/included in the data|across the categories/i.test(example.en), `${where} — filler "included in the data" is not taught.`)
    } else {
      assert.ok(
        ALLOWED_TASK1_STARTS.some((start) => example.en.startsWith(start)),
        `${where} — Task 1 body sentences must start with a taught opener or an allowed transition.`
      )
    }
  })
}

WRITING_COACH_RULES.forEach((rule) => {
  assert.ok(rule.titleTh && rule.oneLineTh, `${rule.id}: needs a title and a one-line summary.`)
  assert.ok(rule.stepsTh.length >= 2, `${rule.id}: needs at least 2 how-to steps.`)
  assert.ok(rule.task1 || rule.task2, `${rule.id}: needs examples for at least one task.`)
  checkExamples(rule.id, 1, rule.task1)
  checkExamples(rule.id, 2, rule.task2)

  // Letter-hint examples: the visible letters + the dashes must add up to the answer.
  if (rule.id === 'letter-hint') {
    ;[...(rule.task1 || []), ...(rule.task2 || [])].forEach((example) => {
      const hint = /([A-Za-z]+)(_(?: _)*)/.exec(example.en)
      const answer = /→ (\w+)/.exec(example.noteTh || '')?.[1]
      assert.ok(hint && answer, `letter-hint: could not read "${example.en}".`)
      const [, shown, dashes] = hint as RegExpExecArray
      assert.ok(answer!.startsWith(shown), `letter-hint: "${shown}" is not the start of "${answer}".`)
      assert.equal(shown.length + (dashes.match(/_/g) || []).length, answer!.length, `letter-hint: wrong dash count for "${answer}".`)
    })
  }
})

// ── every step and every blank type resolves to real rules that fit the task ───────────────
const TASK1_ROLES = ['intro', 'overview', 'body1', 'body2'] as const
const TASK1_FOCUS = [
  'paraphrase', 'word-choice', 'transition', 'referencing', 'trend-phrase', 'verb-tense',
  'ving-clause', 'v3-clause', 'degree-adverb', 'article', 'letter-hint'
] as const
const TASK2_ROLES = ['intro', 'body1', 'body2', 'body3', 'conclusion'] as const
const TASK2_FOCUS = [
  'verb-tense', 'plural', 'noun', 'adjective', 'adverb', 'transition', 'article', 'comma',
  'participle', 'punct', 'word-choice', 'letter-hint'
] as const

TASK1_ROLES.forEach((role) =>
  [null, ...TASK1_FOCUS].forEach((focus) => {
    const picked = getTask1CoachRules(role, focus)
    assert.ok(picked.ids.length > 0, `Task 1 ${role}/${focus}: no rules.`)
    picked.ids.forEach((id) => {
      assert.ok(WRITING_COACH_RULE_BY_ID[id], `Task 1 ${role}/${focus}: unknown rule "${id}".`)
      assert.ok(WRITING_COACH_RULE_BY_ID[id].task1, `Task 1 ${role}/${focus}: "${id}" has no Task 1 examples.`)
    })
    picked.focusIds.forEach((id) => assert.ok(picked.ids.includes(id), `focus rule "${id}" must be listed.`))
    if (focus) assert.ok(picked.focusIds.length > 0, `Task 1 ${role}/${focus}: a focused blank must highlight a rule.`)
  })
)
TASK2_ROLES.forEach((role) =>
  [null, ...TASK2_FOCUS].forEach((focus) => {
    const picked = getTask2CoachRules(role, focus)
    assert.ok(picked.ids.length > 0, `Task 2 ${role}/${focus}: no rules.`)
    picked.ids.forEach((id) => {
      assert.ok(WRITING_COACH_RULE_BY_ID[id], `Task 2 ${role}/${focus}: unknown rule "${id}".`)
      assert.ok(WRITING_COACH_RULE_BY_ID[id].task2, `Task 2 ${role}/${focus}: "${id}" has no Task 2 examples.`)
    })
    if (focus) assert.ok(picked.focusIds.length > 0, `Task 2 ${role}/${focus}: a focused blank must highlight a rule.`)
  })
)

// ── coach one-liners stay short and plain (the old ones were walls of text) ───────────────
const MAX_COACH_CHARS = 260
const checkCoach = (label: string, map: Record<string, string>, keys: readonly string[]) =>
  keys.forEach((key) => {
    const text = map[key]
    assert.ok(text && text.trim().length > 0, `${label}.${key}: missing coach text.`)
    assert.ok(text.length <= MAX_COACH_CHARS, `${label}.${key}: ${text.length} chars — keep it under ${MAX_COACH_CHARS}.`)
  })
checkCoach('STEP_COACH_TH', STEP_COACH_TH, TASK1_ROLES)
Object.entries(STEP_COACH_TH_BY_KIND).forEach(([kind, map]) => checkCoach(`STEP_COACH_TH_BY_KIND.${kind}`, map, TASK1_ROLES))
// Course study sheets: the coach never teaches words the course rejects.
const NOT_TAUGHT = /\b(Meanwhile|Moreover|Furthermore|By contrast|As a result|compared with|broken down by|smallest in share|replaced into)\b/
;[STEP_COACH_TH, BLANK_COACH_TH, WGB2_STEP_COACH_TH, WGB2_BLANK_COACH_TH, ...Object.values(STEP_COACH_TH_BY_KIND)].forEach((map) =>
  Object.entries(map).forEach(([key, text]) => {
    const hit = NOT_TAUGHT.exec(text.replace(/ห้าม[^·—]*/g, ''))
    assert.ok(!hit, `coach text "${key}" teaches "${hit?.[0]}", which is not on the course sheets.`)
  })
)
WRITING_COACH_RULES.forEach((rule) =>
  [...(rule.task1 || []), ...(rule.task2 || [])].forEach((example) => {
    const hit = NOT_TAUGHT.exec(example.en)
    assert.ok(!hit, `${rule.id}: example "${example.en.slice(0, 50)}…" uses "${hit?.[0]}", which is not on the course sheets.`)
  })
)
checkCoach('BLANK_COACH_TH', BLANK_COACH_TH, TASK1_FOCUS)
checkCoach('WGB2_STEP_COACH_TH', WGB2_STEP_COACH_TH, TASK2_ROLES)
checkCoach('WGB2_BLANK_COACH_TH', WGB2_BLANK_COACH_TH, TASK2_FOCUS)

// ── the dropdown actually renders (closed → list → rule open) ─────────────────────────────
const selection = getTask1CoachRules('body1', 'transition')
const closed = renderToStaticMarkup(createElement(WritingCoachRules, { task: 1, selection }))
assert.ok(closed.includes('ดูกฎของช่องนี้ + ตัวอย่าง'), 'Closed state shows the toggle button.')
assert.ok(!closed.includes('wgbRuleHead'), 'Rules stay hidden until the learner opens the list.')

const listOpen = renderToStaticMarkup(createElement(WritingCoachRules, { task: 1, selection, defaultListOpen: true }))
assert.equal((listOpen.match(/class="wgbRuleHead"/g) || []).length, selection.ids.length, 'One row per rule.')
assert.ok(listOpen.includes('ช่องนี้'), 'The rule for the focused blank is tagged.')
assert.ok(!listOpen.includes('wgbRuleBody'), 'No rule is expanded until it is clicked.')

const task1Card = renderToStaticMarkup(
  createElement(WritingCoachRules, { task: 1, selection, defaultListOpen: true, defaultOpenRuleId: 'link-contrast' })
)
assert.equal((task1Card.match(/wgbRuleEn/g) || []).length, 3, 'A Task 1 card shows its 3 Task 1 examples only.')
assert.ok(task1Card.includes('<mark>However,</mark>'), 'The key phrase is highlighted.')
assert.ok(!task1Card.includes('is-task2'), 'No Task 2 examples on a Task 1 page.')

const oneSided = renderToStaticMarkup(
  createElement(WritingCoachRules, {
    task: 2,
    selection: { focusIds: [], ids: ['overview'] },
    defaultListOpen: true,
    defaultOpenRuleId: 'overview'
  })
)
assert.equal(oneSided, '', 'A Task 1-only rule (Overview) is not listed on a Task 2 page at all.')

// ── Task 2 pages never show Task 1 material (user, 14 Dec 2026: "why task 1 recommendation
// appear in task 2") — every rule card of every Task 2 step / blank, opened one by one ─────────
const TASK1_ONLY = /Task 1|กราฟ|graph|chart|Starting with|Overview|respectively|figure for|upward trend|peaking|measured in|10-year period|compares/i
const LESSON_URL = /^https:\/\/www\.language-plan\.com\/courses\/take\/ielts-writing-5\/lessons\/\d+$/
const hrefsOf = (html: string) => [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1].replace(/&amp;/g, '&'))
const TASK2_FOCI = [null, 'verb-tense', 'plural', 'noun', 'adjective', 'adverb', 'transition', 'article', 'comma', 'participle', 'punct', 'word-choice', 'letter-hint'] as const
let task2Cards = 0
for (const role of ['intro', 'body1', 'body2', 'body3', 'conclusion'] as const) {
  for (const focus of TASK2_FOCI) {
    const task2Selection = getTask2CoachRules(role, focus)
    for (const ruleId of task2Selection.ids) {
      const html = renderToStaticMarkup(
        createElement(WritingCoachRules, { task: 2, selection: task2Selection, defaultListOpen: true, defaultOpenRuleId: ruleId })
      )
      assert.ok(!html.includes('is-task1'), `Task 2 ${role}/${focus}: rule "${ruleId}" shows Task 1 examples`)
      const text = html.replace(/<[^>]+>/g, ' ')
      const leak = text.match(TASK1_ONLY)
      assert.ok(!leak, `Task 2 ${role}/${focus}: rule "${ruleId}" card says "${leak?.[0]}" (Task 1 material)`)
      for (const href of hrefsOf(html)) assert.match(href, LESSON_URL, `Task 2 rule "${ruleId}": lesson link ${href}`)
      task2Cards += 1
    }
  }
}

// ── P'Doy แนะนำ on Task 2 is made for each question ──────────────────────────────────────
const NO_NEW_IDEA = /\b(moreover|furthermore|additionally|in addition)\b/i
for (const prompt of WRITING_TASK2_PROMPTS) {
  const parts = parseTask2Question(prompt.questionText)
  if (prompt.typeId === 'double-question') assert.ok(parts.q1 && parts.q2, `${prompt.id}: two questions not found`)
  if (prompt.typeId === 'discuss-both-views') assert.ok(parts.viewA, `${prompt.id}: the first view not found`)
  for (const paragraph of prompt.paragraphs) {
    const coach = getTask2StepCoach(prompt, paragraph.role)
    assert.ok(coach.jobTh, `${prompt.id}/${paragraph.role}: no paragraph job`)
    // "A, while others B." is shown as two views ("A." / "Others B."), so compare loosely.
    const quoted = coach.questionTh.match(/“([^”]+)”/)?.[1]?.replace(/[….,]+$/, '').toLowerCase()
    assert.ok(
      quoted && prompt.questionText.replace(/\s+/g, ' ').toLowerCase().includes(quoted),
      `${prompt.id}/${paragraph.role}: bubble does not quote this question`
    )
    assert.ok(coach.openers.length >= 1, `${prompt.id}/${paragraph.role}: no pattern openers`)
    assert.ok(!TASK1_ONLY.test(`${coach.jobTh} ${coach.openers.join(' ')}`), `${prompt.id}/${paragraph.role}: Task 1 material in the bubble`)
    assert.ok(!NO_NEW_IDEA.test(coach.openers.join(' ')), `${prompt.id}/${paragraph.role}: pattern uses moreover / furthermore`)
  }
  // Question → pick the type → this question's plan + the type's lesson (video + sheet).
  const pick = renderToStaticMarkup(createElement(Task2PatternPicker, { prompt, onStart: () => {} }))
  assert.ok(pick.includes('โจทย์ข้อนี้เป็นแบบไหน?'), `${prompt.id}: the picker does not ask for the type first`)
  assert.equal((pick.match(/class="t2pChoice[ "]/g) || []).length, 4, `${prompt.id}: the picker needs the 4 Task 2 types`)
  assert.ok(!pick.includes('t2pLesson'), `${prompt.id}: the lesson shows before the type is picked`)
  const plan = renderToStaticMarkup(createElement(Task2PatternPicker, { prompt, alreadyPicked: true, onStart: () => {} }))
  const guide = TASK2_TYPE_GUIDES[prompt.typeId]
  assert.ok(plan.includes(writingLessonUrl(guide.lessonKey)), `${prompt.id}: plan has no link to the ${prompt.typeId} lesson`)
  for (const sheet of writingLessonSheets(guide.lessonKey)) assert.ok(plan.includes(sheet), `${prompt.id}: plan does not name the sheet "${sheet}"`)
  assert.equal((plan.match(/<li>/g) || []).length, prompt.paragraphs.length, `${prompt.id}: plan needs one row per paragraph`)
  for (const href of hrefsOf(plan)) assert.match(href, LESSON_URL, `${prompt.id}: plan link ${href}`)
}
for (const typeId of TASK2_TYPE_ORDER) {
  const key = TASK2_TYPE_GUIDES[typeId].lessonKey
  assert.match(writingLessonUrl(key), LESSON_URL, `${typeId}: lesson has no Thinkific lesson id`)
  assert.ok(writingLessonSheets(key).length, `${typeId}: the lesson has no sheet name`)
}

// ── Task 1 pages never show Task 2 material (cards, both ways) ──────────────────────────────
const TASK2_ONLY = /Task 2|essay|To begin with|In conclusion|opinion|argue|is-task2/i
const TASK1_FOCI = [null, 'paraphrase', 'word-choice', 'transition', 'referencing', 'trend-phrase', 'verb-tense', 'ving-clause', 'v3-clause', 'degree-adverb', 'article', 'letter-hint'] as const
let task1Cards = 0
for (const role of ['intro', 'overview', 'body1', 'body2'] as const) {
  for (const focus of TASK1_FOCI) {
    const task1Selection = getTask1CoachRules(role, focus as never)
    for (const ruleId of task1Selection.ids) {
      const html = renderToStaticMarkup(
        createElement(WritingCoachRules, { task: 1, selection: task1Selection, defaultListOpen: true, defaultOpenRuleId: ruleId })
      )
      const leak = html.replace(/<[^>]+>/g, ' ').match(TASK2_ONLY)
      assert.ok(!leak, `Task 1 ${role}/${focus}: rule "${ruleId}" card says "${leak?.[0]}" (Task 2 material)`)
      for (const href of hrefsOf(html)) assert.match(href, LESSON_URL, `Task 1 rule "${ruleId}": lesson link ${href}`)
      task1Cards += 1
    }
  }
}

// ── Task 1: chart first → pick the type → this chart's plan + lesson; P'Doy per chart ────────
const BANNED_TASK1 = /\b(By contrast|By comparison|Notably|Meanwhile|Moreover|Furthermore|In addition|Together)\b/
let task1Questions = 0
for (const section of WRITING_TASK1_SECTIONS) {
  for (const prompt of section.practicePrompts || []) {
    const raw = getWritingGuidedBuilder(prompt.id)
    if (!raw) continue
    task1Questions += 1
    const exercise = hardenTask1Exercise(raw, { maxLetterHints: 14 })
    const type = task1TypeOf(prompt)
    for (const step of exercise.steps) {
      const line = task1QuestionLine(prompt, step.role)
      assert.ok(line.startsWith('ข้อนี้'), `${prompt.id}/${step.role}: P'Doy has no line for this chart`)
      assert.ok(!TASK2_ONLY.test(line), `${prompt.id}/${step.role}: Task 2 material in the Task 1 bubble`)
      // Never give away a blank: no multi-word blank answer may appear in the line, unless the
      // question on screen already shows it.
      const stem = getWritingTask1ExamStem(prompt).toLowerCase()
      for (const segment of step.segments) {
        if (segment.kind !== 'blank') continue
        const answer = segment.blank.kind === 'select' ? segment.blank.answer : segment.blank.answers[0]
        if (answer.trim().split(/\s+/).length < 2 || stem.includes(answer.toLowerCase())) continue
        assert.ok(!line.toLowerCase().includes(answer.toLowerCase()), `${prompt.id}/${step.role}: the bubble gives away the blank "${answer}"`)
      }
    }
    if (prompt.kind === 'timeline') {
      assert.ok(task1QuestionLine(prompt, 'intro').includes(String(prompt.years[0])), `${prompt.id}: intro line has no chart years`)
    }
    const pick = renderToStaticMarkup(
      createElement(WritingPatternPicker, {
        choices: TASK1_TYPE_ORDER.map((id) => TASK1_TYPE_GUIDES[id]),
        correctId: type,
        wrongPickTh: (picked: string) => task1WrongPickTh(picked as never, prompt),
        question: { titleTh: 'กราฟข้อนี้เป็นแบบไหน?', hintTh: '' },
        planRows: task1PatternPlan(prompt),
        noteTh: task1PlanNoteTh(prompt),
        lessonKeys: task1TypeLessons(prompt),
        onStart: () => {}
      })
    )
    assert.equal((pick.match(/class="t2pChoice[ "]/g) || []).length, 5, `${prompt.id}: the picker needs the 5 Task 1 types`)
    assert.ok(!pick.includes('t2pLesson'), `${prompt.id}: the lesson shows before the type is picked`)
    const plan = task1PatternPlan(prompt)
    assert.equal(plan.length, 4, `${prompt.id}: plan needs Introduction, Overview, Body 1, Body 2`)
    for (const step of exercise.steps) {
      const row = plan.find((item) => item.role === step.role)
      const rowText = `${row?.jobTh} ${row?.openers.join(' ')}`.toLowerCase()
      // The plan may show the taught pattern, i.e. what P'Doy's step tip already shows while
      // writing — nothing more.
      const alreadyTaught = `${getTask1StepCoachTh(prompt.kind, step.role)} ${getWritingTask1ExamStem(prompt)}`.toLowerCase()
      for (const segment of step.segments) {
        if (segment.kind !== 'blank') continue
        const answer = segment.blank.kind === 'select' ? segment.blank.answer : segment.blank.answers[0]
        if (answer.trim().split(/\s+/).length < 2 || alreadyTaught.includes(answer.toLowerCase())) continue
        assert.ok(!rowText.includes(answer.toLowerCase()), `${prompt.id}/${step.role}: the plan gives away the blank "${answer}"`)
      }
    }
    const overview = plan.find((row) => row.role === 'overview')?.openers[0] ?? ''
    assert.ok(overview.startsWith('Overall, it can be clearly observed that'), `${prompt.id}: Overview opener is not the SOP one`)
    const planText = plan.map((row) => `${row.jobTh} ${row.openers.join(' ')}`).join(' ')
    assert.ok(!BANNED_TASK1.test(planText), `${prompt.id}: plan uses a banned transition`)
    assert.ok(!TASK2_ONLY.test(planText), `${prompt.id}: Task 2 material in the Task 1 plan`)
    if (prompt.kind !== 'process') {
      for (const word of TASK1_TRANSITIONS) assert.ok(task1PlanNoteTh(prompt).includes(word), `${prompt.id}: note misses "${word}"`)
    }
    if (prompt.kind === 'timeline') {
      const years = [String(prompt.years[0]), String(prompt.years[prompt.years.length - 1])]
      assert.ok(years.every((year) => planText.includes(year)), `${prompt.id}: timeline plan has no real chart years`)
    }
    for (const key of task1TypeLessons(prompt)) {
      assert.match(writingLessonUrl(key), LESSON_URL, `${prompt.id}: lesson ${key} has no Thinkific lesson`)
    }
    assert.ok(writingLessonSheets(task1TypeLessons(prompt)[0]).length, `${prompt.id}: main lesson has no sheet name`)
  }
}
assert.ok(task1Questions >= 60, `Only ${task1Questions} Task 1 questions checked`)

// ── "where it's taught": every tip names a real Thinkific lesson + video, never a sheet ──────
// The course sheets are reference only (course-reference/, gitignored). Tips point to the lesson.
for (const [name, key] of Object.entries(WRITING_LESSON)) {
  const source = writingLessonSource(key)
  assert.ok(source?.chapter && source.video, `WRITING_LESSON.${name} (${key}) is not a lesson in courseLessonSources.json`)
}
for (const id of ids) {
  assert.ok(id in COACH_RULE_LESSONS, `Rule "${id}" has no course lesson in COACH_RULE_LESSONS`)
  if (id === 'letter-hint') continue
  const rule = WRITING_COACH_RULE_BY_ID[id]
  for (const task of [1, 2] as const) {
    if (!(task === 1 ? rule.task1 : rule.task2)?.length) continue
    assert.match(coachRuleSourceLine(id, task), /^📺 เรียนในบท .+ · วิดีโอ .+/, `Rule "${id}" Task ${task}: no lesson line`)
  }
}
for (const [focus, key] of [...Object.entries(TASK1_FOCUS_LESSON), ...Object.entries(TASK2_FOCUS_LESSON)]) {
  if (focus === 'letter-hint') continue
  assert.ok(key && writingLessonSource(key), `Blank focus "${focus}" has no course lesson`)
}
for (const kind of ['timeline', 'snapshot', 'map', 'process', 'mixed'] as const) {
  for (const role of ['intro', 'overview', 'body1', 'body2'] as const) {
    assert.ok(writingLessonSource(task1StepLesson({ kind } as never, role)), `Task 1 ${kind}/${role}: no lesson`)
  }
}
for (const type of ['to-what-extent', 'double-question', 'discuss-both-views', 'advantages-disadvantages'] as const) {
  for (const role of ['intro', 'body1', 'body2', 'body3', 'conclusion'] as const) {
    assert.ok(writingLessonSource(task2StepLesson(type, role)), `Task 2 ${type}/${role}: no lesson`)
  }
}
// No screen may link to a course sheet again (the PDFs left public/ on 11 Dec 2026).
const srcDir = path.resolve('src')
for (const file of readdirSync(srcDir)) {
  if (!/\.(tsx?|json|css)$/.test(file)) continue
  const text = readFileSync(path.join(srcDir, file), 'utf8')
  assert.ok(!/-course-docs\//.test(text), `src/${file} links to a course sheet (*-course-docs/) — name the lesson instead`)
  assert.ok(!/thinkific\.com\/[^'"`\s]*\.pdf|cdn\.thinkific\.com/i.test(text), `src/${file} links to a course sheet file — link the Thinkific lesson instead`)
}

console.log(
  `Writing coach rules validation passed (${WRITING_COACH_RULES.length} rules, ${task2Cards} Task 2 cards with no Task 1 material, ${task1Cards} Task 1 cards with no Task 2 material, ${WRITING_TASK2_PROMPTS.length} Task 2 + ${task1Questions} Task 1 questions with their own coach + pattern picker).`
)
