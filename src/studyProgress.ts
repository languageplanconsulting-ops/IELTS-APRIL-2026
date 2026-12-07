/**
 * Study progress for the Home page ("ทำต่อจากครั้งที่แล้ว").
 *
 * One small record per student, kept on the device and synced to the account
 * (GET/PUT /api/me/study-progress):
 *  - last:   the last place in each skill, with what to open to continue
 *  - writing: Writing drill progress per prompt (step, filled words, finished steps)
 *  - listeningFoundation / speakingLatest: copies of two device-only stores so the
 *    numbers on Home are the same on every device
 *
 * Pure helpers only (no React, no fetch) so scripts/validate-study-home.ts can test them.
 */
import type { GeneralTask1Register } from './writingGeneralTask1Data'
import type { WritingTask2Track, WritingTask2TypeId } from './writingTask2Data'
import type { ListeningSkillTrack } from './listeningJourney'

export type StudySkill = 'speaking' | 'reading' | 'listening' | 'writing'
export const STUDY_SKILLS: StudySkill[] = ['speaking', 'reading', 'listening', 'writing']

export type SpeakingPracticeMode = 'part1' | 'part2' | 'part3'

/** A Writing screen that can be reopened straight from Home. */
export type WritingResumeFlow =
  | { step: 'task1-drill'; categoryId: string; promptId: string }
  | { step: 'task2-drill'; typeId: WritingTask2TypeId; promptId: string; track?: WritingTask2Track }
  | { step: 'gt-task1-drill'; register: GeneralTask1Register; promptId: string }

export type ResumeTarget =
  | { kind: 'speaking-topic'; mode: SpeakingPracticeMode; topicId: string }
  | { kind: 'speaking-full' }
  | { kind: 'reading-exam'; examId: string; journeyStage?: number }
  | { kind: 'reading-full'; specId: string }
  | { kind: 'listening-set'; track: ListeningSkillTrack; setId: string }
  /** sectionIndex/sectionScores: an unfinished Full Test reopens at the next section with earlier scores kept. */
  | { kind: 'listening-full'; specId: string; sectionIndex?: number; sectionScores?: number[] }
  | { kind: 'writing'; flow: WritingResumeFlow }

export type ResumeItem = {
  skill: StudySkill
  /** What it is, e.g. "Part 2 · Describe a teacher who helped you a lot." */
  title: string
  /** Where they stopped, e.g. "ทำไปแล้ว 6 จาก 13 ข้อ" or "ได้ 85%". */
  detail: string
  /** true = they finished it; Home then offers the next one. */
  done: boolean
  at: string
  target: ResumeTarget
  /** Reading only: unfinished answers, so another device can continue too. */
  answers?: Record<string, string>
}

export type WritingDrillSnapshot = {
  stepIndex: number
  values: Record<string, string>
  /** Ids of steps the learner has checked all-correct. */
  checked: string[]
  totalSteps: number
}

export type WritingPromptProgress = WritingDrillSnapshot & {
  title: string
  flow: WritingResumeFlow
  done: boolean
  at: string
}

export type StudyProgressDoc = {
  v: 1
  updatedAt: string
  last: Partial<Record<StudySkill, ResumeItem>>
  writing: Record<string, WritingPromptProgress>
  listeningFoundation: Record<string, 'correct'>
  speakingLatest: Record<string, number>
}

export const STUDY_PROGRESS_STORAGE_KEY = 'ielts-study-progress'
const MAX_WRITING_PROMPTS = 60
const MAX_TEXT = 160
const MAX_VALUE = 80
const MAX_ANSWERS = 60

export const emptyStudyProgress = (): StudyProgressDoc => ({
  v: 1,
  updatedAt: new Date(0).toISOString(),
  last: {},
  writing: {},
  listeningFoundation: {},
  speakingLatest: {}
})

