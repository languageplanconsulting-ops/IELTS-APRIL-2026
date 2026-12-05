import { useMemo, useState } from 'react'
import './SpeakingCoachedRetry.css'
import type { ReportMistake } from './speakingReportLayout'
import { MistakeRuleBox } from './SpeakingMistakeRuleLine'
import {
  buildCoachedRetryContext,
  buildCorrectedAnswer,
  buildFocusGroups,
  findMistakeSentence,
  isFixCorrect,
  pickFocusGroup,
  splitAroundQuote,
  toFirstLetterCue,
  type CoachedRetryComparison,
  type CoachedRetryContext,
  type CorrectedPiece
} from './speakingCoachedRetryLogic'

// ซ้อมแก้: a full-screen, step-by-step coached second try, opened from the Speaking report.
// Rendered at the App root (not inside the Speaking section) because that section's entry
// animation leaves a transform that would trap a fixed overlay.

export type CoachedRetryInput = {
  topicTitle: string
  testMode: string
  mistakes: ReportMistake[]
  answers: Array<{ question: string; text: string }>
  /** Mistake types this student keeps repeating (habit drills): first choice for the focus. */
  repeatTypes: string[]
  reportKey: string
  canRecordAgain: boolean
}

type Step = 'pick' | 'fix' | 'rehearse' | 'record'
type FixState = { value: string; tries: number; status: 'open' | 'right' | 'shown' }

const STEPS: Array<{ key: Step; label: string }> = [
  { key: 'pick', label: 'เลือก 1 เรื่อง' },
  { key: 'fix', label: 'แก้เอง' },
  { key: 'rehearse', label: 'ซ้อมช้า ๆ' },
  { key: 'record', label: 'อัดใหม่' }
]

const shortLabel = (label: string) => label.split(' (')[0]

function Pieces({ pieces }: { pieces: CorrectedPiece[] }) {
  return (
    <>
      {pieces.map((piece, index) =>
        piece.fixed ? (
          <mark key={index} className="crFixed">
            {piece.text}
          </mark>
        ) : (
          <span key={index}>{piece.text}</span>
        )
      )}
    </>
  )
}

