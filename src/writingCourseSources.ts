// "Where is this taught?" for the Writing tips (P'Doy แนะนำ bubble + rule cards).
//
// The course sheets are never served by the app. Each tip names the Thinkific lesson (บท) and
// video instead, using the real titles in courseLessonSources.json (course "IELTS ACADEMIC
// WRITING - INTENSIVE"), and links to that lesson on language-plan.com: students who own the
// course sign in there, watch the video and download the sheet. Keys are
// c<chapter>-l<n-th video in chapter>. Checked by scripts/validate-writing-coach-rules.ts.

import COURSE_LESSONS from './courseLessonSources.json'
import type { WgbFocus, WgbStep } from './writingGuidedBuilder'
import type { Wgb2Focus } from './writingTask2Builder'
import type { WritingTask2Role, WritingTask2TypeId } from './writingTask2Data'
import type { WritingTask1PracticePrompt } from './writingGuideData'

export type CourseSource = { chapter: string; video: string; lessonId?: number; sheets?: string[] }

const WRITING_COURSE = (
  COURSE_LESSONS as unknown as { writing: { thinkificCourseUrl: string; lessons: Record<string, CourseSource> } }
).writing
const WRITING_LESSONS = WRITING_COURSE.lessons

/** Lesson keys used by the Writing tips, named so the mapping below reads plainly. */
export const WRITING_LESSON = {
  grammarFoundation: 'c0-l0',
  complexStructures: 'c0-l1',
  transitions: 'c0-l3',
  tense: 'c0-l4',
  referencing: 'c0-l5',
  nounPhrases: 'c0-l6',
  task1Intro: 'c1-l0',
  dataVocab: 'c1-l1',
  article: 'c1-l2',
  lineGraph: 'c1-l3',
  pieChart: 'c1-l9',
  barChart: 'c1-l11',
  table: 'c1-l15',
  process: 'c2-l0',
  map: 'c2-l3',
  mixedBarLine: 'c3-l0',
  mixedBarPie: 'c3-l1',
  mixedPieTable: 'c3-l2',
  mixedChecklist: 'c3-l4',
  task2Basics: 'c4-l0',
  task2Intro: 'c4-l1',
  task2Vocab: 'c4-l2',
  doubleQuestion: 'c4-l3',
  advantagesDisadvantages: 'c4-l5',
  toWhatExtent: 'c4-l7',
  discussBothViews: 'c4-l8'
} as const

export type WritingLessonKey = (typeof WRITING_LESSON)[keyof typeof WRITING_LESSON]

export const writingLessonSource = (key: string): CourseSource | null => WRITING_LESSONS[key] ?? null

/** "📺 เรียนในบท … · วิดีโอ …" — the one line every sourced tip shows. */
export const formatCourseSource = (source: CourseSource | null): string =>
  source ? `📺 เรียนในบท ${source.chapter} · วิดีโอ ${source.video}` : ''

export const writingSourceLine = (key: string | null | undefined): string =>
  key ? formatCourseSource(writingLessonSource(key)) : ''

/** The lesson on language-plan.com (sign-in needed): video + the sheet to download. */
export const writingLessonUrl = (key: string | null | undefined): string => {
  const lessonId = key ? writingLessonSource(key)?.lessonId : undefined
  return lessonId ? `${WRITING_COURSE.thinkificCourseUrl}${lessonId}` : ''
}

/** Sheet names attached to the lesson (shown as text only — the file stays in the course). */
export const writingLessonSheets = (key: string | null | undefined): string[] =>
  (key ? writingLessonSource(key)?.sheets : undefined) ?? []

// ── Task 1 ───────────────────────────────────────────────────────────────────────────
const task1KindLesson = (prompt: Pick<WritingTask1PracticePrompt, 'kind'> & Partial<WritingTask1PracticePrompt>): string => {
  if (prompt.kind === 'timeline') return WRITING_LESSON.lineGraph
  if (prompt.kind === 'map') return WRITING_LESSON.map
  if (prompt.kind === 'process') return WRITING_LESSON.process
  if (prompt.kind === 'snapshot') {
    const chartType = 'chartType' in prompt ? prompt.chartType : undefined
    if (chartType === 'pie-chart') return WRITING_LESSON.pieChart
    if (chartType === 'table') return WRITING_LESSON.table
    return WRITING_LESSON.barChart
  }
  if (prompt.kind === 'mixed') {
    const types = new Set(('panels' in prompt && prompt.panels ? prompt.panels : []).map((panel) => panel.chartType))
    if (types.has('bar-chart') && types.has('line-graph')) return WRITING_LESSON.mixedBarLine
    if (types.has('bar-chart') && types.has('pie-chart')) return WRITING_LESSON.mixedBarPie
    if (types.has('pie-chart') && types.has('table')) return WRITING_LESSON.mixedPieTable
    return WRITING_LESSON.mixedChecklist
  }
  return WRITING_LESSON.task1Intro
}

/** Step bubble (no blank focused): the Introduction is taught in "รู้จัก Task 1"; the rest in the chart's own lesson. */
export const task1StepLesson = (
  prompt: Pick<WritingTask1PracticePrompt, 'kind'> & Partial<WritingTask1PracticePrompt>,
  role: WgbStep['role']
): string => {
  const kindLesson = task1KindLesson(prompt)
  if (role === 'intro' && (prompt.kind === 'timeline' || prompt.kind === 'snapshot' || prompt.kind === 'mixed')) {
    return WRITING_LESSON.task1Intro
  }
  return kindLesson
}