const isObject = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)
const text = (value: unknown, max = MAX_TEXT) => (typeof value === 'string' ? value.slice(0, max) : '')
const time = (value: unknown) => (typeof value === 'string' && !Number.isNaN(Date.parse(value)) ? value : '')
const ms = (iso: string | undefined) => (iso ? Date.parse(iso) || 0 : 0)

const stringMap = (value: unknown, maxEntries: number, maxLength = MAX_VALUE) => {
  const out: Record<string, string> = {}
  if (!isObject(value)) return out
  for (const [key, entry] of Object.entries(value).slice(0, maxEntries)) {
    if (typeof entry === 'string') out[key.slice(0, 80)] = entry.slice(0, maxLength)
  }
  return out
}

const SPEAKING_MODES = new Set(['part1', 'part2', 'part3'])
const LISTENING_TRACKS = new Set(['part1-detail', 'part2-mc', 'part34-advanced'])
const GT_REGISTERS = new Set(['formal', 'semi-formal', 'informal'])

const sanitizeWritingFlow = (raw: unknown): WritingResumeFlow | null => {
  if (!isObject(raw)) return null
  const promptId = text(raw.promptId, 120)
  if (!promptId) return null
  if (raw.step === 'task1-drill' && text(raw.categoryId, 60)) {
    return { step: 'task1-drill', categoryId: text(raw.categoryId, 60), promptId }
  }
  if (raw.step === 'task2-drill' && text(raw.typeId, 60)) {
    const track = raw.track === 'general-training' || raw.track === 'academic' ? raw.track : undefined
    return { step: 'task2-drill', typeId: text(raw.typeId, 60) as WritingTask2TypeId, promptId, ...(track ? { track } : {}) }
  }
  if (raw.step === 'gt-task1-drill' && GT_REGISTERS.has(String(raw.register))) {
    return { step: 'gt-task1-drill', register: raw.register as GeneralTask1Register, promptId }
  }
  return null
}

const sanitizeTarget = (raw: unknown): ResumeTarget | null => {
  if (!isObject(raw)) return null
  switch (raw.kind) {
    case 'speaking-topic':
      return SPEAKING_MODES.has(String(raw.mode)) && text(raw.topicId, 120)
        ? { kind: 'speaking-topic', mode: raw.mode as SpeakingPracticeMode, topicId: text(raw.topicId, 120) }
        : null
    case 'speaking-full':
      return { kind: 'speaking-full' }
    case 'reading-exam': {
      if (!text(raw.examId, 120)) return null
      const stage = Number(raw.journeyStage)
      return {
        kind: 'reading-exam',
        examId: text(raw.examId, 120),
        ...(Number.isInteger(stage) && stage > 0 ? { journeyStage: stage } : {})
      }
    }
    case 'reading-full':
      return text(raw.specId, 120) ? { kind: 'reading-full', specId: text(raw.specId, 120) } : null
    case 'listening-set':
      return LISTENING_TRACKS.has(String(raw.track)) && text(raw.setId, 120)
        ? { kind: 'listening-set', track: raw.track as ListeningSkillTrack, setId: text(raw.setId, 120) }
        : null
    case 'listening-full': {
      if (!text(raw.specId, 120)) return null
      const sectionIndex = Number(raw.sectionIndex)
      const scores = Array.isArray(raw.sectionScores)
        ? raw.sectionScores.map(Number).filter((score) => Number.isFinite(score) && score >= 0 && score <= 20).slice(0, 4)
        : []
      return {
        kind: 'listening-full',
        specId: text(raw.specId, 120),
        ...(Number.isInteger(sectionIndex) && sectionIndex > 0 && sectionIndex < 4 ? { sectionIndex } : {}),
        ...(scores.length ? { sectionScores: scores } : {})
      }
    }
    case 'writing': {
      const flow = sanitizeWritingFlow(raw.flow)
      return flow ? { kind: 'writing', flow } : null
    }
    default:
      return null
  }
}

