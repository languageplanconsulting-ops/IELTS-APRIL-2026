import type { ReportMistake, ReportMistakeRepeat } from './speakingReportLayout'
import { formatThaiShortDate } from './speakingMistakeRuleFill'
import './SpeakingMistakeRuleLine.css'

// One short rule on each Speaking mistake ("📌 because + ประโยค · because of + คำนาม") and a red
// "ผิดซ้ำ" bar when the student broke the same rule in an earlier test. The owner approved this
// simple version (Dec 2026) after rejecting step-by-step rule cards as too confusing.

/** Red bar on top of a mistake card: "⚠ ผิดซ้ำ ครั้งที่ 2 · กฎเดิม!" + what they said last time. */
export function MistakeRepeatBar({ repeat }: { repeat?: ReportMistakeRepeat }) {
  if (!repeat || repeat.times < 2) return null
  const when = formatThaiShortDate(repeat.lastAt)
  return (
    <>
      <p className="rptAgainBar">⚠ ผิดซ้ำ ครั้งที่ {repeat.times} · กฎเดิม!</p>
      {repeat.lastOriginal ? (
        <p className="rptAgainBefore">
          ครั้งที่แล้ว{when ? ` (${when})` : ''} นักเรียนพูดว่า: <b>“{repeat.lastOriginal}”</b>
        </p>
      ) : null}
    </>
  )
}

/** The yellow rule box. Nothing when the mistake has no rule (the card shows the grader's reason). */
export function MistakeRuleBox({ mistake, label }: { mistake: ReportMistake; label?: string }) {
  if (!mistake.ruleTh) return null
  return (
    <div className="rptRuleBox">
      <p className="rptRuleText">
        {label ? <span className="rptRuleLabel">{label}</span> : null}📌 {mistake.ruleTh}
      </p>
      {mistake.ruleExample ? <p className="rptRuleExample">ตัวอย่าง: {mistake.ruleExample}</p> : null}
    </div>
  )
}
