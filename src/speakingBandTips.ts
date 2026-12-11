// P'Doy's band tips for the new Speaking journey (admins only until released).
//
// Each skill names ONE technique from P'Doy's Speaking class (`technique`, an id in
// server/speakingClassTechniques.mjs), says it in short Thai bullet points, and gives example
// sentences copied word for word from the class study sheets. The band rules themselves are the
// teacher's (same as EXPECTED_SCORE_OPTIONS). Checked by scripts/validate-speaking-journey-v2.ts
// and scripts/validate-speaking-class.ts.

export type BandTipExample = { en: string; note?: string }
export type BandTipGroup = {
  skill: 'Grammar' | 'Vocabulary' | 'Fluency'
  title: string
  /** The class technique this tip teaches (server/speakingClassTechniques.mjs). */
  technique: string
  points: string[]
  examples: BandTipExample[]
}

export const SPEAKING_BAND_TIPS: Record<string, BandTipGroup[]> = {
  band5: [
    {
      skill: 'Grammar',
      title: 'ตอบให้จบประโยคด้วย Pattern 4',
      technique: 'p1-yes-because-example',
      points: [
        'Yes / no (definitely, not really) แล้วตามด้วย because',
        'tense ยังผิดได้ แต่คนฟังต้องยังเข้าใจ'
      ],
      examples: [
        { en: 'Definitely, I love traveling by boat because, usually, I would get to see the animals.' }
      ]
    },
    {
      skill: 'Vocabulary',
      title: 'คำศัพท์ตามหัวข้อจากชีท',
      technique: 'p3-topic-vocab',
      points: [
        'ใช้คำในชีทหัวข้อให้ถูกที่ เช่น healthy diet, sufficient sleep',
        'คำผิดได้บ้าง แต่คนฟังต้องยังเข้าใจ'
      ],
      examples: [
        { en: 'I generally follow a healthy diet and work out at least 3 times a week.' }
      ]
    },
    {
      skill: 'Fluency',
      title: 'คิดไม่ออก ใช้ filler words',
      technique: 'p1-fillers',
      points: [
        'เริ่มด้วย Definitely, / Not really, / I would say… แล้วพูดต่อเลย',
        'ปิดจบด้วย that’s about it'
      ],
      examples: [
        { en: 'Oh, definitely, whether it be from the north of Thailand or from the southern part of Thailand, so, yeah, it really depends because Thailand is a very diverse country, I would say.' }
      ]
    }
  ],
  band55: [
    {
      skill: 'Grammar',
      title: 'Pattern 1: อดีต → However → ตอนนี้',
      technique: 'p1-used-to-however',
      points: [
        'I used to… However, I… (used to + V.infinitive)',
        'tense พลาดได้บ้าง (ราว 5 จุด) แต่ต้องยังฟังเข้าใจ'
      ],
      examples: [
        { en: 'Well, I used to like traveling by boat a lot; however, now I get sea sick very easily, so not anymore.' }
      ]
    },
    {
      skill: 'Vocabulary',
      title: 'คำศัพท์ตามหัวข้อจากชีท',
      technique: 'p3-topic-vocab',
      points: [
        'เช่น a very busy and chaotic city, green spaces',
        'คำผิดได้บ้าง ถ้าคนฟังยังเข้าใจ'
      ],
      examples: [
        { en: 'Well, I am from Bangkok, so I would say that it’s a very busy and chaotic city.' }
      ]
    },
    {
      skill: 'Fluency',
      title: 'ปิดจบคำตอบ',
      technique: 'p1-closers',
      points: [
        'ปิดด้วย that’s about it / that’s all I can think of right now',
        'สะดุดบ้างได้ ถ้ายังฟังรู้เรื่อง'
      ],
      examples: [
        { en: 'Well, I think that it used to be football in the past; however, now I think that volleyball is probably more popular because a lot more people are into volleyball and other sports, like tennis, so, yeah, I think that’s about it.' }
      ]
    }
  ],
  band6: [
    {
      skill: 'Grammar',
      title: 'Grammar Self-Check',
      technique: 'g-present-s',
      points: [
        'ประธานเอกพจน์ + verb s',
        'เรื่องที่จบแล้ว ใช้ V.2',
        'tense ผิดได้ไม่เกิน 3 ครั้ง'
      ],
      examples: [
        { en: 'I missed the bus.' },
        { en: 'My home is located at the center of the city, which is great because it makes it quite convenient to travel to places.' }
      ]
    },
    {
      skill: 'Vocabulary',
      title: 'คำในชีทที่ใช้ถูกแน่ ๆ',
      technique: 'p3-topic-vocab',
      points: [
        'เช่น crucial / essential / vital, gain new knowledge',
        'พลาดบ้างได้ ถ้าคนฟังยังเดาความหมายออก'
      ],
      examples: [
        { en: 'Yes it is absolutely crucial for children to read because they can gain new knowledge from reading.' }
      ]
    },
    {
      skill: 'Fluency',
      title: 'v.2 ออกเสียงดี ๆ ดัง ๆ',
      technique: 'g-v2-sound',
      points: [
        'v.2 (v.ed) ออกเสียงดี ๆ ดัง ๆ เช่น walked / talked / discussed',
        'หยุดคิดได้ ถ้าไม่บ่อยเกินไป'
      ],
      examples: [
        { en: 'I walked to school.' }
      ]
    }
  ],
  band65: [
    {
      skill: 'Grammar',
      title: 'ประโยคเชื่อมจากชีท Useful phrases',
      technique: 'f-although',
      points: [
        'Although / While / Whenever / Instead of + V.ing',
        'tense ต้องถูกเกือบทั้งหมด พลาดได้ 4–5 จุด'
      ],
      examples: [
        { en: 'Although I was quite shy when I was younger, I took a lot of public speaking classes and I became more confident as I grew older.' },
        { en: 'I remember being bad at math while studying in high school.' }
      ]
    },
    {
      skill: 'Vocabulary',
      title: 'คำคู่จากชีทหัวข้อ',
      technique: 'p3-topic-vocab',
      points: [
        'เช่น pursue a career in, take on a more challenging role',
        'ใช้คำผิดความหมายได้ไม่เกิน 1 คำ'
      ],
      examples: [
        { en: 'However, I used to study finance at university, so instead of pursuing a career in finance, I decided to start a career in marketing because I think that marketing is less boring, which turned out to be true.' }
      ]
    },
    {
      skill: 'Fluency',
      title: '…, which is great',
      technique: 'f-which',
      points: [
        'เติมความรู้สึกท้ายประโยคด้วย …, which is great / frustrating',
        'หยุดคิดแบบธรรมชาติได้'
      ],
      examples: [
        { en: 'My home is located at the center of the city, which is great because it makes it quite convenient to travel to places.' }
      ]
    }
  ],
  band7: [
    {
      skill: 'Grammar',
      title: 'อดีต / ปัจจุบัน / อนาคต ในคำตอบเดียว',
      technique: 'p1-past-present-future',
      points: [
        'Remember to use Past / Present / Future',
        'เชื่อม 2 ความคิดด้วย because / although / whenever',
        'พลาดเล็ก ๆ ได้ไม่เกิน 3 จุด',
        'Part 3: มีประโยค passive ที่ถูก 1 ประโยค'
      ],
      examples: [
        { en: 'Generally, I take a sky train to travel to work.' },
        { en: 'However, I drove myself here today because the location is not accessible by public transport.' },
        { en: 'Anything that’s talked about a lot in our society is considered an emerging industry.', note: 'Part 3 · passive' }
      ]
    },
    {
      skill: 'Vocabulary',
      title: 'ทบทวนคำศัพท์ตามหัวข้อ',
      technique: 'p3-topic-vocab',
      points: [
        'Review vocabulary on each topic (education, social media, …)',
        'ไม่ใช้คำผิด'
      ],
      examples: [
        { en: 'So, I think that it’s really important for people to stay hungry for knowledge.' }
      ]
    },
    {
      skill: 'Fluency',
      title: 'ขยายคำตอบ: เหตุผล + ตัวอย่าง',
      technique: 'p3-reason',
      points: [
        'The reason why I said this is because … แล้วต่อด้วย For example, …',
        'ทุกคำตอบมีเหตุผลหรือตัวอย่าง'
      ],
      examples: [
        { en: 'For example, I know that my grandmother uses Line very often to talk to her old friends who live far away from her.' }
      ]
    }
  ],
  band75: [
    {
      skill: 'Grammar',
      title: 'have / has + V.3',
      technique: 't-present-perfect',
      points: [
        'have / has + V.3 = ทำแล้วในอดีต ตอนนี้ก็ทำอยู่ (for / since)',
        'have / has + been + V.ing = ทำอยู่นานแล้ว และจะทำต่อไป',
        'พลาดเล็ก ๆ ไม่เกิน 2 จุด',
        'Part 3: มีประโยค passive อย่างน้อย 1 ประโยค'
      ],
      examples: [
        { en: 'I have studied at university for 4 years.' },
        { en: 'I have been working as a lawyer for 10 years now.' },
        { en: 'There are many risks associated with starting a company.', note: 'Part 3 · passive' }
      ]
    },
    {
      skill: 'Vocabulary',
      title: 'คำศัพท์จากชีท Part 3',
      technique: 'p3-topic-vocab',
      points: [
        'ใช้คำจากชีทหัวข้อ 5–6 คำ เช่น positive encouragement',
        'ไม่ใช้คำผิดเลย'
      ],
      examples: [
        { en: 'I think that children should be rewarded if they do something nice, because positive encouragement actually works scientifically.' }
      ]
    },
    {
      skill: 'Fluency',
      title: 'เรียงความคิดเป็นข้อ',
      technique: 'o-organize',
      points: [
        'The first thing that comes to my mind is that … / Secondly / But most importantly',
        'แต่ละข้อมีเหตุผลหรือตัวอย่าง'
      ],
      examples: [
        { en: 'Well, there are a couple of actions that I can think of.' },
        { en: 'The first thing that comes to my mind is that people can avoid using plastic bags, so when they go to the supermarket, they could just use eco-friendly bags instead.' }
      ]
    }
  ],
  band8: [
    {
      skill: 'Grammar',
      title: 'เล่าเหตุการณ์ด้วย past perfect',
      technique: 'p2-event-tenses',
      points: [
        'past simple + past continuous + past perfect (had + V.3)',
        'ใช้ V.2, have + V.3 และประโยคเชื่อมได้ถูกทั้งหมด',
        'Part 3: มีประโยค passive ที่ถูก 2 ประโยค'
      ],
      examples: [
        { en: 'I had worked for the company for 3 years when this happened.' },
        { en: 'I was drinking coffee at a park, then a guy asked me for my money.' },
        { en: 'Anything that’s talked about a lot in our society is considered an emerging industry.', note: 'Part 3 · passive' },
        { en: 'There are many risks associated with starting a company.', note: 'Part 3 · passive' }
      ]
    },
    {
      skill: 'Vocabulary',
      title: 'คำศัพท์จากชีทหลายคำในคำตอบเดียว',
      technique: 'p3-topic-vocab',
      points: [
        'เช่น natural resources, irreversible, plastic waste',
        'ทุกคำต้องเข้าเรื่อง ไม่มีคำผิด'
      ],
      examples: [
        { en: 'Another important environmental problem here in Thailand is plastic waste.' }
      ]
    },
    {
      skill: 'Fluency',
      title: 'พูดสองมุมมอง',
      technique: 'p3-two-views',
      points: [
        'on the one hand … On the other hand … แล้วตามด้วยเหตุผลและตัวอย่าง',
        'พูดต่อเนื่อง ไม่หยุดกลางความคิด'
      ],
      examples: [
        { en: 'I think this is very hard to answer because, on the one hand, movies are great because they’re visual.' }
      ]
    }
  ],
  band85: [
    {
      skill: 'Grammar',
      title: 'Basic if-clause: If / Assuming that / Unless',
      technique: 'f-if-clause',
      points: [
        'If / Assuming that / Unless + ประโยค, S + will / would + V.inf',
        'Part 3: มีประโยค passive ที่ถูก 2–3 ประโยค'
      ],
      examples: [
        { en: 'If I have the opportunity to study abroad, I would definitely take it because it would be an excellent way for me to improve my English.' },
        { en: 'Unless I pass my IELTS this time, I won’t be able to pursue my master’s in the UK.' },
        { en: 'I think that people are more impatient nowadays because they are surrounded by things that are changing really fast in the digital world.', note: 'Part 3 · passive' }
      ]
    },
    {
      skill: 'Vocabulary',
      title: 'คำศัพท์จากชีทกระจายทั้งคำตอบ',
      technique: 'p3-topic-vocab',
      points: [
        'เช่น media literacy, theoretical knowledge, critical thinking',
        'ทุกคำต้องเข้ากับเรื่อง ไม่มีคำผิด'
      ],
      examples: [
        { en: 'I believe that it is crucial for students to learn life-long skills instead of academic subjects, such as critical thinking.' }
      ]
    },
    {
      skill: 'Fluency',
      title: 'Even though …, …',
      technique: 'o-even-though',
      points: [
        'ยอมรับอีกฝั่งก่อนด้วย Even though แล้วบอกความเห็น',
        'ทุกคำตอบมีเหตุผลและตัวอย่าง'
      ],
      examples: [
        { en: 'Well, honestly I think children should watch TV because even though a lot of people think the TV is detrimental for children’s development, I would say that it’s actually beneficial for children.' }
      ]
    }
  ]
}

export const bandTipsFor = (targetId: string | null | undefined) => SPEAKING_BAND_TIPS[String(targetId || '')] || []