const sanitizeResume = (raw: unknown, skill: StudySkill): ResumeItem | null => {
  if (!isObject(raw)) return null
  const target = sanitizeTarget(raw.target)
  const at = time(raw.at)
  if (!target || !at) return null
  const item: ResumeItem = { skill, title: text(raw.title), detail: text(raw.detail), done: raw.done === true, at, target }
  if (skill === 'reading' && isObject(raw.answers)) item.answers = stringMap(raw.answers, MAX_ANSWERS)
  return item
}

const sanitizeWritingEntry = (raw: unknown): WritingPromptProgress | null => {
  if (!isObject(raw)) return null
  const flow = sanitizeWritingFlow(raw.flow)
  const at = time(raw.at)
  if (!flow || !at) return null
  const totalSteps = Math.max(0, Math.min(40, Number(raw.totalSteps) || 0))
  return {
    title: text(raw.title),
    flow,
    at,
    done: raw.done === true,
    totalSteps,
    stepIndex: Math.max(0, Math.min(Math.max(totalSteps - 1, 0), Number(raw.stepIndex) || 0)),
    values: stringMap(raw.values, 120),
    checked: Array.isArray(raw.checked) ? raw.checked.filter((id): id is string => typeof id === 'string').slice(0, 40) : []
  }
}

/** Keep only well-formed parts; anything odd is dropped, never thrown. */
export const sanitizeStudyProgress = (raw: unknown): StudyProgressDoc => {
  const doc = emptyStudyProgress()
  if (!isObject(raw)) return doc
  doc.updatedAt = time(raw.updatedAt) || doc.updatedAt
  if (isObject(raw.last)) {
    for (const skill of STUDY_SKILLS) {
      const item = sanitizeResume(raw.last[skill], skill)
      if (item) doc.last[skill] = item
    }
  }
  if (isObject(raw.writing)) {
    const entries = Object.entries(raw.writing)
      .map(([key, value]) => [key.slice(0, 160), sanitizeWritingEntry(value)] as const)
      .filter((pair): pair is readonly [string, WritingPromptProgress] => Boolean(pair[1]))
      .sort((a, b) => ms(b[1].at) - ms(a[1].at))
      .slice(0, MAX_WRITING_PROMPTS)
    doc.writing = Object.fromEntries(entries)
  }
  if (isObject(raw.listeningFoundation)) {
    for (const [key, value] of Object.entries(raw.listeningFoundation).slice(0, 5000)) {
      if (value === 'correct') doc.listeningFoundation[key.slice(0, 120)] = 'correct'
    }
  }
  if (isObject(raw.speakingLatest)) {
    for (const [key, value] of Object.entries(raw.speakingLatest).slice(0, 2000)) {
      const band = Number(value)
      if (Number.isFinite(band) && band >= 0 && band <= 9) doc.speakingLatest[key.slice(0, 160)] = band
    }
  }
  return doc
}

const newer = <T extends { at: string }>(a: T | undefined, b: T | undefined) => {
  if (!a) return b
  if (!b) return a
  return ms(b.at) > ms(a.at) ? b : a
}

/**
 * Merge two copies (this device + the account). Per skill and per Writing prompt the
 * newer one wins; Listening ticks are added together; Speaking scores keep this device's
 * value when both have one (they carry no time).
 */
export const mergeStudyProgress = (local: StudyProgressDoc, remote: StudyProgressDoc): StudyProgressDoc => {
  const last: StudyProgressDoc['last'] = {}
  for (const skill of STUDY_SKILLS) {
    const pick = newer(local.last[skill], remote.last[skill])
    if (pick) last[skill] = pick
  }
  const writing: StudyProgressDoc['writing'] = {}
  for (const key of new Set([...Object.keys(remote.writing), ...Object.keys(local.writing)])) {
    const pick = newer(local.writing[key], remote.writing[key])
    if (pick) writing[key] = pick
  }
  return sanitizeStudyProgress({
    v: 1,
    updatedAt: ms(remote.updatedAt) > ms(local.updatedAt) ? remote.updatedAt : local.updatedAt,
    last,
    writing,
    listeningFoundation: { ...remote.listeningFoundation, ...local.listeningFoundation },
    speakingLatest: { ...remote.speakingLatest, ...local.speakingLatest }
  })
}

