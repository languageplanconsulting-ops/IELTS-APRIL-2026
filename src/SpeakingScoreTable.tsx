import type { ScoreTable, ScoreTableSentence } from './speakingScoreTableData'
import './SpeakingScoreTable.css'

// "ทำไมได้ band นี้" as one table (new Speaking journey). Data: buildScoreTable() in
// speakingScoreTableData.ts. On a phone each skill becomes its own card, in the same order.

const formatBand = (band: number) => band.toFixed(1)

function SentenceTags({ skills }: { skills: ScoreTableSentence['skills'] }) {
  return (
    <span className="stbTags">
      {skills.map((skill) => (
        <span key={skill} className={skills.length >= 3 ? 'is-all' : ''}>
          {skill}
        </span>
      ))}
    </span>
  )
}

export function SpeakingScoreTable({
  table,
  targetText,
  targetReached,
  onSaveSentence
}: {
  table: ScoreTable
  targetText: string
  targetReached: boolean
  onSaveSentence?: (sentence: ScoreTableSentence) => void
}) {
  const { overallBand, equation, nextBand, rows, sentences, multiFix, words, questions } = table
  const nextHead = `ขั้นต่อไป (Band ${formatBand(nextBand)}) ต้อง`
  return (
    <section className="stb" aria-label="ทำไมได้ band นี้">
      <div className="stbLabel">
        <span>ทำไมได้ BAND นี้</span>
        {words ? (
          <em>
            {questions} ข้อ · {words} คำ
          </em>
        ) : null}
      </div>

      <div className="stbTop">
        <div className="stbBand">
          <small>Band รวม</small>
          <b>{formatBand(overallBand)}</b>
        </div>
        <p className="stbEq">{equation ? `วิธีคิด: ${equation}` : ''}</p>
        <p className={`stbTarget ${targetReached ? 'is-met' : ''}`.trim()}>{targetReached ? `${targetText} ✓` : targetText}</p>
      </div>

      {multiFix ? (
        <div className="stbStar">
          <p className="stbStarHead">
            ⭐ แก้ประโยคเดียว ได้ {multiFix.skills.length} ด้าน <SentenceTags skills={multiFix.skills} />
          </p>
          <p className="stbLine">
            <small>นักเรียนพูดว่า</small>
            <s>{multiFix.said}</s>
          </p>
          <p className="stbLine">
            <small>พูดใหม่</small>
            <b>{multiFix.say}</b>
          </p>
        </div>
      ) : null}

      <div className="stbGrid">
        <div className="stbRow is-head" aria-hidden="true">
          <div>ด้าน</div>
          <div>ทำได้แล้ว</div>
          <div>ดึงคะแนนลง</div>
          <div>{nextHead}</div>
        </div>
        {rows.map((row) => (
          <div key={row.key} className={`stbRow ${row.focus ? 'is-focus' : ''}`.trim()}>
            <div className="stbSkill">
              {row.label}
              {row.focus ? <span className="stbFocusTag">โฟกัสก่อน</span> : null}
              <span className="stbSkillBand">
                {formatBand(row.band)} <small>→ {formatBand(row.nextBand)}</small>
              </span>
              <span className="stbBar" aria-hidden="true">
                <i style={{ width: `${(Math.min(row.band, 9) / 9) * 100}%` }} />
                <u style={{ left: `${(Math.min(row.nextBand, 9) / 9) * 100}%` }} />
              </span>
            </div>
            <div className="stbOk" data-h="ทำได้แล้ว">
              {row.done.length ? (
                <ul>
                  {row.done.map((item) => (
                    <li key={item.text}>
                      {item.text} {item.quote ? <span className="stbQ">“{item.quote}”</span> : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="stbNone">ยังไม่มีข้อที่ผ่านเกณฑ์ในด้านนี้</p>
              )}
            </div>
            <div className="stbNo" data-h="ดึงคะแนนลง">
              <ul>
                {row.down.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              {row.down.chips.length ? (
                <p className="stbChips">
                  {row.down.chips.map((chip) => (
                    <span key={chip.label} className="stbChip">
                      {chip.label} <b>{chip.count}</b>
                    </span>
                  ))}
                </p>
              ) : null}
              {row.down.example ? (
                <p className="stbEx">
                  เช่น <s>{row.down.example.said}</s> → <b>{row.down.example.say}</b>
                </p>
              ) : null}
              {row.down.quotes?.length ? (
                <p className="stbEx">
                  เช่น{' '}
                  {row.down.quotes.map((quote) => (
                    <span key={quote} className="stbQ">
                      “{quote}”{' '}
                    </span>
                  ))}
                </p>
              ) : null}
            </div>
            <div className="stbNext" data-h={nextHead}>
              {row.next ? (
                <>
                  <b>{row.next.title}</b>
                  {row.next.point ? <span>{row.next.point}</span> : null}
                </>
              ) : (
                <b>รักษาระดับนี้ไว้</b>
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="stbFoot">ทุกจุดที่ผิด อยู่ในรายการ “จุดที่ต้องแก้” ด้านบนครบแล้ว — ตารางนี้นับให้ดูว่าอะไรดึงคะแนนลง</p>

      {sentences.length ? (
        <div className="stbSentences">
          <h4>พูดใหม่ {sentences.length} ประโยคนี้ แล้วคะแนนจะขึ้น</h4>
          <p className="stbSub">ประโยคของนักเรียนเอง แก้ให้แล้ว · ประโยคที่แก้ได้หลายด้านอยู่บนสุด</p>
          <ol>
            {sentences.map((sentence, index) => (
              <li key={sentence.said} className={sentence.skills.length >= 2 ? 'is-multi' : ''}>
                <span className="stbNum">{index + 1}</span>
                <div>
                  <SentenceTags skills={sentence.skills} />
                  <p className="stbLine">
                    <small>นักเรียนพูดว่า</small>
                    <s>{sentence.said}</s>
                  </p>
                  <p className="stbLine">
                    <small>พูดใหม่</small>
                    <b>{sentence.say}</b>
                  </p>
                  {onSaveSentence ? (
                    <button type="button" className="ladderSaveBtn" onClick={() => onSaveSentence(sentence)}>
                      ＋ บันทึกลง Notebook
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </section>
  )
}
