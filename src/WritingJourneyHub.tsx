// Writing start screen: "start here" → the journey (7 ด่าน in the course's taught order)
// → "what do you want to practise today?" picker → latest exam questions.
// Pure UI over the student's saved Writing progress; every click opens an existing screen.

import { useMemo, useState } from 'react'
import './WritingJourneyHub.css'
import {
  WRITING_MAP_PRACTICE_PROMPTS,
  WRITING_SNAPSHOT_PRACTICE_PROMPTS,
  WRITING_TIMELINE_PRACTICE_PROMPTS,
  type WritingTask1PracticePrompt
} from './writingGuideData'
import { getWritingTask2Prompts, type WritingTask2TypeId } from './writingTask2Data'
import { WRITING_RECALL, type ExamItem } from './writingExamRecalls'
import {
  writingProgressKey,
  type WritingPromptProgress,
  type WritingResumeFlow
} from './studyProgress'
import { WRITING_LESSON, writingLessonSource } from './writingCourseSources'

/** Screens the start page can open (all exist in WritingGuidePage). */
export type WritingHubTarget =
  | { step: 'task1-drill'; categoryId: string; promptId: string }
  | { step: 'task1-questions'; categoryId: string }
  | { step: 'task2-drill'; typeId: WritingTask2TypeId; promptId: string }
  | { step: 'task2-questions'; typeId: WritingTask2TypeId }
  | { step: 'task1-categories' }
  | { step: 'task2-types' }
  | { step: 'gt-home' }
  | { step: 'latest'; filter: 'all' | 'task1' | 'task2' }
  | WritingResumeFlow

/** Essays to finish before a ด่าน counts as passed. */
export const WRITING_STAGE_GOAL = 3

type HubPrompt = {
  id: string
  number: number
  kicker: string
  title: string
  drill: WritingHubTarget & { step: 'task1-drill' | 'task2-drill' }
  resume: WritingResumeFlow
}

type HubStage = {
  id: string
  task: 'task1' | 'task2'
  emoji: string
  name: string
  sub: string
  list: WritingHubTarget
  prompts: HubPrompt[]
  /** Course lessons (Thinkific) whose class sheet helps with this ด่าน. */
  lessons: string[]
}

/** "บท … · วิดีโอ A / B" — where the class sheet for this ด่าน is (sheets stay in the course, never in the app). */
export const stageSheetLine = (stage: Pick<HubStage, 'lessons'>): string => {
  const sources = stage.lessons.map(writingLessonSource).filter((source) => source !== null)
  if (!sources.length) return ''
  const chapter = sources[0].chapter
  if (sources.every((source) => source.chapter === chapter)) {
    return `บท ${chapter} · วิดีโอ ${sources.map((source) => source.video).join(' / ')}`
  }
  return sources.map((source) => `บท ${source.chapter} · วิดีโอ ${source.video}`).join(' / ')
}

const task1Prompts = (categoryId: string, prompts: WritingTask1PracticePrompt[]): HubPrompt[] =>
  prompts.map((prompt) => ({
    id: prompt.id,
    number: prompt.number,
    kicker: `ข้อ ${prompt.number} · ${prompt.chartTypeLabel}`,
    title: prompt.title,
    drill: { step: 'task1-drill', categoryId, promptId: prompt.id },
    resume: { step: 'task1-drill', categoryId, promptId: prompt.id }
  }))

const task2Prompts = (typeId: WritingTask2TypeId): HubPrompt[] =>
  getWritingTask2Prompts(typeId, 'academic').map((prompt) => ({
    id: prompt.id,
    number: prompt.number,
    kicker: `ข้อ ${prompt.number} · ${prompt.title}`,
    title: prompt.questionText,
    drill: { step: 'task2-drill', typeId, promptId: prompt.id },
    resume: { step: 'task2-drill', typeId, promptId: prompt.id }
  }))

const task2Stage = (
  typeId: WritingTask2TypeId,
  emoji: string,
  name: string,
  sub: string,
  lesson: string
): HubStage => ({
  id: `t2-${typeId}`,
  task: 'task2',
  emoji,
  name: `Task 2 · ${name}`,
  sub,
  list: { step: 'task2-questions', typeId },
  prompts: task2Prompts(typeId),
  lessons: [WRITING_LESSON.task2Basics, lesson]
})

