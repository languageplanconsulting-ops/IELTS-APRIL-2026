// "รู้ไหม?" lines mixed into the Speaking loading messages (App.tsx).
//
// 50 short facts in everyday Thai, the way พี่ดอย talks to a student — no grammar jargon:
// - 10 "data" facts: the most common mistakes and what Band 7 answers do, ordered by the
//   1 Dec 2026 count of the saved Speaking reports. The teacher's wording for the source is
//   "นักเรียน English Plan กว่า 400 คน ตั้งแต่ปี 2020". No exact percentages on purpose: the exact
//   numbers come from the smaller saved-report sample.
// - 40 rubric facts, 10 for each of the 4 things IELTS Speaking is marked on (public band
//   descriptors): fluency, vocabulary, grammar, pronunciation.
//
// Each loading screen gets the next few facts from a shuffled queue kept on the device, so a
// student sees all 50 before any one comes back.

export type LoadingFactArea = 'data' | 'fluency' | 'vocabulary' | 'grammar' | 'pronunciation'
export type LoadingFact = { area: LoadingFactArea; th: string; en: string }

const SOURCE = 'จากนักเรียน English Plan กว่า 400 คน ตั้งแต่ปี 2020'
const fact = (area: LoadingFactArea, th: string, en: string): LoadingFact => ({ area, th: `รู้ไหม? ${th}`, en })