export const withResume = (doc: StudyProgressDoc, item: ResumeItem): StudyProgressDoc => {
  const before = doc.last[item.skill]
  if (
    before &&
    before.done === item.done &&
    before.title === item.title &&
    before.detail === item.detail &&
    JSON.stringify(before.target) === JSON.stringify(item.target) &&
    JSON.stringify(before.answers || {}) === JSON.stringify(item.answers || {})
  ) {
    return doc
  }
  return { ...doc, updatedAt: item.at, last: { ...doc.last, [item.skill]: item } }
}

export const writingProgressKey = (flow: WritingResumeFlow) =>
  flow.step === 'task1-drill'
    ? `t1:${flow.promptId}`
    : flow.step === 'task2-drill'
      ? `t2:${flow.track || 'academic'}:${flow.promptId}`
      : `gt1:${flow.promptId}`

export const withWritingProgress = (
  doc: StudyProgressDoc,
  flow: WritingResumeFlow,
  title: string,
  snapshot: WritingDrillSnapshot,
  at = new Date().toISOString()
): StudyProgressDoc => {
  const key = writingProgressKey(flow)
  const before = doc.writing[key]
  const done = snapshot.totalSteps > 0 && snapshot.checked.length >= snapshot.totalSteps
  const entry: WritingPromptProgress = { ...snapshot, title, flow, done: done || Boolean(before?.done), at }
  const stepLabel = entry.done
    ? 'เขียนครบทุกย่อหน้าแล้ว'
    : `ทำถึงขั้น ${Math.min(snapshot.stepIndex + 1, Math.max(snapshot.totalSteps, 1))} จาก ${snapshot.totalSteps}`
  const next = { ...doc, updatedAt: at, writing: { ...doc.writing, [key]: entry } }
  return withResume(next, { skill: 'writing', title, detail: stepLabel, done: entry.done, at, target: { kind: 'writing', flow } })
}

/** The newest place across the skills this student can open. */
export const latestResume = (doc: StudyProgressDoc, canOpen: (skill: StudySkill) => boolean): ResumeItem | null => {
  let best: ResumeItem | null = null
  for (const skill of STUDY_SKILLS) {
    const item = doc.last[skill]
    if (item && canOpen(skill) && (!best || ms(item.at) > ms(best.at))) best = item
  }
  return best
}

export const writingStats = (doc: StudyProgressDoc) => {
  const entries = Object.values(doc.writing)
  return {
    started: entries.length,
    done: entries.filter((entry) => entry.done).length,
    task1Done: entries.filter((entry) => entry.done && entry.flow.step === 'task1-drill').length,
    task2Done: entries.filter((entry) => entry.done && entry.flow.step === 'task2-drill').length,
    gtDone: entries.filter((entry) => entry.done && entry.flow.step === 'gt-task1-drill').length
  }
}

/** "เมื่อสักครู่", "15 นาทีที่แล้ว", "วันนี้", "เมื่อวาน", "3 วันที่แล้ว". */
export const formatWhenThai = (iso: string, now = new Date()) => {
  const then = new Date(iso)
  const diff = now.getTime() - then.getTime()
  if (!Number.isFinite(diff) || diff < 0) return 'เมื่อสักครู่'
  const minutes = Math.floor(diff / 60000)
  if (minutes < 2) return 'เมื่อสักครู่'
  if (minutes < 60) return `${minutes} นาทีที่แล้ว`
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  if (then.getTime() >= startOfToday) return 'วันนี้'
  if (then.getTime() >= startOfToday - 86400000) return 'เมื่อวาน'
  const days = Math.ceil((startOfToday - then.getTime()) / 86400000)
  if (days < 30) return `${days} วันที่แล้ว`
  return then.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })
}
