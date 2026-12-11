// "รู้ไหม?" lines mixed into the Speaking loading messages (App.tsx).
//
// 50 short facts in everyday Thai, the way พี่ดอย talks to a student — no grammar jargon.
// Every tip (`en`) is a technique from P'Doy's Speaking class, in the class sheets' own words
// (CLAUDE.md → "Speaking — class techniques", checked by npm run verify:speaking-class), and
// shows the lesson and video that teach it (`lesson`, from the fact's `source`):
// - 10 "data" facts: the most common mistakes and what Band 7 answers do, ordered by the
//   1 Dec 2026 count of the saved Speaking reports. The teacher's wording for the source is
//   "นักเรียน English Plan กว่า 400 คน ตั้งแต่ปี 2020". No exact percentages on purpose: the exact
//   numbers come from the smaller saved-report sample.
// - 10 each for Part 1 (the 4 essential patterns), Part 2 (the 4 parts), Part 3 (expanding your
//   ideas) and grammar (Day 1 tenses + Useful phrases + Grammar Self-Check).
//
// Each loading screen gets the next few facts from a shuffled queue kept on the device, so a
// student sees all 50 before any one comes back.

import { classLessonLine } from './speakingClassRecommendations'

export type LoadingFactArea = 'data' | 'part1' | 'part2' | 'part3' | 'grammar'
/** `source` = the class technique (or sheet) the tip teaches; `lesson` = where it is taught. */
export type LoadingFact = { area: LoadingFactArea; th: string; en: string; source: string; lesson: string }

const SOURCE = 'จากนักเรียน English Plan กว่า 400 คน ตั้งแต่ปี 2020'
const fact = (area: LoadingFactArea, th: string, en: string, source: string): LoadingFact => ({
  area,
  th: `รู้ไหม? ${th}`,
  en,
  source,
  lesson: classLessonLine(source)
})