export const SPEAKING_LOADING_FACTS: LoadingFact[] = [
  // ── from English Plan students ──
  fact('data', `${SOURCE} จุดที่พลาดกันเยอะที่สุดคือลืมคำว่า a กับ the`, 'พูดถึงของ 1 ชิ้น อย่าลืม a นะ เช่น I have a dog.'),
  fact('data', `${SOURCE} คนที่ได้ Band 7 แทบทุกคนชอบยกตัวอย่าง`, 'ตอบเสร็จแล้ว ลองต่อด้วย For example, … ดูนะ'),
  fact('data', `${SOURCE} เกินครึ่งลืมเติม s เวลาพูดถึงของหลายชิ้น`, 'ของมีหลายชิ้น เติม s ด้วยนะ เช่น many friends'),
  fact('data', `${SOURCE} คนที่ได้ Band 7 ชอบใช้คำว่า which เล่าต่อ`, 'เช่น I live in Bangkok, which is a very busy city.'),
  fact('data', `${SOURCE} เกินครึ่งสับสน in / on / at / to`, 'จำเป็นคู่ไปเลย เช่น on the internet, go to school'),
  fact('data', `${SOURCE} คนที่ได้ Band 7 ตอบยาวกว่าคนอื่นราว 1.5 เท่า`, 'ตอบให้ยาวขึ้นอีกนิด: บอกเหตุผล แล้วยกตัวอย่าง'),
  fact('data', `${SOURCE} เกือบครึ่งเล่าเรื่องเมื่อวาน แต่ลืมเปลี่ยนเป็นอดีต`, 'เรื่องที่ผ่านไปแล้ว ใช้ I went นะ ไม่ใช่ I go'),
  fact('data', `${SOURCE} คนที่ได้ Band 7 พูดผิดน้อยกว่าคนอื่นเกินครึ่ง`, 'แก้จุดที่ผิดซ้ำ ๆ ก่อน คะแนนจะขึ้นไวที่สุด'),
  fact('data', `${SOURCE} เกือบครึ่งลืมเติม s หลัง he / she / it`, 'เช่น She likes coffee. ไม่ใช่ She like'),
  fact('data', `${SOURCE} คนที่ได้ Band 7 ชอบใช้ In addition เพิ่มเหตุผลข้อที่สอง`, 'มีเหตุผลอีกข้อ ขึ้นต้นด้วย In addition, … ได้เลย'),

  // ── fluency: พูดลื่นและต่อเนื่อง ──
  fact('fluency', 'IELTS Speaking ให้คะแนน 4 เรื่องเท่า ๆ กัน: พูดลื่น คำศัพท์ ไวยากรณ์ และการออกเสียง', 'เก่งเรื่องเดียวไม่พอ ต้องดูให้ครบทั้ง 4 เรื่องนะ'),
  fact('fluency', 'หยุดคิดนิดหน่อยไม่โดนหักคะแนน แต่หยุดบ่อยเพราะนึกคำไม่ออกจะโดน', 'ขอเวลาคิดด้วย Well, … หรือ Let me think. ได้เลย'),
  fact('fluency', 'พูดเร็วไม่ได้แปลว่าได้คะแนนดี', 'พูดช้าลงนิด แต่พูดต่อเนื่อง ดีกว่าพูดเร็วแล้วสะดุด'),
  fact('fluency', 'Band 7 คือคนที่พูดยาว ๆ ได้โดยดูไม่ฝืน', 'ฝึกเล่าเรื่องเดิมซ้ำหลายรอบ จะลื่นขึ้นเอง'),
  fact('fluency', 'ตอบ Part 1 แค่ประโยคเดียว เสียโอกาสโชว์ภาษานะ', 'ตอบ 2–3 ประโยค: คำตอบ + เหตุผล + ตัวอย่าง'),
  fact('fluency', 'คำเล็ก ๆ อย่าง because, so, but ช่วยให้คะแนนพูดลื่นดีขึ้น', 'เชื่อมประโยคเข้าหากัน อย่าพูดเป็นท่อน ๆ'),
  fact('fluency', 'พูดคำเดิมซ้ำ ๆ หรือแก้คำตัวเองบ่อย ทำให้คะแนนพูดลื่นลดลง', 'คิดให้จบก่อนครึ่งวินาที แล้วค่อยพูด'),
  fact('fluency', 'ตอบไม่ตรงคำถาม ถึงพูดเก่งแค่ไหนคะแนนก็ไม่ขึ้น', 'ฟังคำถามให้จบ แล้วตอบตรง ๆ ก่อนในประโยคแรก'),
  fact('fluency', 'Part 2 ควรพูดให้เต็ม 2 นาที ไม่ต้องกลัวพูดเกิน', 'ผู้สอบจะบอกให้หยุดเอง พูดต่อไปเรื่อย ๆ ได้เลย'),
  fact('fluency', 'ท่องคำตอบมาเป๊ะ ๆ ผู้สอบดูออก และไม่ได้คะแนนเพิ่ม', 'จำไอเดียกับคำศัพท์ แล้วพูดเป็นคำของตัวเอง'),

  // ── vocabulary: คำศัพท์ ──
  fact('vocabulary', 'ไม่ต้องใช้คำยากก็ได้คะแนนคำศัพท์ดีได้', 'ใช้คำให้ถูกความหมาย สำคัญกว่าใช้คำหรู'),
  fact('vocabulary', 'นึกคำไม่ออก แล้วอธิบายอ้อม ๆ แทนได้ ถือว่าเก่งนะ', 'เช่น ลืมคำว่า fridge พูดว่า the thing that keeps food cold'),
  fact('vocabulary', 'Band 7 ต้องมีคำที่ไม่ใช่คำพื้น ๆ บ้าง', 'ลองเปลี่ยน very tired เป็น exhausted'),
  fact('vocabulary', 'คำบางคำชอบมาคู่กัน ใช้ถูกคู่แล้วฟังเป็นธรรมชาติมาก', 'เช่น make a decision, take a photo, do homework'),
  fact('vocabulary', 'ใช้สำนวนผิด แย่กว่าไม่ใช้เลย', 'ใช้เฉพาะสำนวนที่มั่นใจว่าใช้ถูก'),
  fact('vocabulary', 'พูดซ้ำคำเดียวกับในคำถาม ไม่ช่วยเรื่องคะแนนคำศัพท์', 'ถามว่า Do you like …? ลองตอบ I’m really into …'),
  fact('vocabulary', 'คำว่า good กับ bad ใช้บ่อยไปจะดูคำศัพท์น้อย', 'ลอง amazing, convenient, terrible, annoying'),
  fact('vocabulary', 'คำอย่าง hang out, give up, look after ทำให้ฟังเป็นธรรมชาติขึ้น', 'เก็บคำแบบนี้ไว้ใช้สัก 2–3 คำต่อคำตอบ'),
  fact('vocabulary', 'รู้คำศัพท์ของแต่ละหัวข้อ ช่วยให้ตอบได้ทุกเรื่อง', 'เก็บคำ 5 คำต่อหัวข้อ เช่น งาน อาหาร ท่องเที่ยว'),
  fact('vocabulary', 'ใช้ very ทุกประโยค ฟังแล้วเหมือนคำศัพท์น้อย', 'ลอง really, extremely หรือ quite สลับกัน'),

  // ── grammar: ไวยากรณ์ ──
  fact('grammar', 'คะแนนไวยากรณ์ดู 2 อย่าง: ใช้ประโยคหลายแบบ และพูดผิดน้อย', 'ต้องมีทั้งสองอย่าง ถึงจะได้ Band สูง'),
  fact('grammar', 'พูดผิดนิดหน่อยก็ยังได้ Band 7 ได้', 'ไม่ต้องเพอร์เฟกต์ ขอแค่ประโยคส่วนใหญ่ถูก'),
  fact('grammar', 'ใช้แต่ประโยคสั้น ๆ ง่าย ๆ ถึงไม่ผิดเลย คะแนนก็ขึ้นยาก', 'ลองต่อประโยคด้วย because, when หรือ if'),
  fact('grammar', 'ประโยคที่มี if ช่วยโชว์ไวยากรณ์ได้ดีมาก', 'เช่น If I had more time, I would travel more.'),
  fact('grammar', 'used to ใช้เล่าเรื่องที่เคยทำตอนเด็กได้สวยมาก', 'เช่น I used to play football every day.'),
  fact('grammar', 'การเปรียบเทียบเป็นประโยคที่ผู้สอบชอบฟัง', 'เช่น Bangkok is much busier than my hometown.'),
  fact('grammar', 'พูดผิดแล้วแก้เองทันที ไม่เสียคะแนน', 'เช่น He go… he goes to work by bus.'),
  fact('grammar', 'เล่าเรื่องอนาคตได้หลายแบบ ไม่ต้องใช้ will อย่างเดียว', 'ลอง I’m going to … หรือ I’m planning to …'),
  fact('grammar', 'I have been … ใช้เล่าสิ่งที่ทำมาตั้งแต่อดีตจนถึงตอนนี้', 'เช่น I have lived here for five years.'),
  fact('grammar', 'ทุกประโยคภาษาอังกฤษต้องมีคนทำ (I, it, they) เสมอ', 'พูดว่า It is fun. ไม่ใช่ Is fun.'),

  // ── pronunciation: การออกเสียง ──
  fact('pronunciation', 'สำเนียงไทยไม่โดนหักคะแนน ขอแค่ฟังแล้วเข้าใจ', 'ไม่ต้องเลียนสำเนียงฝรั่ง พูดให้ชัดก็พอ'),
  fact('pronunciation', 'คนไทยชอบลืมเสียงท้ายคำ อย่าง s, t, d, k', 'ออกเสียงให้ครบ เช่น like, want, friends'),
  fact('pronunciation', 'พูดเสียงเรียบเท่ากันทั้งประโยค คะแนนออกเสียงจะไม่ขึ้น', 'เน้นเสียงคำสำคัญ เช่น I REALLY love it.'),
  fact('pronunciation', 'เสียง th ไม่ใช่เสียง t หรือ s', 'think ต้องแลบลิ้นนิดหนึ่ง ไม่ใช่ tink'),
  fact('pronunciation', 'เสียง r กับ l ถ้าสลับกัน ความหมายเปลี่ยนเลย', 'rice คือข้าว แต่ lice คือเหา'),
  fact('pronunciation', 'เสียง v ไม่ใช่เสียง w', 'very ต้องเอาฟันบนแตะริมฝีปากล่าง ไม่ใช่ wery'),
  fact('pronunciation', 'คำยาว ๆ ต้องเน้นให้ถูกพยางค์', 'เช่น PHOtograph แต่ phoTOgraphy'),
  fact('pronunciation', 'คำที่ลงท้ายด้วย -ed อ่านได้ 3 แบบ', 'watched ลงท้ายเสียง t · played เสียง d · wanted เสียง id'),
  fact('pronunciation', 'พูดเป็นกลุ่มคำ แล้วหยุดสั้น ๆ ฟังง่ายกว่าพูดรวดเดียว', 'เช่น In my free time, / I usually go / to the gym.'),
  fact('pronunciation', 'เสียงขึ้นลงช่วยให้ฟังแล้วน่าสนใจ', 'ลองขึ้นเสียงตอนตื่นเต้น ลงเสียงตอนจบประโยค')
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
  facts: ReadonlyArray<{ th: string; en: string }> = SPEAKING_LOADING_FACTS
) => {
  const mixed: Array<{ th: string; en: string }> = []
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
