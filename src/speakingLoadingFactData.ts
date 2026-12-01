// "รู้ไหม?" lines mixed into the Speaking loading messages (App.tsx → ANALYSIS_LOADING_MESSAGES).
//
// The order and content follow the 1 Dec 2026 count of the saved Speaking reports (101 tests:
// which mistake types are most common, and what Band 7+ answers do that lower ones don't).
// The teacher's wording: "นักเรียน English Plan กว่า 400 คน ตั้งแต่ปี 2020". No percentages are
// shown on purpose: the exact numbers come from the smaller saved-report sample, not from all
// 400 students.

const SOURCE = 'จากน้อง ๆ English Plan กว่า 400 คน ตั้งแต่ปี 2020'

// Written the way พี่ดอย talks to a student: everyday Thai, no grammar jargon.
export const SPEAKING_LOADING_FACTS: Array<{ th: string; en: string }> = [
  {
    th: `รู้ไหม? ${SOURCE} จุดที่พลาดกันเยอะที่สุดคือลืมคำว่า a กับ the`,
    en: 'พูดถึงของ 1 ชิ้น อย่าลืม a นะ เช่น I have a dog.'
  },
  {
    th: `รู้ไหม? ${SOURCE} คนที่ได้ Band 7 แทบทุกคนชอบยกตัวอย่าง`,
    en: 'ตอบเสร็จแล้ว ลองต่อด้วย For example, … ดูนะ'
  },
  {
    th: `รู้ไหม? ${SOURCE} เกินครึ่งลืมเติม s เวลาพูดถึงของหลายชิ้น`,
    en: 'ของมีหลายชิ้น เติม s ด้วยนะ เช่น many friends'
  },
  {
    th: `รู้ไหม? ${SOURCE} คนที่ได้ Band 7 ชอบใช้คำว่า which เล่าต่อ`,
    en: 'เช่น I live in Bangkok, which is a very busy city.'
  },
  {
    th: `รู้ไหม? ${SOURCE} เกินครึ่งสับสน in / on / at / to`,
    en: 'จำเป็นคู่ไปเลย เช่น on the internet, go to school'
  },
  {
    th: `รู้ไหม? ${SOURCE} คนที่ได้ Band 7 ตอบยาวกว่าคนอื่นราว 1.5 เท่า`,
    en: 'ตอบให้ยาวขึ้นอีกนิด: บอกเหตุผล แล้วยกตัวอย่าง'
  },
  {
    th: `รู้ไหม? ${SOURCE} เกือบครึ่งเล่าเรื่องเมื่อวาน แต่ลืมเปลี่ยนเป็นอดีต`,
    en: 'เรื่องที่ผ่านไปแล้ว ใช้ I went นะ ไม่ใช่ I go'
  },
  {
    th: `รู้ไหม? ${SOURCE} คนที่ได้ Band 7 พูดผิดน้อยกว่าคนอื่นเกินครึ่ง`,
    en: 'แก้จุดที่ผิดซ้ำ ๆ ก่อน คะแนนจะขึ้นไวที่สุด'
  },
  {
    th: `รู้ไหม? ${SOURCE} เกือบครึ่งลืมเติม s หลัง he / she / it`,
    en: 'เช่น She likes coffee. ไม่ใช่ She like'
  },
  {
    th: `รู้ไหม? ${SOURCE} คนที่ได้ Band 7 ชอบใช้ In addition เพิ่มเหตุผลข้อที่สอง`,
    en: 'มีเหตุผลอีกข้อ ขึ้นต้นด้วย In addition, … ได้เลย'
  }
]

/** How many 1.5 s ticks a fact stays on screen (status lines stay for one). */
export const LOADING_FACT_TICKS = 4
/** One fact after every this many status lines. */
export const LOADING_STATUS_LINES_PER_FACT = 2

/** Status lines with a fact after every two; a fact fills several ticks so it can be read. */
export const mixLoadingMessages = (statusLines: ReadonlyArray<{ th: string; en: string }>) => {
  const mixed: Array<{ th: string; en: string }> = []
  let factIndex = 0
  statusLines.forEach((line, index) => {
    mixed.push(line)
    if ((index + 1) % LOADING_STATUS_LINES_PER_FACT === 0) {
      const fact = SPEAKING_LOADING_FACTS[factIndex % SPEAKING_LOADING_FACTS.length]
      factIndex += 1
      for (let tick = 0; tick < LOADING_FACT_TICKS; tick += 1) mixed.push(fact)
    }
  })
  return mixed
}