export const TASK1_FOCUS_LESSON: Record<WgbFocus, string | null> = {
  paraphrase: WRITING_LESSON.task1Intro,
  'word-choice': WRITING_LESSON.dataVocab,
  transition: WRITING_LESSON.transitions,
  referencing: WRITING_LESSON.referencing,
  'trend-phrase': WRITING_LESSON.lineGraph,
  'verb-tense': WRITING_LESSON.tense,
  'ving-clause': WRITING_LESSON.complexStructures,
  'v3-clause': WRITING_LESSON.nounPhrases,
  'degree-adverb': WRITING_LESSON.dataVocab,
  article: WRITING_LESSON.article,
  'letter-hint': null
}

// ── Task 2 ───────────────────────────────────────────────────────────────────────────
const TASK2_TYPE_LESSON: Record<WritingTask2TypeId, string> = {
  'to-what-extent': WRITING_LESSON.toWhatExtent,
  'discuss-both-views': WRITING_LESSON.discussBothViews,
  'advantages-disadvantages': WRITING_LESSON.advantagesDisadvantages,
  'double-question': WRITING_LESSON.doubleQuestion
}

/** Intro → the introduction lesson · Body → Task 2 basics (Main idea → Explanation → Example → Mini conclusion) · Conclusion → the question type's own lesson. */
export const task2StepLesson = (typeId: WritingTask2TypeId | undefined, role: WritingTask2Role): string => {
  if (role === 'intro') return WRITING_LESSON.task2Intro
  // Body + conclusion follow the question type's pattern, taught in that type's lesson.
  return (typeId && TASK2_TYPE_LESSON[typeId]) || WRITING_LESSON.task2Basics
}

/** The lesson that teaches this question type's pattern (video + sheet). */
export const task2TypeLesson = (typeId: WritingTask2TypeId): string => TASK2_TYPE_LESSON[typeId]

export const TASK2_FOCUS_LESSON: Record<Wgb2Focus, string | null> = {
  'verb-tense': WRITING_LESSON.tense,
  plural: WRITING_LESSON.task2Basics,
  noun: WRITING_LESSON.nounPhrases,
  adjective: WRITING_LESSON.nounPhrases,
  adverb: WRITING_LESSON.nounPhrases,
  transition: WRITING_LESSON.transitions,
  article: WRITING_LESSON.task2Basics,
  comma: WRITING_LESSON.complexStructures,
  participle: WRITING_LESSON.nounPhrases,
  punct: WRITING_LESSON.complexStructures,
  'word-choice': WRITING_LESSON.task2Vocab,
  'letter-hint': null
}

/** Rule card id → where the rule is taught, per task. A card shows its own task's lesson only. */
export const COACH_RULE_LESSONS: Record<string, { 1?: string; 2?: string }> = {
  intro: { 1: WRITING_LESSON.task1Intro, 2: WRITING_LESSON.task2Intro },
  overview: { 1: WRITING_LESSON.lineGraph },
  trend: { 1: WRITING_LESSON.lineGraph },
  opener: { 1: WRITING_LESSON.lineGraph },
  'link-contrast': { 1: WRITING_LESSON.transitions, 2: WRITING_LESSON.transitions },
  'link-same': { 1: WRITING_LESSON.transitions },
  'link-notice': { 1: WRITING_LESSON.transitions },
  participle: { 1: WRITING_LESSON.complexStructures, 2: WRITING_LESSON.complexStructures },
  respectively: { 1: WRITING_LESSON.lineGraph },
  referencing: { 1: WRITING_LESSON.referencing, 2: WRITING_LESSON.referencing },
  'degree-adverb': { 1: WRITING_LESSON.dataVocab },
  'verb-tense': { 1: WRITING_LESSON.tense, 2: WRITING_LESSON.tense },
  article: { 1: WRITING_LESSON.article, 2: WRITING_LESSON.task2Basics },
  paraphrase: { 1: WRITING_LESSON.task1Intro, 2: WRITING_LESSON.task2Intro },
  'word-choice': { 1: WRITING_LESSON.dataVocab, 2: WRITING_LESSON.task2Vocab },
  'letter-hint': {},
  plural: { 1: WRITING_LESSON.grammarFoundation, 2: WRITING_LESSON.task2Basics },
  'word-type': { 1: WRITING_LESSON.nounPhrases, 2: WRITING_LESSON.nounPhrases },
  comma: { 1: WRITING_LESSON.complexStructures, 2: WRITING_LESSON.complexStructures },
  punct: { 1: WRITING_LESSON.complexStructures, 2: WRITING_LESSON.complexStructures },
  't2-body-claim': { 2: WRITING_LESSON.task2Basics },
  't2-reason': { 2: WRITING_LESSON.task2Basics },
  't2-example': { 2: WRITING_LESSON.task2Basics },
  't2-mini-conclusion': { 2: WRITING_LESSON.task2Basics },
  't2-conclusion': { 2: WRITING_LESSON.toWhatExtent }
}

/** The lesson for this rule in THIS task only — a Task 2 card never points to a Task 1 lesson. */
export const coachRuleLessonKey = (ruleId: string, task: 1 | 2): string | null =>
  COACH_RULE_LESSONS[ruleId]?.[task] ?? null

export const coachRuleSourceLine = (ruleId: string, task: 1 | 2): string =>
  writingSourceLine(coachRuleLessonKey(ruleId, task))