export const SPEAKING_LOADING_FACTS: LoadingFact[] = [
  // ── from English Plan students ──
  fact('data', `${SOURCE} จุดที่พลาดกันเยอะที่สุดคือลืมคำว่า a กับ the`, 'เรื่องทั่วไป นามนับไม่ได้ → ไม่มี s ไม่มี the เช่น I love drinking water', 'g-uncountable-general'),
  fact('data', `${SOURCE} คนที่ได้ Band 7 แทบทุกคนชอบยกตัวอย่าง`, 'ให้เหตุผล แล้วต่อด้วย For example, / For instance, …', 'p3-example'),
  fact('data', `${SOURCE} เกินครึ่งลืมเติม s เวลาพูดถึงของหลายชิ้น`, 'เรื่องทั่วไป นามนับได้ → เติม s ไม่มี the เช่น I love animals', 'g-countable-general'),
  fact('data', `${SOURCE} คนที่ได้ Band 7 ชอบใช้คำว่า which เล่าต่อ`, 'เช่น My home is located at the center of the city, which is great', 'f-which'),
  fact('data', `${SOURCE} เกินครึ่งสับสน in / on / at / to`, 'จำเป็นวลีจากชีท เช่น located in, related to, associated with', 'f-related-to'),
  fact('data', `${SOURCE} คนที่ได้ Band 7 ตอบยาวกว่าคนอื่นราว 1.5 เท่า`, 'ตอบเป็นข้อ: Firstly, … Secondly, … and most importantly, …', 'p1-many-things'),
  fact('data', `${SOURCE} เกือบครึ่งเล่าเรื่องเมื่อวาน แต่ลืมเปลี่ยนเป็นอดีต`, 'เรื่องที่จบแล้ว ใช้ V.2 เช่น I missed the bus.', 't-past-simple'),
  fact('data', `${SOURCE} คนที่ได้ Band 7 พูดผิดน้อยกว่าคนอื่นเกินครึ่ง`, 'Grammar Self-Check: verb s, used to, V.2, นามเติม s', 'g-present-s'),
  fact('data', `${SOURCE} เกือบครึ่งลืมเติม s หลัง he / she / it`, 'Present Simple: ประธานเอกพจน์ + verb s', 'g-present-s'),
  fact('data', `${SOURCE} คนที่ได้ Band 7 ชอบเพิ่มเหตุผลข้อที่สอง`, 'The first thing that comes to my mind is that … / Secondly, …', 'o-organize'),

  // ── Part 1: 4 essential patterns ──
  fact('part1', 'Part 1 มี 4 pattern ที่ใช้ตอบได้เกือบทุกคำถาม', 'Pattern 1: I used to… However, I….', 'p1-used-to-however'),
  fact('part1', 'คำถามเรื่องตอนนี้ ต่อไปถึงอนาคตได้เลย', 'Pattern 2: Currently… However, in the future, I…', 'p1-currently-future'),
  fact('part1', 'คำถามแบบ What do you …? ตอบเป็นข้อ ๆ ได้', 'Pattern 3: Many things actually…. Firstly, Secondly, and most importantly', 'p1-many-things'),
  fact('part1', 'คำถาม yes / no ไม่ต้องตอบแค่คำเดียว', 'Pattern 4: Yes/no (definitely, not really), because, for example…', 'p1-yes-because-example'),
  fact('part1', 'ตอบ Part 1 แค่ประโยคเดียว เสียโอกาสโชว์ภาษานะ', 'Remember to use Past/ Present/ Future ในคำตอบเดียว', 'p1-past-present-future'),
  fact('part1', 'คิดไม่ออก ไม่ต้องเงียบ', 'ขึ้นต้นด้วย filler words: definitely / not really / I would say…', 'p1-fillers'),
  fact('part1', 'จบคำตอบไม่เป็น ฟังแล้วค้าง', 'ปิดจบด้วย that’s about it / that’s all I can think of right now', 'p1-closers'),
  fact('part1', 'คำตอบที่ดีมีรายละเอียดว่าที่ไหน เมื่อไร ทำไม', 'Say - where/ when/ why? + ความเห็นของนักเรียน', 'p1-where-when-why'),
  fact('part1', 'However ช่วยแยกอดีตกับปัจจุบันได้ง่ายที่สุด', 'เช่น I would say yes. However, in the past, I used to…', 't-however-though'),
  fact('part1', 'พูดถึงอนาคต มีคำขึ้นต้นง่าย ๆ 2 คำ', 'Hopefully, … (เรื่องดี) / Unfortunately, … (เรื่องไม่ดี)', 't-hopefully-unfortunately'),

  // ── Part 2: speak for 2 minutes in 4 parts ──
  fact('part2', 'Part 2 แบ่งได้ 4 ส่วน พูด 2 นาทีไม่ยาก', 'เปิดเรื่อง → To start off → Moving on to → อนาคต / Looking back', 'p2-four-parts'),
  fact('part2', 'ส่วนแรกของ Part 2 ใช้แค่ 20–25 วินาที', 'Throughout my life, / Generally speaking, + whether it be … or …', 'p2-intro'),
  fact('part2', 'บอกให้ชัดว่าจะเล่าเรื่องไหน ผู้สอบตามได้ง่าย', 'However, I decided that I am going to talk about …', 'p2-intro'),
  fact('part2', 'ส่วนที่ 2 ของ Part 2 เล่าอดีตหรือเรื่องตัวเอง', 'To start off, / Naturally, + I used to / I had to / I was', 'p2-start-off'),
  fact('part2', 'ส่วนที่ 3 ของ Part 2 คือช่วงที่พูดได้ยาวที่สุด', 'Moving on to the reason why … Firstly, … Most importantly, …', 'p2-reasons'),
  fact('part2', 'บรรยายสิ่งของหรือสถานที่ เป็นข้อ ๆ ได้', 'Moving on to the description of … when it comes to … / in terms of …', 'p2-moving-on'),
  fact('part2', 'ส่วนสุดท้ายของ Part 2 พูดถึงอนาคต 20–25 วินาที', 'In the near future, hopefully … / I would definitely …', 'p2-future'),
  fact('part2', 'เรื่องในอดีต ปิดท้ายด้วยการมองย้อนกลับไป', 'Looking back, I am glad that … / I wish I had known better', 'p2-looking-back'),
  fact('part2', 'เล่าเหตุการณ์ ใช้อดีตได้หลายแบบ', 'Past Simple + Past Continuous + Past Perfect (had + V.3)', 'p2-event-tenses'),
  fact('part2', 'เล่าถึงคน บอกด้วยว่ารู้จักกันยังไง', 'I’ve known xxx for xx years / I remember meeting xxxx when …', 'people'),

  // ── Part 3: expanding your ideas ──
  fact('part3', 'Part 3 อยากได้คะแนน ต้องขยายคำตอบ', 'Extend your answer: giving reason + giving example', 'part3'),
  fact('part3', 'ให้เหตุผลใน Part 3 มีวลีสำเร็จรูป', 'The reason why I said this is because … / My reasoning is that …', 'p3-reason'),
  fact('part3', 'ยกตัวอย่างใน Part 3 ได้หลายแบบ', 'For example, / For instance, / Imagine, …', 'p3-example'),
  fact('part3', 'Part 3 ไม่ต้องเลือกข้างเสมอไป', 'Discuss two points of view: on the one hand … on the other hand …', 'p3-two-views'),
  fact('part3', 'ไม่รู้คำตอบจริง ก็ตอบได้', 'if I have to answer your question, I would say that …', 'o-if-i-have-to'),
  fact('part3', 'คำถามเรื่องคนในประเทศ ตอบว่าขึ้นอยู่กับ… ได้', 'It depends/ varies … แล้วบอกว่าขึ้นอยู่กับอะไร', 'o-it-depends'),
  fact('part3', 'มีหลายข้อ เรียงให้ชัด ผู้สอบฟังง่าย', 'The first thing that comes to my mind is that … But most importantly …', 'o-organize'),
  fact('part3', 'ใส่ความรู้สึกลงไป คำตอบจะน่าฟังขึ้น', 'Put your emotions forward: Honestly, … / Personally, …', 'p3-emotions'),
  fact('part3', 'รู้คำศัพท์ของแต่ละหัวข้อ ช่วยให้ตอบได้ทุกเรื่อง', 'Review vocabulary on each topic: education, social media, …', 'p3-topic-vocab'),
  fact('part3', 'ฝึก Part 3 ด้วยคำถาม 2 ข้อนี้', 'Think of the WHY? Think of examples', 'summingUp'),

  // ── grammar: Day 1 tenses, Useful phrases, Grammar Self-Check ──
  fact('grammar', 'Present Simple ใช้กับเรื่องปกติ', 'Generally speaking, I get up at 6 am every morning.', 't-present-simple'),
  fact('grammar', 'used to แปลว่า เคย', 'used to + V.infinitive เช่น I used to watch a lot of cartoons', 't-used-to'),
  fact('grammar', 'future แบบมั่นใจ พูดแล้วประโยค natural ขึ้น', 'will + be + V.ing เช่น I will be attending a university next year.', 't-future-continuous'),
  fact('grammar', 'Present Continuous ก็บอก future ได้', 'เช่น I am planning to move back to live with my parents', 't-present-cont-future'),
  fact('grammar', 'Present Perfect = ทำแล้วในอดีต ตอนนี้ก็ทำอยู่', 'for / since เช่น I have studied at university for 4 years.', 't-present-perfect'),
  fact('grammar', 'ทำอยู่นานแล้วและจะทำต่อไป ใช้ have been + V.ing', 'เช่น I have been working as a lawyer for 10 years now.', 't-present-perfect-continuous'),
  fact('grammar', 'ประโยค if ในชีทมี 3 แบบ', 'If … / Assuming that … / Unless … + will / would + V.inf', 'f-if-clause'),
  fact('grammar', 'Although ใช้เชื่อม 2 ความคิดที่ขัดกัน', 'Although I was quite shy when I was younger, I took …', 'f-although'),
  fact('grammar', 'Instead of ตามด้วย V.ing เสมอ', 'เช่น instead of paying attention to my classes', 'f-instead-of'),
  fact('grammar', 'which ใช้เติมความรู้สึกท้ายประโยค', '…, which is great / cool / frustrating / annoying', 'f-which')
]