/** The course's taught order: Task 1 line → no-year charts → map, then the 4 Task 2 types. */
export const WRITING_JOURNEY: HubStage[] = [
  {
    id: 'timeline',
    task: 'task1',
    emoji: '📈',
    name: 'Task 1 · กราฟมีปี (Timeline)',
    sub: 'กราฟเส้น แท่ง ตาราง ที่มีหลายปี · บอกขึ้น-ลง',
    list: { step: 'task1-questions', categoryId: 'timeline' },
    prompts: task1Prompts('timeline', WRITING_TIMELINE_PRACTICE_PROMPTS),
    lessons: [WRITING_LESSON.task1Intro, WRITING_LESSON.lineGraph]
  },
  {
    id: 'no-timeline',
    task: 'task1',
    emoji: '📊',
    name: 'Task 1 · ไม่มีปี (No Timeline)',
    sub: 'พาย แท่ง ตาราง ปีเดียว · เทียบมาก-น้อย',
    list: { step: 'task1-questions', categoryId: 'no-timeline' },
    prompts: task1Prompts('no-timeline', WRITING_SNAPSHOT_PRACTICE_PROMPTS),
    lessons: [WRITING_LESSON.pieChart, WRITING_LESSON.barChart, WRITING_LESSON.table]
  },
  {
    id: 'map',
    task: 'task1',
    emoji: '🗺️',
    name: 'Task 1 · แผนที่ (Map)',
    sub: 'ก่อน-หลัง · อะไรสร้างใหม่ รื้อทิ้ง หรือเปลี่ยนไป',
    list: { step: 'task1-questions', categoryId: 'map' },
    prompts: task1Prompts('map', WRITING_MAP_PRACTICE_PROMPTS),
    lessons: [WRITING_LESSON.map]
  },
  task2Stage('double-question', '❓', 'Double Question', 'โจทย์ถาม 2 คำถาม · ตอบทีละข้อ', WRITING_LESSON.doubleQuestion),
  task2Stage(
    'advantages-disadvantages',
    '⚖️',
    'Advantages & Disadvantages',
    'ข้อดี-ข้อเสีย',
    WRITING_LESSON.advantagesDisadvantages
  ),
  task2Stage('to-what-extent', '🎯', 'To What Extent', 'เห็นด้วยแค่ไหน', WRITING_LESSON.toWhatExtent),
  task2Stage('discuss-both-views', '🗣️', 'Discuss Both Views', 'เล่าทั้ง 2 ฝั่ง แล้วบอกความเห็น', WRITING_LESSON.discussBothViews)
]

type PromptState = { status: 'done' | 'started' | 'new'; entry?: WritingPromptProgress }

const promptState = (progress: Record<string, WritingPromptProgress>, prompt: HubPrompt): PromptState => {
  const entry = progress[writingProgressKey(prompt.resume)]
  if (!entry) return { status: 'new' }
  return { status: entry.done ? 'done' : 'started', entry }
}

const stepLabel = (entry: WritingPromptProgress) =>
  `ทำถึงขั้น ${Math.min(entry.stepIndex + 1, Math.max(entry.totalSteps, 1))} จาก ${entry.totalSteps}`

/** The exercise to do next in a ด่าน: an unfinished one first, else the first not written yet. */
const nextInStage = (progress: Record<string, WritingPromptProgress>, stage: HubStage) => {
  let resume: { prompt: HubPrompt; entry: WritingPromptProgress } | null = null
  for (const prompt of stage.prompts) {
    const state = promptState(progress, prompt)
    if (state.status === 'started' && state.entry && (!resume || state.entry.at > resume.entry.at)) {
      resume = { prompt, entry: state.entry }
    }
  }
  if (resume) return { prompt: resume.prompt, entry: resume.entry as WritingPromptProgress | undefined }
  const fresh = stage.prompts.find((prompt) => promptState(progress, prompt).status === 'new')
  return fresh ? { prompt: fresh, entry: undefined } : null
}

/** Where the student is on the journey, worked out from saved progress only. */
export const buildWritingJourney = (progress: Record<string, WritingPromptProgress> = {}) => {
  const stages = WRITING_JOURNEY.map((stage) => {
    const done = stage.prompts.filter((prompt) => promptState(progress, prompt).status === 'done').length
    return { stage, done, passed: done >= WRITING_STAGE_GOAL }
  })
  const currentIndex = stages.findIndex((item) => !item.passed)
  const totalDone = Object.values(progress).filter((entry) => entry.done).length
  const current = currentIndex >= 0 ? stages[currentIndex] : null
  const next = current ? nextInStage(progress, current.stage) : null
  return { stages, currentIndex, current, next, totalDone, started: Object.keys(progress).length }
}

