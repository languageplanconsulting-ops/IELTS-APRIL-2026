import { useState } from 'react'
import './SpeakingMistakeReminder.css'
import './SpeakingMistakeRuleLine.css'

// "Before you start" card on the Speaking preparation screen: the mistakes this student keeps
// repeating (from their last 10 reports) and what they got wrong last time. Built by the server
// (server/speakingMistakeReminder.mjs → GET /api/me/speaking-mistake-reminder). It never blocks
// the test: it sits above the question and folds away with one tap.

export type MistakeReminderExample = {
  originalText: string
  correctedText: string
  /** The student's own sentence (false = a fixed example). */
  own: boolean
  /** That sentence is from their most recent test. */
  fromLastTest: boolean
}

export type MistakeReminderTopItem = {
  /** One of the 10 mistake types. */
  type: string
  label: string
  /** The exact slip inside that type, e.g. "ลืม a / an". */
  detail: string
  cue: string
  tipTh: string
  tests: number
  times: number
  inLastTest: boolean
  example: MistakeReminderExample
}

export type MistakeReminderLastItem = {
  pattern: string
  label: string
  cue: string
  tipTh: string
  originalText: string
  correctedText: string
  isRepeat: boolean
}

/** One exact rule broken in 2+ recent tests ("because + ประโยค · because of + คำนาม"). */
export type MistakeReminderRule = {
  id: string
  ruleTh: string
  example: string
  /** Tests (of the last 10) with this rule broken. */
  tests: number
  times: number
  inLastTest: boolean
  /** The student's own newest sentence for this rule. */
  own: { originalText: string; correctedText: string } | null
}

export type SpeakingMistakeReminderData = {
  testsCounted: number
  top: MistakeReminderTopItem[]
  /** Sent by the server since Dec 2026; shown only where the speakingMistakeRules feature is on. */
  rules?: MistakeReminderRule[]
  lastTest: {
    createdAt: string
    testMode: string
    topicTitle: string
    mistakeCount: number
    items: MistakeReminderLastItem[]
  }
}

const MODE_LABELS: Record<string, string> = {
  part1: 'Part 1',
  part2: 'Part 2',
  part3: 'Part 3',
  full: 'Full Mock'
}

/** "วันนี้" / "เมื่อวาน" / "5 วันก่อน" */
export const describeDaysAgo = (iso: string, now = Date.now()) => {
  const time = new Date(iso).getTime()
  if (!Number.isFinite(time)) return ''
  const startOfDay = (value: number) => {
    const date = new Date(value)
    date.setHours(0, 0, 0, 0)
    return date.getTime()
  }
  const days = Math.round((startOfDay(now) - startOfDay(time)) / 86_400_000)
  if (days <= 0) return 'วันนี้'
  if (days === 1) return 'เมื่อวาน'
  return `${days} วันก่อน`
}

/** True when the card has something worth showing. */
export const hasMistakeReminderContent = (data: SpeakingMistakeReminderData | null | undefined) =>
  Boolean(
    data && (data.top.length || data.rules?.length || data.lastTest.items.length || data.lastTest.mistakeCount === 0)
  )

function Pair({ wrong, right }: { wrong: string; right: string }) {
  return (
    <p className="mrPair">
      <span className="mrWrong">
        <span className="mrMark" aria-hidden="true">✗</span>
        <s>{wrong}</s>
      </span>
      <span className="mrRight">
        <span className="mrMark" aria-hidden="true">✓</span>
        <strong>{right}</strong>
      </span>
    </p>
  )
}

