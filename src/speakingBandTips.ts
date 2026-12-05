// P'Doy's band tips for the new Speaking journey (admins only until released).
//
// The same rules as EXPECTED_SCORE_OPTIONS in App.tsx (the teacher's band criteria), said the way
// พี่ดอย talks to a student: short Thai bullet points, then real example sentences at B1–B2 level
// that a student can copy. No grammar-book wording. Checked by scripts/validate-speaking-journey-v2.ts.

export type BandTipExample = { en: string; note?: string }
export type BandTipGroup = {
  skill: 'Grammar' | 'Vocabulary' | 'Fluency'
  title: string
  points: string[]
  examples: BandTipExample[]
}

export const SPEAKING_BAND_TIPS: Record<string, BandTipGroup[]> = {
  band5: [
    {
      skill: 'Grammar',
      title: 'พูดประโยคสั้น ๆ ให้จบ',
      points: ['ประโยคสั้นที่ถูก ดีกว่าประโยคยาวที่ผิดจนฟังไม่รู้เรื่อง', 'บอกเหตุผลด้วย because สัก 1 ครั้งก็พอ'],
      examples: [{ en: 'I go to the gym on Saturdays because it helps me relax.' }, { en: 'I live with my family in a small house.' }]
    },
    {
      skill: 'Vocabulary',
      title: 'ใช้คำง่ายให้ถูกที่',
      points: ['ใช้คำที่นักเรียนรู้จักดี เช่น free time, go to work, my hometown', 'พลาดบ้างได้ แต่คนฟังต้องยังเข้าใจ'],
      examples: [{ en: 'In my free time, I usually watch movies at home.' }]
    },
    {
      skill: 'Fluency',
      title: 'อย่าเงียบนาน',
      points: ['คิดไม่ออก ให้เริ่มด้วย Well, … หรือ To be honest, … แล้วพูดต่อเลย', 'ตอบให้จบความคิด อย่าหยุดกลางประโยค'],
      examples: [{ en: "To be honest, I don't cook very often. I usually buy food near my office." }]
    }
  ],
  band55: [
    {
      skill: 'Grammar',
      title: 'เชื่อมเหตุผลให้ได้',
      points: ['บอกเหตุผลด้วย because หรือ so อย่างน้อย 1 ครั้ง', 'tense พลาดได้บ้าง (ราว 5 จุด) แต่ต้องยังฟังเข้าใจ'],
      examples: [{ en: 'I like living in the city because everything is close to my home.' }, { en: 'It was raining, so I stayed at home.' }]
    },
    {
      skill: 'Vocabulary',
      title: 'คำที่มาคู่กัน ใช้ให้ถูกคู่',
      points: ['เช่น take a photo, do homework, in my free time', 'ยังไม่ต้องรีบใช้คำยาก'],
      examples: [{ en: 'I often take photos of my food when I eat out.' }]
    },
    {
      skill: 'Fluency',
      title: 'พูดถึงสิ่งเดิม ใช้ it / this / that',
      points: ['ไม่ต้องพูดชื่อของซ้ำ ใช้ it / this / that ชี้กลับ', 'สะดุดบ้างได้ ถ้ายังฟังรู้เรื่อง'],
      examples: [{ en: 'I tried yoga last year. It was harder than I expected.' }]
    }
  ],
  band6: [
    {
      skill: 'Grammar',
      title: 'present + s และอดีตให้แม่น',
      points: [
        'he / she / it ทำเป็นประจำ ต้องเติม s เช่น He works, She goes',
        'เรื่องที่จบไปแล้ว ใช้ V2 เช่น I visited, I went',
        'tense ผิดได้ไม่เกิน 3 ครั้ง จุดเล็ก ๆ อื่นพลาดได้บ้าง'
      ],
      examples: [{ en: 'My brother works in Bangkok, so he only comes home at weekends.' }, { en: 'Last summer, I visited my grandparents in Chiang Mai.' }]
    },
    {
      skill: 'Vocabulary',
      title: 'คำง่ายที่ใช้ถูก ชนะคำยากที่ใช้ผิด',
      points: ['ไม่ต้องฝืนใช้คำยาก ใช้คำที่มั่นใจให้เข้าประโยค', 'พลาดบ้างได้ ถ้าคนฟังยังเดาความหมายออก'],
      examples: [{ en: 'Getting enough sleep is really important before an exam.' }]
    },
    {
      skill: 'Fluency',
      title: 'พูดต่อเนื่อง ออกเสียงท้ายคำให้ชัด',
      points: ['หยุดคิดหรือพูด um ได้ ถ้าไม่บ่อยเกินไป', 'ออกเสียงท้ายคำให้ชัด: students, works, wanted'],
      examples: [{ en: 'Well, I wanted to study abroad, but it was too expensive for my family.' }]
    }
  ],
  band65: [
    {
      skill: 'Grammar',
      title: 'ใส่ประโยคเชื่อมให้เป็นนิสัย',
      points: [
        'tense ต้องถูกเกือบทั้งหมด',
        'ขึ้นต้นประโยคด้วย when / although / because อย่างน้อย 1 ครั้ง',
        'พลาดเล็ก ๆ ได้ 4–5 จุด ถ้าคนฟังยังเข้าใจ'
      ],
      examples: [{ en: 'Although I was tired after work, I still went for a run.' }, { en: 'When I have a day off, I like to visit the night market.' }]
    },
    {
      skill: 'Vocabulary',
      title: 'คำคู่ระดับ B1 ขึ้นไป 2–3 คำ',
      points: ['เปลี่ยนคำธรรมดาเป็นคำที่คนพูดจริง: free time → spare time, very tired → worn out', 'ใช้คำผิดความหมายได้ไม่เกิน 1 คำ'],
      examples: [{ en: 'I spend most of my spare time reading novels.' }, { en: "By Friday evening, I'm usually completely worn out." }]
    },
    {
      skill: 'Fluency',
      title: 'ชี้กลับอย่างน้อย 2 ครั้ง',
      points: ['ใช้ it / this / that ชี้กลับสิ่งที่พูดไปแล้ว อย่างน้อย 2 ครั้ง', 'หยุดคิดแบบธรรมชาติได้'],
      examples: [{ en: "I used to play the guitar a lot, but I haven't really kept it up." }]
    }
  ],
  band7: [
    {
      skill: 'Grammar',
      title: 'tense ต้องถูก และเชื่อมประโยคได้',
      points: [
        'เรื่องที่จบแล้วใช้ V2 · เรื่องที่ทำเป็นประจำใช้ present (he / she / it เติม s)',
        'เชื่อม 2 ความคิดด้วย because / when / although',
        'พลาดเล็ก ๆ ได้ไม่เกิน 3 จุด และต้องไม่ทำให้คนฟังงง',
        'Part 3: มีประโยค passive ที่ถูก 1 ประโยค'
      ],
      examples: [
        { en: 'When I was a child, I went to art class every Friday.' },
        { en: "Although I'm not very creative, I still enjoy drawing." },
        { en: 'A lot of information is shared online nowadays.', note: 'Part 3 · passive' }
      ]
    },
    {
      skill: 'Vocabulary',
      title: 'คำคู่ที่คนพูดจริง 2–5 คำ และไม่ใช้คำผิด',
      points: ['ใส่คำคู่อย่าง a great way to unwind, make a big difference', 'ถ้าไม่แน่ใจคำไหน ใช้คำง่ายที่ถูกดีกว่า'],
      examples: [{ en: 'Cooking at home is a great way to unwind after a long day.' }, { en: 'A good teacher can make a big difference.' }]
    },
    {
      skill: 'Fluency',
      title: 'พูดจบเหตุผล แล้วชี้กลับ',
      points: ['ใช้ this / that / it ชี้กลับให้ถูก อย่างน้อย 2 ครั้ง', 'หยุดคิดได้ ใช้ Well, / Actually, ให้เป็นธรรมชาติ'],
      examples: [{ en: "Actually, I prefer studying in the morning. That's when I can focus best." }]
    }
  ],
  band75: [
    {
      skill: 'Grammar',
      title: 'tense ครบ และมี have + V3',
      points: [
        'simple tense ถูกทั้งหมด',
        'ใช้ have + V3 (เคย / ทำมาตั้งแต่) ให้ถูกอย่างน้อย 1 ครั้ง',
        'ประโยคเชื่อมต้องถูก พลาดเล็ก ๆ ไม่เกิน 2 จุด',
        'Part 3: มีประโยค passive อย่างน้อย 1 ประโยค'
      ],
      examples: [
        { en: "I've lived in this neighbourhood since I was ten." },
        { en: 'I have always preferred maths because I like logical subjects.' },
        { en: 'Many old shophouses have been turned into cafés.', note: 'Part 3 · passive' }
      ]
    },
    {
      skill: 'Vocabulary',
      title: 'คำคู่ 5–6 คำ + สำนวนดี ๆ 1 จุด',
      points: ['ใส่คำคู่ระดับ B1 ขึ้นไป 5–6 คำ', 'มีสำนวนระดับสูง 1 จุดที่เข้ากับเรื่องจริง', 'ไม่ใช้คำผิดเลย'],
      examples: [{ en: 'Going for a walk has become part of my daily routine.' }, { en: "To be honest, I'm not much of a cook." }]
    },
    {
      skill: 'Fluency',
      title: 'ลื่น ชี้กลับ 3 ครั้ง แก้ตัวเองได้',
      points: ['ชี้กลับด้วย it / this / that / they อย่างน้อย 3 ครั้ง', 'พูดผิดแล้วแก้ทันทีได้ ถ้าทำให้ชัดขึ้น'],
      examples: [{ en: "I was… actually, I've been interested in photography since high school." }]
    }
  ],
  band8: [
    {
      skill: 'Grammar',
      title: 'ประโยคหลายแบบ แทบไม่ผิดเลย',
      points: ['ใช้ V2, have + V3 และประโยคเชื่อมได้ถูกทั้งหมด', 'Part 3: มีประโยค passive ที่ถูก 2 ประโยค'],
      examples: [
        { en: "I've been learning Japanese since I moved to Osaka for work." },
        { en: 'It is often said that young people spend too much time online.', note: 'Part 3 · passive' },
        { en: 'More attention should be given to mental health at school.', note: 'Part 3 · passive' }
      ]
    },
    {
      skill: 'Vocabulary',
      title: 'คำคู่หลายคำ + คำระดับสูงที่เข้าเรื่อง',
      points: ['ใช้คำคู่ระดับ B1 ขึ้นไปมากกว่า 5 คำ', 'มีคำระดับสูงอย่างน้อย 1 จุด ที่เข้ากับเรื่องจริง ไม่ยัดลอย ๆ', 'ไม่ใช้คำผิดเลย'],
      examples: [{ en: 'Studying abroad was a valuable opportunity for me.' }, { en: 'Regular exercise has long-term benefits for your health.' }]
    },
    {
      skill: 'Fluency',
      title: 'พูดเป็นสายเดียว',
      points: ['ชี้กลับด้วย this / that / those มากกว่า 3 ครั้ง', 'พูดต่อเนื่อง แก้ตัวเองได้ถ้าทำให้ชัดขึ้น'],
      examples: [{ en: 'My first job was quite stressful. That kind of pressure taught me to manage my time better.' }]
    }
  ],
  band85: [
    {
      skill: 'Grammar',
      title: 'ใช้ if และ tense ยาก ๆ ได้แทบไม่ผิด',
      points: ['ใช้ประโยค if, have + V3 และ V2 ได้แทบไม่มีผิด', 'Part 3: มีประโยค passive ที่ถูก 2–3 ประโยค'],
      examples: [
        { en: 'If I had more free time, I would learn to play the piano.' },
        { en: 'If public transport were cheaper, fewer people would drive to work.', note: 'Part 3' },
        { en: 'The importance of sleep is often overlooked by students.', note: 'Part 3 · passive' }
      ]
    },
    {
      skill: 'Vocabulary',
      title: 'คำระดับสูงกระจายทั้งคำตอบ',
      points: ['ใช้คำคู่และคำระดับสูงหลายจุดตลอดคำตอบ', 'ทุกคำต้องเข้ากับเรื่อง ไม่มีคำผิด'],
      examples: [{ en: 'Online courses have opened up new opportunities for people in rural areas.' }]
    },
    {
      skill: 'Fluency',
      title: 'ลื่นเหมือนคุยกันจริง',
      points: ['ชี้กลับเกือบทุกครั้งที่พูดถึงสิ่งเดิม', 'หยุดคิดได้นิดเดียวแบบธรรมชาติ ไม่สะดุดจนเสียจังหวะ'],
      examples: [
        { en: "Some people say social media brings families closer. I'd say that's only partly true, because it can also keep them apart." }
      ]
    }
  ]
}

export const bandTipsFor = (targetId: string | null | undefined) => SPEAKING_BAND_TIPS[String(targetId || '')] || []
