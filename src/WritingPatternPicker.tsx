import { useState } from 'react'
import { writingLessonSheets, writingLessonUrl, writingSourceLine } from './writingCourseSources'

export type PatternChoice = { id: string; titleEn: string; titleTh: string; spotTh: string }

export type PatternPlanRow = { role: string; label: string; jobTh: string; openers: string[] }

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
 * Step 0 of a Writing drill (Task 1 and Task 2): read the question, pick its type, then see
 * this question's paragraph plan (the course pattern) and the lesson that teaches it — then write.
 */
export function WritingPatternPicker({
  choices,
  correctId,
  wrongPickTh,
  question,
  planRows,
  noteTh,
  lessonKeys,
  alreadyPicked,
  onStart
}: {
  choices: PatternChoice[]
  correctId: string
  /** What to say when the learner picks `picked` for this question. */
  wrongPickTh: (picked: string) => string
  /** "โจทย์ข้อนี้เป็นแบบไหน?" + where to look. */
  question: { titleTh: string; hintTh: string }
  planRows: PatternPlanRow[]
  /** One line under the plan (e.g. Task 1's closed transition list). */
  noteTh?: string
  /** Most helpful lesson first. */
  lessonKeys: string[]
  /** Re-opened after the learner already picked: show the plan straight away. */
  alreadyPicked?: boolean
  onStart: () => void
}) {
  const [picked, setPicked] = useState<string | null>(alreadyPicked ? correctId : null)
  const [wrong, setWrong] = useState<string | null>(null)
  const guide = choices.find((choice) => choice.id === correctId)

  if (picked !== correctId || !guide) {
    return (
      <div className="t2pCard">
        <p className="t2pKicker">ขั้นที่ 1 · อ่านโจทย์ก่อน</p>
        <h3 className="t2pTitle">{question.titleTh}</h3>
        <p className="t2pHint">{question.hintTh}</p>
        <div className="t2pChoices">
          {choices.map((choice) => (
            <button
              key={choice.id}
              type="button"
              className={`t2pChoice ${wrong === choice.id ? 'is-wrong' : ''}`}
              onClick={() => {
                if (choice.id === correctId) {
                  setPicked(choice.id)
                  setWrong(null)
                } else {
                  setWrong(choice.id)
                }
              }}
            >
              <strong>{choice.titleEn}</strong>
              <small>{choice.titleTh}</small>
            </button>
          ))}
        </div>
        {wrong ? <p className="t2pWrong">{wrongPickTh(wrong)}</p> : null}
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
        {planRows.map((row) => (
          <li key={row.role}>
            <b>{row.label}</b>
            {row.jobTh ? <span className="t2pJob">{row.jobTh}</span> : null}
            {row.openers.length ? <span className="t2pOpeners">{row.openers.join('  →  ')}</span> : null}
          </li>
        ))}
      </ol>
      {noteTh ? <p className="t2pNote">{noteTh}</p> : null}

      <p className="t2pLessonHead">บทเรียนที่ช่วยข้อนี้มากที่สุด</p>
      {lessonKeys.map((key, index) => (
        <LessonButton key={key} lessonKey={key} primary={index === 0} />
      ))}

      <button type="button" className="t2pStart" onClick={onStart}>
        เริ่มเขียนตามแพทเทิร์นนี้ →
      </button>
    </div>
  )
}
