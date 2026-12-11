// The target-band picker before a Speaking test: the teacher's band rules (`point`) and
// one "P'Doy's Recommendation" per skill (`example`). Every recommendation is a technique from
// P'Doy's Speaking class and quotes the class sheets word for word, and its `source` names the
// lesson and video that teach it — checked by npm run verify:speaking-class
// (CLAUDE.md → "Speaking — class techniques").

export type ExpectedScoreOption = {
  id: string
  label: string
  subtitle: string
  warning?: string
  bullets?: Array<{
    point: string
    example: string
    /** The technique (or sheet) the recommendation teaches: the screen shows where it is taught. */
    source: string
  }>
}

export const EXPECTED_SCORE_OPTIONS: ExpectedScoreOption[] = [
  {
    id: 'explore',
    label: 'แค่ต้องการทดสอบเพื่อดูคะแนน',
    subtitle: 'ขอดูคะแนนคร่าว ๆ ก่อน',
    warning: 'P’Doy’s Recommendation: ไม่ค่อยแนะนำครับ ถ้าตั้งเป้าคะแนนไว้ก่อน นักเรียนจะโฟกัสเทคนิคได้ตรงจุดกว่า และเห็นพัฒนาการชัดกว่า'
  },
  {
    id: 'band5',
    label: 'Band 5',
    subtitle: 'Modest',
    bullets: [
      {
        point: 'Grammar: simple tense ยังผิดได้ และ conjunction ยังไม่แม่น แต่ต้องไม่พูดจนคนฟังตามความหมายไม่ทัน',
        example: `P'Doy's Recommendation: ใช้ Pattern 4 ของ Part 1 ตอบให้จบประโยค เช่น "Definitely, I love traveling by boat because, usually, I would get to see the animals."`,
        source: 'p1-yes-because-example'
      },
      {
        point: 'Vocabulary: ใช้ collocation ระดับ A2-B1 ที่คุ้นเคย คำผิดได้บ่อย แต่ประโยคที่ฟังไม่รู้เรื่องไม่ควรเกิน 2-3 ประโยค',
        example: `P'Doy's Recommendation: ใช้คำศัพท์ตามหัวข้อจากชีทเรียนให้ถูกที่ เช่น "my schedule is extremely packed" หรือ "get sufficient sleep each night"`,
        source: 'day1'
      },
      {
        point: 'Fluency: พูดให้จบความคิดได้ แม้จะสะดุดและ referencing ยังไม่ครบ แต่ความหมายโดยรวมต้องยังตามได้',
        example: `P'Doy's Recommendation: คิดไม่ออก ใช้ filler words จากชีท Part 1 เช่น "definitely", "not really", "I would say" แล้วพูดต่อทันที`,
        source: 'p1-fillers'
      }
    ]
  },
  {
    id: 'band55',
    label: 'Band 5.5',
    subtitle: 'Modest+',
    bullets: [
      {
        point: 'Grammar: simple tense ผิดได้เป็นบางครั้ง conjunction ถูกบ้างผิดบ้าง และ grammar error ประมาณ 5 จุด แต่โดยรวมยังเข้าใจได้',
        example: `P'Doy's Recommendation: ใช้ Pattern 1 "I used to… However, I…." เช่น "Well, I used to like traveling by boat a lot; however, now I get sea sick very easily, so not anymore."`,
        source: 'p1-used-to-however'
      },
      {
        point: 'Vocabulary: collocation ส่วนใหญ่ยังเป็น A2-B1 มีคำผิดได้ค่อนข้างบ่อย แต่ประโยคที่ฟังไม่รู้เรื่องไม่เกิน 1-2 ประโยค',
        example: `P'Doy's Recommendation: ใช้คำศัพท์ตามหัวข้อจากชีทเรียน เช่น "a very busy and chaotic city" หรือ "green spaces"`,
        source: 'day1'
      },
      {
        point: 'Fluency: referencing มีได้บ้างแม้ผิด และความลื่นไหลสะดุดเป็นบางช่วงได้ ถ้าโดยรวมยังพอเข้าใจ',
        example: `P'Doy's Recommendation: ปิดจบคำตอบด้วย "that’s about it" หรือ "that’s all I can think of right now" แทนการเงียบ`,
        source: 'p1-closers'
      }
    ]
  },
  {
    id: 'band6',
    label: 'Band 6',
    subtitle: 'Competent',
    bullets: [
      {
        point: 'Grammar: simple tense ผิดไม่เกิน 3 ครั้ง past tense ยังพลาดได้ conjunction ยังไม่ครบ และ grammar error ได้มากกว่า 5 จุด แต่ยังพอเข้าใจ',
        example: `P'Doy's Recommendation: Grammar Self-Check: ประธานเอกพจน์ + verb s เช่น "it makes it quite convenient to travel to places" และเรื่องที่จบแล้วใช้ V.2 เช่น "I missed the bus."`,
        source: 'g-present-s'
      },
      {
        point: 'Vocabulary: collocation ส่วนใหญ่ A2-B1 มีคำที่ใช้ผิดได้บ่อย แต่คนฟังยังพอเข้าใจความหมาย',
        example: `P'Doy's Recommendation: ใช้คำในชีทที่นักเรียนใช้ถูกแน่ ๆ เช่น "crucial/ essential/ vital" และ "gain new knowledge"`,
        source: 'day1'
      },
      {
        point: 'Fluency: พูดให้ต่อเนื่องพอที่คนฟังตามได้ hesitation และ filler ได้ ถ้าไม่รบกวนความเข้าใจ referencing ยังไม่มีหรือผิดบางครั้งได้',
        example: `P'Doy's Recommendation: v.2 (v.ed) ออกเสียงดี ๆ ดัง ๆ เช่น "walked/talked/discussed"`,
        source: 'g-v2-sound'
      }
    ]
  },
  {
    id: 'band65',
    label: 'Band 6.5',
    subtitle: 'Competent+',
    bullets: [
      {
        point: 'Grammar: simple tense ถูกต้องเป็นส่วนใหญ่ พยายามใช้ subordinating conjunction อย่างน้อย 1 ครั้ง และ grammar error เหลือ 4-5 จุดที่ยังเข้าใจได้ตลอด',
        example: `P'Doy's Recommendation: ใส่ประโยคเชื่อมจากชีท Useful phrases เช่น "Although I was quite shy when I was younger, I took a lot of public speaking classes and I became more confident as I grew older."`,
        source: 'f-although'
      },
      {
        point: 'Vocabulary: มี collocation ระดับ B1+ อย่างน้อย 2-3 จุด และ lexical error ได้ไม่เกิน 1 จุด',
        example: `P'Doy's Recommendation: ใช้คำคู่จากชีทหัวข้อ เช่น "take on a more challenging role" หรือ "take care of anything that is related to marketing"`,
        source: 'fluency'
      },
      {
        point: 'Fluency: ใช้ referencing อย่างน้อย 2 ครั้ง แม้ผิดได้บางครั้ง และมี hesitation ตามธรรมชาติได้',
        example: `P'Doy's Recommendation: เติมความรู้สึกท้ายประโยคด้วย which เช่น "My home is located at the center of the city, which is great because it makes it quite convenient to travel to places."`,
        source: 'f-which'
      }
    ]
  },
  {
    id: 'band7',
    label: 'Band 7',
    subtitle: 'Good',
    bullets: [
      {
        point: 'Grammar: simple tense ต้องถูกต้อง ใช้ subordinating conjunction ได้ และยอมรับ grammar mistakes ที่ไม่รบกวนความเข้าใจได้ไม่เกิน 3 จุด',
        example: `P'Doy's Recommendation: ใช้ อดีต / ปัจจุบัน / อนาคต ในคำตอบเดียว เช่น "Generally, I take a sky train to travel to work. However, I drove myself here today because the location is not accessible by public transport." ใน Part 3 ใช้ประโยคแบบในชีท เช่น "manners should be taught before children go to school"`,
        source: 'p1-past-present-future'
      },
      {
        point: 'Vocabulary: มี collocation ระดับ B1+ ประมาณ 2-5 จุด และไม่มี lexical error',
        example: `P'Doy's Recommendation: ทบทวนคำศัพท์ตามหัวข้อ (Review vocabulary on each topic) เช่น "stay hungry for knowledge" หรือ "make the subject more relevant to students"`,
        source: 'education'
      },
      {
        point: 'Fluency: ใช้ referencing ถูกต้องอย่างน้อย 2 ครั้ง และมี pause/filler ตามธรรมชาติได้',
        example: `P'Doy's Recommendation: Part 3 ขยายคำตอบด้วยเหตุผลและตัวอย่าง: "The reason why I said this is because" แล้วต่อด้วย "For example,"`,
        source: 'p3-reason'
      }
    ]
  },
  {
    id: 'band75',
    label: 'Band 7.5',
    subtitle: 'Good+',
    bullets: [
      {
        point: 'Grammar: simple tense ถูกต้องครบ เริ่มใช้ perfect หรือ past tense ถูกอย่างน้อย 1 ครั้ง subordinating conjunction ต้องถูก และ grammar mistakes ที่ไม่รบกวนความเข้าใจไม่เกิน 2 จุด',
        example: `P'Doy's Recommendation: ใช้ have/has + V.3 (ทำแล้วในอดีต ตอนนี้ก็ทำอยู่) เช่น "I have studied at university for 4 years." หรือ "I have been working as a lawyer for 10 years now."`,
        source: 't-present-perfect'
      },
      {
        point: 'Vocabulary: มี collocation ระดับ B1+ ประมาณ 5-6 จุด มี C1-C2 อย่างน้อย 1 จุด และไม่มี lexical error',
        example: `P'Doy's Recommendation: ใช้คำศัพท์จากชีท Part 3 ให้เข้าเรื่อง เช่น "positive encouragement" หรือ "take pride in"`,
        source: 'pride'
      },
      {
        point: 'Fluency: referencing ถูกต้องอย่างน้อย 3 ครั้ง พูดได้ลื่นต่อเนื่อง และ self-correction เล็กน้อยได้ถ้าทำให้ความหมายชัดขึ้น',
        example: `P'Doy's Recommendation: เรียงความคิดด้วย "The first thing that comes to my mind is that" … "Secondly" … "But most importantly"`,
        source: 'o-organize'
      }
    ]
  },
  {
    id: 'band8',
    label: 'Band 8',
    subtitle: 'Very Good',
    bullets: [
      {
        point: 'Grammar: ใช้ perfect tense, past tense และ subordinating conjunction ได้โดยไม่มีข้อผิดพลาด',
        example: `P'Doy's Recommendation: เล่าเหตุการณ์ด้วย past simple + past continuous + past perfect เช่น "I had worked for the company for 3 years when this happened."`,
        source: 'p2-event-tenses'
      },
      {
        point: 'Vocabulary: มี collocation ระดับ B1+ มากกว่า 4-5 จุด มี C1-C2 อย่างน้อย 1 จุด และไม่มี lexical error',
        example: `P'Doy's Recommendation: ใช้คำศัพท์จากชีทหัวข้อหลายคำในคำตอบเดียว เช่น "natural resources", "irreversible" และ "plastic waste"`,
        source: 'environment'
      },
      {
        point: 'Fluency: referencing ถูกต้องมากกว่า 3 ครั้ง พูดได้ต่อเนื่อง และ self-correction ได้ถ้าทำให้ความหมายชัดขึ้น',
        example: `P'Doy's Recommendation: พูดสองมุมมองด้วย "on the one hand" … "On the other hand" แล้วตามด้วยเหตุผลและตัวอย่าง`,
        source: 'p3-two-views'
      }
    ]
  },
  {
    id: 'band85',
    label: 'Band 8.5',
    subtitle: 'Expert-',
    bullets: [
      {
        point: 'Grammar: ใกล้ Band 9 — ควบคุม conditionals, perfect tense และ past tense ได้แทบไม่มีผิด',
        example: `P'Doy's Recommendation: ใช้ if-clause จากชีท (If / Assuming that / Unless) เช่น "Unless I pass my IELTS this time, I won't be able to pursue my master's in the UK."`,
        source: 'f-if-clause'
      },
      {
        point: 'Vocabulary: collocation ต้องหนาขึ้น มี C1-C2 หลายจุด และไม่มี lexical error',
        example: `P'Doy's Recommendation: กระจายคำศัพท์จากชีทหัวข้อทั้งคำตอบ เช่น "media literacy", "theoretical knowledge" และ "focus too much on grammar rules and memorization"`,
        source: 'education'
      },
      {
        point: 'Fluency: referencing เกือบครบและถูกต้อง ลื่นไหลต่อเนื่อง hesitation ได้เฉพาะแบบธรรมชาติเล็กน้อย',
        example: `P'Doy's Recommendation: ใช้ "Even though ____, ______." ยอมรับอีกฝั่งก่อน แล้วบอกความเห็น เช่น "even though a lot of people think the TV is detrimental for children’s development, I would say that it’s actually beneficial for children."`,
        source: 'o-even-though'
      }
    ]
  }
]