export function SpeakingCoachedRetry({
  input,
  onClose,
  onRecordAgain,
  previewTag
}: {
  input: CoachedRetryInput
  onClose: () => void
  onRecordAgain: (context: CoachedRetryContext) => void
  previewTag?: boolean
}) {
  const groups = useMemo(() => buildFocusGroups(input.mistakes), [input.mistakes])
  const defaultFocus = useMemo(() => pickFocusGroup(groups, input.repeatTypes), [groups, input.repeatTypes])
  const [focusType, setFocusType] = useState(defaultFocus?.type || '')
  const [step, setStep] = useState<Step>('pick')
  const [fixes, setFixes] = useState<Record<string, FixState>>({})
  const [round, setRound] = useState<1 | 2>(1)
  const [roundDone, setRoundDone] = useState<{ 1: boolean; 2: boolean }>({ 1: false, 2: false })

  const focus = groups.find((group) => group.type === focusType) || defaultFocus
  const answerTexts = input.answers.map((answer) => answer.text)
  const otherCount = groups.reduce((sum, group) => sum + (group.type === focus?.type ? 0 : group.items.length), 0)
  const corrected = useMemo(
    () =>
      input.answers
        .map((answer) => ({ question: answer.question, pieces: buildCorrectedAnswer(answer.text, input.mistakes) }))
        .filter((item) => item.pieces.length > 0),
    [input.answers, input.mistakes]
  )

  if (!focus) {
    return (
      <div className="crOverlay" role="dialog" aria-modal="true" aria-label="ซ้อมแก้">
        <div className="crSheet">
          <header className="crTop">
            <strong>ซ้อมแก้</strong>
            <button type="button" className="crClose" onClick={onClose}>
              ปิด ✕
            </button>
          </header>
          <div className="crBody">
            <p className="crLead">รายงานนี้ไม่มีจุดผิดด้าน grammar ให้ซ้อมแก้ เก่งมาก ✓</p>
          </div>
        </div>
      </div>
    )
  }

  const fixKey = (mistake: ReportMistake) => `${focus.type}|${mistake.originalText}`
  const fixOf = (mistake: ReportMistake): FixState =>
    fixes[fixKey(mistake)] || { value: mistake.originalText, tries: 0, status: 'open' }
  const setFix = (mistake: ReportMistake, next: Partial<FixState>) =>
    setFixes((current) => ({ ...current, [fixKey(mistake)]: { ...fixOf(mistake), ...next } }))
  const doneCount = focus.items.filter((mistake) => fixOf(mistake).status !== 'open').length
  const allFixed = doneCount === focus.items.length
  const stepIndex = STEPS.findIndex((item) => item.key === step)

  const check = (mistake: ReportMistake) => {
    const state = fixOf(mistake)
    if (isFixCorrect(state.value, mistake)) setFix(mistake, { status: 'right' })
    else setFix(mistake, { tries: state.tries + 1 })
  }

  const recordAgain = () =>
    onRecordAgain(
      buildCoachedRetryContext({
        topicTitle: input.topicTitle,
        testMode: input.testMode,
        focus,
        groups,
        fromReportKey: input.reportKey
      })
    )

  return (
    <div className="crOverlay" role="dialog" aria-modal="true" aria-label="ซ้อมแก้">
      <div className="crSheet">
        <header className="crTop">
          <div>
            <strong>ซ้อมแก้</strong>
            {previewTag ? <span className="crPreview">ทดสอบ · แอดมินเห็นคนเดียว</span> : null}
            <p className="crTopic">{input.topicTitle}</p>
          </div>
          <button type="button" className="crClose" onClick={onClose}>
            ปิด ✕
          </button>
        </header>

        <ol className="crSteps" aria-label="ขั้นตอน">
          {STEPS.map((item, index) => (
            <li key={item.key} className={index === stepIndex ? 'is-now' : index < stepIndex ? 'is-done' : ''}>
              <b>{index < stepIndex ? '✓' : index + 1}</b>
              <span>{item.label}</span>
            </li>
          ))}
        </ol>

        <div className="crBody">
          {step === 'pick' && (
            <section>
              <h2 className="crH">รอบนี้แก้เรื่องเดียว</h2>
              <p className="crLead">
                แก้ทีละเรื่องได้ผลกว่าแก้ทุกอย่างพร้อมกัน เราเลือกเรื่องที่นักเรียนพลาดบ่อยที่สุดให้แล้ว เปลี่ยนได้
              </p>
              <div className="crTypes" role="radiogroup" aria-label="เรื่องที่จะแก้">
                {groups.map((group) => (
                  <button
                    key={group.type}
                    type="button"
                    role="radio"
                    aria-checked={group.type === focus.type}
                    className={`crType ${group.type === focus.type ? 'is-on' : ''}`.trim()}
                    onClick={() => {
                      setFocusType(group.type)
                      setFixes({})
                    }}
                  >
                    <strong>{shortLabel(group.label)}</strong>
                    <span>
                      {group.items.length} จุด
                      {input.repeatTypes.includes(group.type) ? ' · พลาดซ้ำ' : ''}
                    </span>
                  </button>
                ))}
              </div>
              <p className="crNote">
                อีก {otherCount} จุดในเรื่องอื่น ยังอยู่ในรายงานครบทุกจุด ไว้ซ้อมรอบหน้า
              </p>
              <div className="crActions">
                <button type="button" className="crBtn" onClick={() => setStep('fix')}>
                  เริ่มแก้ {shortLabel(focus.label)} ({focus.items.length} จุด) →
                </button>
              </div>
            </section>
          )}

          {step === 'fix' && (
            <section>
              <h2 className="crH">
                แก้เอง: {shortLabel(focus.label)} <span className="crCount">แก้แล้ว {doneCount} / {focus.items.length}</span>
              </h2>
              <p className="crLead">แก้คำที่ขีดเส้นใต้ในช่องด้านล่าง แล้วกด ตรวจ · เฉลยจะขึ้นหลังจากนักเรียนลองเองก่อน</p>
              <div className="crFixList">
                {focus.items.map((mistake, index) => {
                  const state = fixOf(mistake)
                  const sentence = findMistakeSentence(answerTexts, mistake.originalText) || mistake.originalText
                  const parts = splitAroundQuote(sentence, mistake.originalText)
                  return (
                    <article key={fixKey(mistake)} className={`crFix is-${state.status}`}>
                      <p className="crFixNo">ข้อ {index + 1}</p>
                      <p className="crSentence">
                        <span className="crTag">นักเรียนพูดว่า</span>
                        {parts.before}
                        {parts.mark ? <u>{parts.mark}</u> : null}
                        {parts.after}
                      </p>
                      {state.status === 'open' ? (
                        <>
                          <div className="crInputRow">
                            <input
                              type="text"
                              className="crInput"
                              value={state.value}
                              aria-label={`แก้ "${mistake.originalText}" ให้ถูก`}
                              autoCapitalize="off"
                              autoCorrect="off"
                              spellCheck={false}
                              onChange={(event) => setFix(mistake, { value: event.target.value })}
                              onKeyDown={(event) => {
                                if (event.key === 'Enter') check(mistake)
                              }}
                            />
                            <button type="button" className="crBtn crBtnSm" onClick={() => check(mistake)}>
                              ตรวจ
                            </button>
                          </div>
                          {state.tries > 0 ? (
                            <div className="crHint">
                              <b>ยังไม่ใช่ ลองอีกครั้ง</b>
                              {mistake.ruleTh ? (
                                <span>คำใบ้: 📌 {mistake.ruleTh}</span>
                              ) : mistake.reasonThai ? (
                                <span>คำใบ้: {mistake.reasonThai}</span>
                              ) : null}
                              {state.tries >= 2 ? (
                                <button type="button" className="crLink" onClick={() => setFix(mistake, { status: 'shown' })}>
                                  ดูเฉลย
                                </button>
                              ) : null}
                            </div>
                          ) : null}
                        </>
                      ) : (
                        <div className="crResult">
                          <p>
                            <span className={`crTag ${state.status === 'right' ? 'is-good' : 'is-shown'}`}>
                              {state.status === 'right' ? '✓ ถูกต้อง' : 'เฉลย'}
                            </span>
                            <strong>{mistake.correctedText}</strong>
                          </p>
                          {mistake.ruleTh ? (
                            <MistakeRuleBox mistake={mistake} />
                          ) : mistake.reasonThai ? (
                            <p className="crWhy">{mistake.reasonThai}</p>
                          ) : null}
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
              <div className="crActions">
                <button type="button" className="crBtn crBtnGhost" onClick={() => setStep('pick')}>
                  ← เปลี่ยนเรื่อง
                </button>
                <button type="button" className="crBtn" disabled={!allFixed} onClick={() => setStep('rehearse')}>
                  {allFixed ? 'ไปซ้อมพูด →' : `แก้ให้ครบก่อน (เหลือ ${focus.items.length - doneCount})`}
                </button>
              </div>
            </section>
          )}

          {step === 'rehearse' && (
            <section>
              <h2 className="crH">ซ้อมช้า ๆ ไม่จับเวลา</h2>
              <p className="crLead">
                นี่คือคำตอบของนักเรียนเอง ที่แก้ทุกจุดแล้ว (สีเขียว) อ่านออกเสียงช้า ๆ ให้ปากชินกับแบบที่ถูก
              </p>
              <div className="crRoundTabs" role="tablist">
                <button type="button" role="tab" aria-selected={round === 1} className={round === 1 ? 'is-on' : ''} onClick={() => setRound(1)}>
                  รอบ 1 · อ่านเต็ม {roundDone[1] ? '✓' : ''}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={round === 2}
                  className={round === 2 ? 'is-on' : ''}
                  disabled={!roundDone[1]}
                  onClick={() => setRound(2)}
                >
                  รอบ 2 · เหลือแค่ตัวอักษรแรก {roundDone[2] ? '✓' : ''}
                </button>
              </div>
              <p className="crFocusLine">
                ระวังเรื่อง: <span className="crChip">{shortLabel(focus.label)}</span>
              </p>
              <div className="crAnswers">
                {corrected.map((item, index) => (
                  <article key={index} className="crAnswer">
                    {item.question ? <p className="crQ">{item.question}</p> : null}
                    <p className={`crA ${round === 2 ? 'is-cue' : ''}`}>
                      <Pieces pieces={round === 1 ? item.pieces : toFirstLetterCue(item.pieces)} />
                    </p>
                  </article>
                ))}
              </div>
              <div className="crActions">
                {round === 1 ? (
                  <button
                    type="button"
                    className="crBtn"
                    onClick={() => {
                      setRoundDone((current) => ({ ...current, 1: true }))
                      setRound(2)
                    }}
                  >
                    อ่านออกเสียงจบแล้ว → รอบ 2
                  </button>
                ) : (
                  <button
                    type="button"
                    className="crBtn"
                    onClick={() => {
                      setRoundDone((current) => ({ ...current, 2: true }))
                      setStep('record')
                    }}
                  >
                    พูดจบแล้ว → อัดใหม่
                  </button>
                )}
              </div>
            </section>
          )}

          {step === 'record' && (
            <section>
              <h2 className="crH">อัดข้อนี้ใหม่ จับเวลาเหมือนจริง</h2>
              <p className="crLead">
                ตอบคำถามเดิมอีกครั้ง พูดตามที่ซ้อมไว้ เราจะเทียบกับครั้งแรกให้ดูว่าแก้ได้กี่จุด
              </p>
              <table className="crPlan">
                <tbody>
                  <tr>
                    <th>ครั้งแรก</th>
                    <td>{groups.reduce((sum, group) => sum + group.items.length, 0)} จุด</td>
                  </tr>
                  <tr>
                    <th>เรื่องที่ซ้อม</th>
                    <td>
                      {shortLabel(focus.label)} · {focus.items.length} จุด
                    </td>
                  </tr>
                  <tr>
                    <th>เป้าหมาย</th>
                    <td>เหลือไม่เกิน 2 จุด</td>
                  </tr>
                </tbody>
              </table>
              <div className="crActions">
                <button type="button" className="crBtn crBtnGhost" onClick={() => setStep('rehearse')}>
                  ← ซ้อมอีกรอบ
                </button>
                <button type="button" className="crBtn" onClick={recordAgain}>
                  {input.canRecordAgain ? '🎤 เริ่มอัดข้อนี้ใหม่ →' : 'บันทึกแล้ว · ไปเลือกหัวข้อนี้ในคลัง →'}
                </button>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

/** Shown at the top of the next report on the same topic: the honest before/after. */
export function CoachedRetryResult({
  context,
  comparison,
  onDismiss
}: {
  context: CoachedRetryContext
  comparison: CoachedRetryComparison
  onDismiss: () => void
}) {
  return (
    <section className={`crResultCard ${comparison.passed ? 'is-pass' : ''}`.trim()} aria-label="ผลซ้อมแก้">
      <header>
        <strong>ผลซ้อมแก้</strong>
        <span>{comparison.passed ? 'ผ่าน ✓ เหลือไม่เกิน 2 จุด' : 'ยังไม่ผ่าน · เป้าคือเหลือไม่เกิน 2 จุด'}</span>
      </header>
      <div className="crResultNums">
        <div>
          <b>
            {comparison.beforeTotal} → {comparison.afterTotal}
          </b>
          <span>จุดผิดทั้งหมด</span>
        </div>
        <div>
          <b>
            {comparison.focusBefore} → {comparison.focusAfter}
          </b>
          <span>{shortLabel(context.focusLabel)} (เรื่องที่ซ้อม)</span>
        </div>
        <div>
          <b>
            {comparison.notRepeated} จาก {comparison.beforeTotal}
          </b>
          <span>จุดเดิมที่ไม่พูดผิดซ้ำ</span>
        </div>
        <div>
          <b>{comparison.newMistakes}</b>
          <span>จุดผิดใหม่ในรอบนี้</span>
        </div>
      </div>
      <p className="crResultNote">
        พูดแบบที่ถูกแล้ว {comparison.saidRight} จุด · จุดที่ยังเหลือแสดงครบในรายงานด้านล่าง
      </p>
      <button type="button" className="crLink" onClick={onDismiss}>
        ซ่อนกล่องนี้
      </button>
    </section>
  )
}