export function SpeakingMistakeReminder({
  data,
  showRules = false
}: {
  data: SpeakingMistakeReminderData
  /** Name the exact rules (speakingMistakeRules feature) instead of the broad mistake types. */
  showRules?: boolean
}) {
  const [collapsed, setCollapsed] = useState(false)
  const rules = showRules ? (Array.isArray(data?.rules) ? data.rules : []).filter((rule) => rule?.ruleTh) : []
  if (!hasMistakeReminderContent(showRules ? data : data && { ...data, rules: [] })) return null

  const { top, lastTest, testsCounted } = data
  // The rules say exactly what to watch, so they take the place of the broad types; sentences
  // already shown with a rule are not repeated in "last time".
  const ruleQuotes = new Set(rules.map((rule) => rule.own?.originalText).filter(Boolean))
  const lastItems = rules.length ? lastTest.items.filter((item) => !ruleQuotes.has(item.originalText)) : lastTest.items
  const cues = [...new Set([...top.map((item) => item.cue), ...lastTest.items.map((item) => item.cue)])].slice(0, 3)
  const lastWhen = [MODE_LABELS[lastTest.testMode] || 'Speaking', describeDaysAgo(lastTest.createdAt)].filter(Boolean).join(' · ')

  if (collapsed) {
    return (
      <section className="mistakeReminder is-collapsed" aria-label="จุดที่ต้องระวังรอบนี้">
        <span className="mrCollapsedLabel">ระวังรอบนี้:</span>
        {cues.length ? (
          <span className="mrChips">
            {cues.map((cue) => (
              <span key={cue} className="mrChip">
                {cue}
              </span>
            ))}
          </span>
        ) : (
          <span className="mrChips">พูดให้ดีเหมือนครั้งที่แล้ว</span>
        )}
        <button type="button" className="mrLink" onClick={() => setCollapsed(false)}>
          ดูอีกครั้ง
        </button>
      </section>
    )
  }

  return (
    <section className="mistakeReminder" aria-label="จุดที่นักเรียนพลาดซ้ำ ก่อนเริ่มสอบ">
      <div className="mrHead">
        <span className="mrEyebrow">ก่อนเริ่ม · จุดที่นักเรียนพลาดซ้ำ</span>
        <button type="button" className="mrLink" onClick={() => setCollapsed(true)}>
          ซ่อน
        </button>
      </div>

      {rules.length ? (
        <>
          <p className="mrTitle">รอบนี้ระวัง {rules.length} กฎนี้</p>
          <p className="mrLead">จากที่นักเรียนเคยพูดผิดใน Speaking {testsCounted} ครั้งล่าสุด</p>
          <ol className="mrRules">
            {rules.map((rule) => (
              <li key={rule.id} className="mrRuleItem">
                <p className="mrRuleLine">
                  📌 {rule.ruleTh} <span className="mrRuleCount">พลาด {rule.tests} ครั้ง</span>
                </p>
                {rule.own ? (
                  <p className="mrRuleSaid">
                    {rule.inLastTest ? 'ครั้งที่แล้วนักเรียนพูดว่า' : 'นักเรียนเคยพูดว่า'} <s>{rule.own.originalText}</s> →{' '}
                    <strong>{rule.own.correctedText}</strong>
                  </p>
                ) : (
                  <p className="mrRuleExample">ตัวอย่าง: {rule.example}</p>
                )}
                {!rule.inLastTest ? <p className="mrWin">ครั้งล่าสุดนักเรียนไม่พลาดกฎนี้แล้ว — รักษาไว้นะ</p> : null}
              </li>
            ))}
          </ol>
        </>
      ) : top.length ? (
        <>
          <p className="mrTitle">รอบนี้ระวัง {top.length} เรื่องนี้ — นักเรียนพลาดซ้ำมาหลายครั้งแล้ว</p>
          <p className="mrLead">นับจาก {testsCounted} ครั้งล่าสุดที่นักเรียนสอบ Speaking</p>
          <ol className="mrList">
            {top.map((item) => (
              <li key={item.type} className="mrItem">
                <div className="mrItemHead">
                  <span className="mrLabel">{item.label}</span>
                  <span className="mrCount">
                    พลาดใน {item.tests} จาก {testsCounted} ครั้ง · รวม {item.times} จุด
                  </span>
                  {item.inLastTest ? <span className="mrAgain">ครั้งที่แล้วก็พลาด</span> : null}
                </div>
                <p className="mrSource">
                  {item.example.fromLastTest
                    ? 'ครั้งที่แล้วนักเรียนพูดว่า'
                    : item.example.own
                      ? 'นักเรียนเคยพูดว่า'
                      : 'ตัวอย่าง'}
                </p>
                <Pair wrong={item.example.originalText} right={item.example.correctedText} />
                <p className="mrTip">
                  <span className="mrTipTag">วิธีเลี่ยง</span>
                  <strong>{item.detail}</strong> — {item.tipTh}
                </p>
                {!item.inLastTest ? <p className="mrWin">ครั้งล่าสุดนักเรียนไม่พลาดจุดนี้แล้ว — รักษาไว้นะ</p> : null}
              </li>
            ))}
          </ol>
        </>
      ) : null}

      <div className="mrLast">
        {lastTest.mistakeCount === 0 ? (
          <p className="mrLastTitle">ครั้งที่แล้ว ({lastWhen}) ไม่พบจุดผิดไวยากรณ์เลย เก่งมาก — รอบนี้ทำให้ได้อีก</p>
        ) : !lastItems.length ? (
          <p className="mrLastTitle">
            ครั้งที่แล้ว ({lastWhen}) พลาดทั้งหมด {lastTest.mistakeCount} จุด —{' '}
            {rules.length ? 'กฎที่ต้องระวังอยู่ด้านบนแล้ว' : 'ดูข้อที่มีป้าย “ครั้งที่แล้วก็พลาด” ด้านบน'}
          </p>
        ) : (
          <>
            <p className="mrLastTitle">
              {rules.length || top.length ? `จุดอื่นที่พลาดครั้งที่แล้ว (${lastWhen})` : `ครั้งที่แล้ว (${lastWhen}) นักเรียนพูดผิดตรงนี้`} — รอบนี้อย่าให้ซ้ำ
            </p>
            <ul className="mrLastList">
              {lastItems.map((item) => (
                <li key={`${item.pattern}-${item.originalText}`}>
                  <span className="mrLastLabel">
                    {item.label}
                    {item.isRepeat ? <span className="mrRepeat">ซ้ำ</span> : null}
                  </span>
                  <Pair wrong={item.originalText} right={item.correctedText} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {cues.length ? (
        <p className="mrCheck">
          <span>ระหว่างพูด เช็กในหัวสั้น ๆ:</span>
          {cues.map((cue) => (
            <span key={cue} className="mrChip">
              {cue}
            </span>
          ))}
        </p>
      ) : null}

      <button type="button" className="mrOk" onClick={() => setCollapsed(true)}>
        รับทราบ ไปเตรียมตัวต่อ
      </button>
    </section>
  )
}
