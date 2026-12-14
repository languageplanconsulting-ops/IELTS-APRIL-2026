import { useState } from 'react'
import type { WritingTask2Prompt, WritingTask2TypeId } from './writingTask2Data'
import {
  TASK2_TYPE_GUIDES,
  TASK2_TYPE_ORDER,
  task2PatternPlan,
  task2WrongPickTh
} from './writingTask2Coach'
import { WRITING_LESSON, writingLessonSheets, writingLessonUrl, writingSourceLine } from './writingCourseSources'

/** One lesson as a big tap target: title line, sheet name, "open" arrow. */
function LessonButton({ lessonKey, primary }: { lessonKey: string; primary?: boolean }) {
  const url = writingLessonUrl(lessonKey)
  const line = writingSourceLine(lessonKey)
  const sheets = writingLessonSheets(lessonKey)
  if (!url || !line) return null
  return (
    <a className={`t2pLesson ${primary ? 'is-primary' : ''}`} href={url} target="_blank" rel="noopener noreferrer">
      <span className="t2pLessonLine">{line}</span>
      {sheets.length ? <span className="t2pLessonSheet">📄 ชีท: {sheets.join(' · ')} — ดาวน์โหลดได้ในบทเรียน</span> : null}
      <span className="t2pLessonGo">เปิดบทเรียน + ดาวน์โหลดชีท ↗</span>
    </a>
  )
}

/**
 * Step 0 of a Task 2 drill: read the question, pick its type, then see this question's
 * paragraph plan (the course pattern) and the lesson that teaches it — before writing.
 */
export function Task2PatternPicker({
  prompt,
  alreadyPicked,
  onStart
}: {
  prompt: WritingTask2Prompt
  /** Re-opened from the question card after the learner already picked: show the plan straight away. */
  alreadyPicked?: boolean
  onStart: () => void
}) {
  const [picked, setPicked] = useState<WritingTask2TypeId | null>(alreadyPicked ? prompt.typeId : null)
  const [wrong, setWrong] = useState<WritingTask2TypeId | null>(null)
  const correct = picked === prompt.typeId
  const guide = TASK2_TYPE_GUIDES[prompt.typeId]

  if (!correct) {
    return (
      <div className="t2pCard">
        <p className="t2pKicker">ขั้นที่ 1 · อ่านโจทย์ด้านบนก่อน</p>
        <h3 className="t2pTitle">โจทย์ข้อนี้เป็นแบบไหน?</h3>
        <p className="t2pHint">ดูที่ประโยคสุดท้ายของโจทย์ แล้วเลือกแพทเทิร์นที่จะใช้เขียน</p>
        <div className="t2pChoices">
          {TASK2_TYPE_ORDER.map((typeId) => (
            <button
              key={typeId}
              type="button"
              className={`t2pChoice ${wrong === typeId ? 'is-wrong' : ''}`}
              onClick={() => {
                if (typeId === prompt.typeId) {
                  setPicked(typeId)
                  setWrong(null)
                } else {
                  setWrong(typeId)
                }
              }}
            >
              <strong>{TASK2_TYPE_GUIDES[typeId].titleEn}</strong>
              <small>{TASK2_TYPE_GUIDES[typeId].titleTh}</small>
            </button>
          ))}
        </div>
        {wrong ? <p className="t2pWrong">{task2WrongPickTh(wrong, prompt)}</p> : null}
      </div>
    )
  }

  return (
    <div className="t2pCard is-plan">
      <p className="t2pKicker">ขั้นที่ 2 · แพทเทิร์นที่จะใช้</p>
      <h3 className="t2pTitle">
        ✓ {guide.titleEn} <span>({guide.titleTh})</span>
      </h3>
      <p className="t2pHint">{guide.spotTh}</p>

      <ol className="t2pPlan">
        {task2PatternPlan(prompt).map((row) => (
          <li key={row.role}>
            <b>{row.label}</b>
            {row.jobTh ? <span className="t2pJob">{row.jobTh}</span> : null}
            <span className="t2pOpeners">{row.openers.join('  →  ')}</span>
          </li>
        ))}
      </ol>

      <p className="t2pLessonHead">บทเรียนที่ช่วยข้อนี้มากที่สุด</p>
      <LessonButton lessonKey={guide.lessonKey} primary />
      <LessonButton lessonKey={WRITING_LESSON.task2Basics} />

      <button type="button" className="t2pStart" onClick={onStart}>
        เริ่มเขียนตามแพทเทิร์นนี้ →
      </button>
    </div>
  )
}
