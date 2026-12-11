/**
 * Server-side Speaking coaching lines (report "โฟกัสรอบถัดไป" + Part 3 answer coaching).
 *
 * Every line is a technique from P'Doy's Speaking class sheets, in her wording
 * (see server/speakingClassTechniques.mjs), and says where it is taught
 * ("📺 เรียนในบท … · วิดีโอ …"). Quoted English must be word-for-word from the sheets —
 * checked by `npm run verify:speaking-class`.
 */
import { classLessonLine } from './speakingClassTechniques.mjs'

/** Each line's source = the technique (or sheet) it teaches; the lesson line comes from it. */
export const SPEAKING_NEXT_FOCUS_SOURCE = Object.freeze({
  part1Grammar: 'g-present-s',
  part1: 'p1-used-to-however',
  part3Weak: 'p3-reason',
  part3: 'o-mixed-feelings',
  part2Weak: 'p2-four-parts',
  part2: 'p2-wh',
  withQuestions: 'p1-yes-because-example',
  general: 'p1-past-present-future'
})

export const SPEAKING_PART3_COACHING_SOURCE = Object.freeze({
  explanation: 'p3-reason',
  example: 'p3-example',
  transition: 't-however-though'
})

const SPEAKING_NEXT_FOCUS_TEXT = Object.freeze({
  part1Grammar:
    'โฟกัสรอบถัดไป: เช็ก Grammar Self-Check จากชีทก่อนพูด — ประธานเอกพจน์ + verb เติม s, เรื่องในอดีตใช้ V.2, used to + v.infinitive, คำนามนับได้ที่พูดแบบทั่วไปเติม s ไม่มี the',
  part1:
    'โฟกัสรอบถัดไป: ตอบ Part 1 ด้วย Pattern จากคลาส เช่น "I used to… However, I…." หรือ "Currently… However, in the future, I…" แล้วเล่าต่อว่า where/ when/ why',
  part3Weak:
    'โฟกัสรอบถัดไป: ทุกคำตอบ Part 3 ต้องมีเหตุผล "The reason why I said this is because" และตัวอย่าง "For example," ก่อนจบคำตอบ',
  part3:
    'โฟกัสรอบถัดไป: พูดสองมุมมองแบบในคลาส "Perhaps, on the one hand," … "On the other hand" และใช้ discourse markers จากชีท เช่น "When it comes to", "As for"',
  part2Weak:
    'โฟกัสรอบถัดไป: แบ่ง Part 2 เป็น 4 ส่วนตามคลาส — "Generally speaking," → "To start off," → "Moving on to the" → "In the near future, hopefully"',
  part2:
    'โฟกัสรอบถัดไป: ช่วง "To start off," ตอบ what? / where? / when? / why? ให้ครบ แล้วบอกเหตุผลด้วย "Firstly" "Secondly" "Most importantly"',
  withQuestions:
    'โฟกัสรอบถัดไป: ขยายแต่ละคำตอบด้วยเหตุผล "because" และตัวอย่าง "for example" ตาม Pattern จากคลาส',
  general:
    'โฟกัสรอบถัดไป: ใช้ Pattern จากชีทเรียน Speaking ทุกคำตอบ และพูดให้ครบ Past/ Present/ Future'
})

/** The report's next-focus line, ending with where it is taught. */
export const SPEAKING_NEXT_FOCUS_TH = Object.freeze(
  Object.fromEntries(
    Object.entries(SPEAKING_NEXT_FOCUS_TEXT).map(([key, text]) => [
      key,
      `${text} — ${classLessonLine(SPEAKING_NEXT_FOCUS_SOURCE[key])}`
    ])
  )
)

/** Part 3 answer coaching (the lesson line is shown on its own: speakingPart3CoachingLessons). */
export const SPEAKING_PART3_COACHING_TH = Object.freeze({
  explanation: 'เติมเหตุผลแบบในคลาส: "The reason why I said this is because" หรือ "My reasoning is that"',
  example: 'ต่อด้วยตัวอย่าง: "For example," หรือ "There are a number of cases/ situations where"',
  transition:
    'เชื่อมคำตอบด้วย discourse markers จากชีท: "However," "On the other hand" "When it comes to" หรือ "As for"'
})

/** The lesson lines for the Part 3 coaching parts a student needs, each once. */
export const speakingPart3CoachingLessons = (keys) => [
  ...new Set(
    (Array.isArray(keys) ? keys : [])
      .map((key) => classLessonLine(SPEAKING_PART3_COACHING_SOURCE[key]))
      .filter(Boolean)
  )
]

/** Detectors for the Part 3 coaching — the same class phrases the lines above teach. */
export const PART3_CLASS_EXPLANATION_PATTERN =
  /\b(because|the reason why|my reasoning is|mainly because|for one thing|according to)\b/i
export const PART3_CLASS_EXAMPLE_PATTERN = /\b(for example|for instance|imagine|a number of (cases|situations)|such as)\b/i
export const PART3_CLASS_TRANSITION_PATTERN =
  /\b(however|though|on the one hand|on the other hand|when it comes to|in terms of|as for|whether it be|while|although|whenever|instead of|rather than)\b/i