type PickId = 'timeline' | 'no-timeline' | 'map' | 'task2' | 'latest'

const PICKS: Array<{ id: PickId; emoji: string; name: string; sub: string }> = [
  { id: 'timeline', emoji: '📈', name: 'มีปี', sub: 'Timeline' },
  { id: 'no-timeline', emoji: '📊', name: 'ไม่มีปี', sub: 'No Timeline' },
  { id: 'map', emoji: '🗺️', name: 'แผนที่', sub: 'Map' },
  { id: 'task2', emoji: '✍️', name: 'Task 2', sub: 'เรียงความ' },
  { id: 'latest', emoji: '📰', name: 'ข้อสอบล่าสุด', sub: 'Task 1 + 2' }
]

const TASK2_STAGES = WRITING_JOURNEY.filter((stage) => stage.task === 'task2')

function StatusChip({ state }: { state: PromptState }) {
  if (state.status === 'done') return <span className="wjChip is-done">✓ เขียนแล้ว</span>
  if (state.status === 'started' && state.entry) return <span className="wjChip is-started">ทำค้าง · {stepLabel(state.entry)}</span>
  return null
}

function PromptRows({
  stage,
  progress,
  onOpen
}: {
  stage: HubStage
  progress: Record<string, WritingPromptProgress>
  onOpen: (target: WritingHubTarget) => void
}) {
  // Not-yet-finished first, keeping the list order, so "what to do next" is on top.
  const rows = [...stage.prompts]
    .map((prompt) => ({ prompt, state: promptState(progress, prompt) }))
    .sort((a, b) => Number(a.state.status === 'done') - Number(b.state.status === 'done'))
    .slice(0, 3)
  return (
    <div className="wjPickPanel">
      <ul className="wjRows">
        {rows.map(({ prompt, state }) => (
          <li key={prompt.id}>
            <button type="button" className="wjRow" onClick={() => onOpen(prompt.drill)}>
              <span className="wjRowText">
                <span className="wjRowKicker">{prompt.kicker}</span>
                <span className="wjRowTitle">{prompt.title}</span>
                <StatusChip state={state} />
              </span>
              <span className="wjRowGo">{state.status === 'started' ? 'เขียนต่อ →' : 'เขียน →'}</span>
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="wjLink" onClick={() => onOpen(stage.list)}>
        ดูทั้งหมด {stage.prompts.length} ข้อ →
      </button>
    </div>
  )
}

function LatestRow({ item }: { item: ExamItem }) {
  const isTask2 = item.tag.includes('Task 2')
  return (
    <li className="wjLatestItem">
      <span className={`wjTag ${isTask2 ? 'is-t2' : 'is-t1'}`}>{isTask2 ? 'Task 2' : 'Task 1'}</span>
      {item.isNew ? <span className="wjTag is-new">ใหม่</span> : null}
      <p className="wjLatestTitle">{item.title}</p>
      <p className="wjLatestMeta">{item.meta}</p>
    </li>
  )
}

export function WritingJourneyHub({
  writingProgress,
  onOpen
}: {
  writingProgress?: Record<string, WritingPromptProgress>
  onOpen: (target: WritingHubTarget) => void
}) {
  const progress = useMemo(() => writingProgress ?? {}, [writingProgress])
  const journey = useMemo(() => buildWritingJourney(progress), [progress])
  const [pick, setPick] = useState<PickId | null>(null)
  const [task2Type, setTask2Type] = useState<WritingTask2TypeId>('double-question')

  const isNew = journey.started === 0
  const { current, next, currentIndex } = journey

  // An unfinished exercise somewhere else (not the one the start card already offers).
  const elsewhere = useMemo(() => {
    const open = Object.values(progress)
      .filter((entry) => !entry.done)
      .sort((a, b) => (a.at < b.at ? 1 : -1))[0]
    if (!open || !next) return open ?? null
    return writingProgressKey(open.flow) === writingProgressKey(next.prompt.resume) ? null : open
  }, [progress, next])

  const latest = WRITING_RECALL.slice(0, 4)

  return (
    <div className="wjHub">
      <header className="wjHead">
        <p className="wjKicker">IELTS Academic Writing</p>
        <h1 className="wjH1">ฝึก Writing</h1>
        <p className="wjLead">เดินตามเส้นทางทีละด่าน · เริ่มที่การ์ดสีเหลืองได้เลยครับ</p>
      </header>

      {/* ── 1. Start here ── */}
      {current && next ? (
        <section className="wjStart" aria-label="เริ่มที่นี่">
          <p className="wjStartK">👉 {isNew ? 'เริ่มที่นี่' : next.entry ? 'ทำต่อจากที่ค้างไว้' : 'ข้อถัดไป'}</p>
          <p className="wjStartStage">
            ด่าน {currentIndex + 1} จาก {WRITING_JOURNEY.length} · {current.stage.name}
          </p>
          <p className="wjStartTitle">{next.prompt.title}</p>
          {stageSheetLine(current.stage) ? (
            <p className="wjSheet">
              <strong>📄 ดูชีทในคลาสที่ช่วยทำด่านนี้:</strong> {stageSheetLine(current.stage)}
            </p>
          ) : null}
          <div className="wjStartFoot">
            <span className="wjMeter" aria-label={`ด่านนี้ทำแล้ว ${current.done} จาก ${WRITING_STAGE_GOAL} ข้อ`}>
              {Array.from({ length: WRITING_STAGE_GOAL }, (_, i) => (
                <span key={i} className={i < current.done ? 'is-on' : ''} />
              ))}
              <em>
                ด่านนี้ {current.done}/{WRITING_STAGE_GOAL} ข้อ
                {next.entry ? ` · ${stepLabel(next.entry)}` : ''}
              </em>
            </span>
            <button type="button" className="wjGo is-big" onClick={() => onOpen(next.prompt.drill)}>
              {next.entry ? 'เขียนต่อ →' : 'เริ่มเขียนข้อนี้ →'}
            </button>
          </div>
          {elsewhere ? (
            <button type="button" className="wjAlso" onClick={() => onOpen(elsewhere.flow)}>
              หรือทำต่อที่ค้างไว้: <strong>{elsewhere.title}</strong> · {stepLabel(elsewhere)} →
            </button>
          ) : null}
        </section>
      ) : (
        <section className="wjStart is-finished" aria-label="ผ่านครบทุกด่าน">
          <p className="wjStartK">🎉 ผ่านครบทั้ง {WRITING_JOURNEY.length} ด่านแล้ว</p>
          <p className="wjStartTitle">ต่อไปลองเขียนข้อสอบล่าสุด หรือเลือกฝึกแบบที่ยังไม่มั่นใจด้านล่างครับ</p>
          <div className="wjStartFoot">
            <button type="button" className="wjGo is-big" onClick={() => onOpen({ step: 'latest', filter: 'all' })}>
              ดูข้อสอบล่าสุด →
            </button>
          </div>
        </section>
      )}

      {/* Placement test: big for a student who has not written anything yet, a slim line otherwise. */}
      <a className={`wjPlacement ${isNew ? 'is-new' : ''}`} href="/placement">
        <span aria-hidden="true">🎯</span>
        <span>
          <strong>ยังไม่รู้ว่าตัวเองอยู่ระดับไหน?</strong> ทำแบบทดสอบวัดระดับฟรี 15–20 นาที รู้ผลทันที
        </span>
        <span className="wjPlacementGo">ทดสอบ →</span>
      </a>

      {/* ── 2. Exercises ── */}
      <section className="wjSection" aria-labelledby="wj-journey">
        <h2 id="wj-journey" className="wjH2">
          <span className="wjH2Badge">แบบฝึกหัด</span> เส้นทางฝึก Writing
        </h2>
        <p className="wjH2Lead">ทำด่านละ {WRITING_STAGE_GOAL} ข้อ แล้วไปด่านถัดไป · เรียงตามบทเรียนในคอร์ส</p>
        <ol className="wjPath">
          {journey.stages.map(({ stage, done, passed }, index) => {
            const isCurrent = index === currentIndex
            return (
              <li key={stage.id} className={`wjStep ${passed ? 'is-passed' : ''} ${isCurrent ? 'is-current' : ''}`}>
                <span className="wjNode" aria-hidden="true">
                  {passed ? '✓' : index + 1}
                </span>
                <button type="button" className="wjStepCard" onClick={() => onOpen(stage.list)}>
                  <span className="wjStepEmoji" aria-hidden="true">
                    {stage.emoji}
                  </span>
                  <span className="wjStepText">
                    <span className="wjStepName">
                      {stage.name}
                      {isCurrent ? <span className="wjChip is-here">อยู่ตรงนี้</span> : null}
                    </span>
                    <span className="wjStepSub">{stage.sub}</span>
                    {stageSheetLine(stage) ? (
                      <span className="wjStepSheet">📄 ชีทในคลาส: {stageSheetLine(stage)}</span>
                    ) : null}
                  </span>
                  <span className="wjStepCount">
                    {passed ? 'ผ่านแล้ว' : `${done}/${WRITING_STAGE_GOAL}`}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </section>

      <section className="wjSection" aria-labelledby="wj-today">
        <h2 id="wj-today" className="wjH2">
          <span className="wjH2Badge">เลือกเอง</span> วันนี้อยากฝึกโจทย์แบบไหน?
        </h2>
        <div className="wjPicks" role="group" aria-label="เลือกประเภทโจทย์">
          {PICKS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`wjPick ${pick === item.id ? 'is-on' : ''}`}
              aria-pressed={pick === item.id}
              onClick={() => setPick(pick === item.id ? null : item.id)}
            >
              <span className="wjPickEmoji" aria-hidden="true">
                {item.emoji}
              </span>
              <span className="wjPickName">{item.name}</span>
              <span className="wjPickSub">{item.sub}</span>
            </button>
          ))}
        </div>

        {pick === null ? <p className="wjHint">👆 แตะเลือก 1 แบบ แล้วจะมีข้อแนะนำขึ้นมาให้ครับ</p> : null}

        {pick === 'timeline' || pick === 'no-timeline' || pick === 'map' ? (
          <PromptRows
            stage={WRITING_JOURNEY.find((stage) => stage.id === pick) as HubStage}
            progress={progress}
            onOpen={onOpen}
          />
        ) : null}

        {pick === 'task2' ? (
          <>
            <div className="wjTabs" role="group" aria-label="ประเภท Task 2">
              {TASK2_STAGES.map((stage) => {
                const typeId = stage.id.slice(3) as WritingTask2TypeId
                return (
                  <button
                    key={stage.id}
                    type="button"
                    className={`wjTab ${task2Type === typeId ? 'is-on' : ''}`}
                    aria-pressed={task2Type === typeId}
                    onClick={() => setTask2Type(typeId)}
                  >
                    {stage.emoji} {stage.name.replace('Task 2 · ', '')}
                  </button>
                )
              })}
            </div>
            <PromptRows
              stage={TASK2_STAGES.find((stage) => stage.id === `t2-${task2Type}`) as HubStage}
              progress={progress}
              onOpen={onOpen}
            />
          </>
        ) : null}

        {pick === 'latest' ? (
          <div className="wjPickPanel wjLatestPick">
            <button type="button" className="wjGo" onClick={() => onOpen({ step: 'latest', filter: 'all' })}>
              ล่าสุดทั้งหมด →
            </button>
            <button type="button" className="wjGo is-white" onClick={() => onOpen({ step: 'latest', filter: 'task1' })}>
              Task 1 ล่าสุด
            </button>
            <button type="button" className="wjGo is-white" onClick={() => onOpen({ step: 'latest', filter: 'task2' })}>
              Task 2 ล่าสุด
            </button>
          </div>
        ) : null}
      </section>

      {/* ── 3. Latest exam questions ── */}
      <section className="wjSection wjLatest" aria-labelledby="wj-latest">
        <h2 id="wj-latest" className="wjH2">
          <span className="wjH2Badge is-red">ข้อสอบล่าสุด</span> โจทย์ที่เพิ่งออกสอบจริง
        </h2>
        <p className="wjH2Lead">รวบรวมจากผู้สอบจริง · ไม่ใช่ข้อสอบทางการ</p>
        <ul className="wjLatestList">
          {latest.map((item, index) => (
            <LatestRow key={index} item={item} />
          ))}
        </ul>
        <button type="button" className="wjGo is-white" onClick={() => onOpen({ step: 'latest', filter: 'all' })}>
          ดูทั้งหมด + เก็งข้อสอบเดือนนี้ →
        </button>
      </section>

      <p className="wjMore">
        ฝึกเพิ่ม:{' '}
        <button type="button" className="wjLink" onClick={() => onOpen({ step: 'task1-categories' })}>
          Task 1 ทุกประเภท (รวม Mixed, Process)
        </button>{' '}
        ·{' '}
        <button type="button" className="wjLink" onClick={() => onOpen({ step: 'gt-home' })}>
          General Training
        </button>
      </p>
    </div>
  )
}