/** How many 1.5 s ticks a fact stays on screen (status lines stay for one). */
export const LOADING_FACT_TICKS = 4
/** One fact after every this many status lines. */
export const LOADING_STATUS_LINES_PER_FACT = 2
/** Facts a student realistically reads in one loading screen; the queue moves on by this many. */
export const LOADING_FACTS_PER_SESSION = 6

const QUEUE_KEY = 'english-plan-speaking-loading-facts-v1'

const shuffled = (count: number, random: () => number) => {
  const order = Array.from({ length: count }, (_, index) => index)
  for (let index = order.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1))
    ;[order[index], order[swap]] = [order[swap], order[index]]
  }
  return order
}

type FactStore = Pick<Storage, 'getItem' | 'setItem'>

/**
 * The facts for one loading screen, in the order to show them. The device keeps a shuffled queue
 * of all facts; each call starts where the last one stopped and moves on by
 * LOADING_FACTS_PER_SESSION, so nothing repeats until every fact has been used. When the queue
 * runs out it is reshuffled.
 */
export const pickLoadingFacts = (store: FactStore | null = typeof window === 'undefined' ? null : window.localStorage, random: () => number = Math.random) => {
  const total = SPEAKING_LOADING_FACTS.length
  let order: number[] = []
  let position = 0
  try {
    const saved = JSON.parse(store?.getItem(QUEUE_KEY) || 'null')
    if (saved && Array.isArray(saved.order) && saved.order.length === total && new Set(saved.order).size === total) {
      order = saved.order.map(Number)
      position = Number(saved.position) || 0
    }
  } catch {
    // Unreadable storage: fall through to a fresh shuffle.
  }
  if (!order.length || order.some((index) => !SPEAKING_LOADING_FACTS[index]) || position + LOADING_FACTS_PER_SESSION > total) {
    order = shuffled(total, random)
    position = 0
  }
  try {
    store?.setItem(QUEUE_KEY, JSON.stringify({ order, position: position + LOADING_FACTS_PER_SESSION }))
  } catch {
    // Private mode / full storage: still random, just not remembered.
  }
  // Start at this session's slice; a very long wait simply carries on down the queue.
  return [...order.slice(position), ...order.slice(0, position)].map((index) => SPEAKING_LOADING_FACTS[index])
}

/** Status lines with a fact after every two; a fact fills several ticks so it can be read. */
export const mixLoadingMessages = (
  statusLines: ReadonlyArray<{ th: string; en: string }>,
  facts: ReadonlyArray<{ th: string; en: string; lesson?: string }> = SPEAKING_LOADING_FACTS
) => {
  const mixed: Array<{ th: string; en: string; lesson?: string }> = []
  let factIndex = 0
  statusLines.forEach((line, index) => {
    mixed.push(line)
    if ((index + 1) % LOADING_STATUS_LINES_PER_FACT === 0 && facts.length) {
      const item = facts[factIndex % facts.length]
      factIndex += 1
      for (let tick = 0; tick < LOADING_FACT_TICKS; tick += 1) mixed.push(item)
    }
  })
  return mixed
}
