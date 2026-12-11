// P'Doy's Speaking class — the ONLY techniques the app may recommend in Speaking.
//
// Source: the 29 study sheets of the Thinkific course "SPEAKING INTENSIVE FOR IELTS"
// (slug 0-day-speaking-challenge-for-ielts). The sheets are paid course material and are not
// in this repo, as PDFs or as text: they are only a reference. Each tip names the lesson and
// video where it is taught (SPEAKING_CLASS_LESSONS, from src/courseLessonSources.json), and
// scripts/fixtures/speaking-class-allowlist.json holds only the exact phrases the app quotes.
//
// Rules (CLAUDE.md "Speaking — class techniques"):
// - Every phrase and example below is copied from a sheet. `npm run verify:speaking-class`
//   fails the build if one is not on the allowlist.
// - Anything the app recommends in Speaking (phrase cards, band tips, P'Doy's
//   Recommendation lines, loading tips, next-focus lines, Part 3 coaching, AI rewrites) must
//   come from here, and shows "📺 เรียนในบท … · วิดีโอ …" (classLessonLine) — no link, no PDF.
// - Thai lines (`th`) translate the sheet's own heading; they add no new advice.
//
// Server and browser both import this file (types in speakingClassTechniques.d.mts).

export const SPEAKING_CLASS_SHEETS = {
  day1: { doc: 'c1-l0', title: 'Day 1 · Speaking about normal things like a pro' },
  day2: { doc: 'c2-l0', title: 'Day 2 · Give your opinion like a pro' },
  fluency: { doc: 'c3-l0', title: 'Useful phrases to increase your fluency' },
  part1Band7: { doc: 'c3-l1', title: 'Band 7 sample answers · Part 1' },
  part1Summary: { doc: 'c3-l2', title: 'Speaking Part 1 Summary' },
  twoMinutes: { doc: 'c4-l0', title: 'How to speak for 2 minutes' },
  movie: { doc: 'c4-l1', title: 'Part 2 · Movie' },
  shop: { doc: 'c4-l2', title: 'Part 2 · Favorite shop' },
  people: { doc: 'c5-l0', title: 'Part 2 · Focus on people' },
  places: { doc: 'c5-l3', title: 'Part 2 · Talk about places' },
  market: { doc: 'c5-l4', title: 'Part 2 · Market' },
  activity: { doc: 'c6-l0', title: 'Part 2 · Talk about activity' },
  habit: { doc: 'c6-l1', title: 'Part 2 · A habit that annoys you' },
  objects: { doc: 'c6-l2', title: 'Part 2 · Talk about objects or things' },
  product: { doc: 'c6-l3', title: 'Part 2 · Products you’re dissatisfied' },
  events: { doc: 'c7-l0', title: 'Part 2 · Talk about events' },
  trip: { doc: 'c7-l1', title: 'Part 2 · Event (trip)' },
  part3: { doc: 'c7-l2', title: 'Part 3 · Expanding your ideas' },
  ambition: { doc: 'c8-l0', title: 'Part 3 · Life / Ambition' },
  personality: { doc: 'c8-l1', title: 'Part 3 · Personalities' },
  travel: { doc: 'c8-l2', title: 'Part 3 · Places / Traveling' },
  pride: { doc: 'c8-l3', title: 'Part 3 · Pride / Jobs' },
  socialMedia: { doc: 'c9-l0', title: 'Part 3 · Social Media' },
  art: { doc: 'c9-l1', title: 'Part 3 · Art and Creativity' },
  money: { doc: 'c9-l3', title: 'Part 3 · Money / Business' },
  education: { doc: 'c9-l4', title: 'Part 3 · Education and learning' },
  environment: { doc: 'c9-l5', title: 'Part 3 · Environment' },
  summingUp: { doc: 'c10-l0', title: 'Summing it all up' }
}

/**
 * Where each sheet is taught: the course chapter and video it belongs to, copied from
 * src/courseLessonSources.json (speaking) — verify:speaking-class checks they still match.
 * Kept here, not imported, because the server and the browser both load this file.
 */
export const SPEAKING_CLASS_LESSONS = {
  'c1-l0': { chapter: "Day 1 : Talk about normal things like a pro", video: "เพิ่ม fluency ด้วย past tense" },
  'c1-l1': { chapter: "Day 1 : Talk about normal things like a pro", video: "เพิ่ม Fluency ด้วย future tense" },
  'c1-l2': { chapter: "Day 1 : Talk about normal things like a pro", video: "การใช้ discourse markers เพื่อเพิ่ม fluency" },
  'c2-l0': { chapter: "Day 2 : Give your opinion like a pro", video: "การออกความเห็น" },
  'c2-l1': { chapter: "Day 2 : Give your opinion like a pro", video: "เรียบเรียง Idea ให้มี Logic" },
  'c3-l0': { chapter: "Day 3 : Acing part 1 (focusing on fluency and grammar)", video: "Phrases and topics to improve your fluency - Talk about work" },
  'c3-l1': { chapter: "Day 3 : Acing part 1 (focusing on fluency and grammar)", video: "Part 1 Question (history/ stationary/ science class)" },
  'c3-l2': { chapter: "Day 3 : Acing part 1 (focusing on fluency and grammar)", video: "Part 1 : Summary" },
  'c4-l0': { chapter: "Day 4 : How to speak for 2 minutes", video: "เทคนิคการพูด 2 นาที" },
  'c4-l1': { chapter: "Day 4 : How to speak for 2 minutes", video: "วิธีฝึกการพูด 2 นาที" },
  'c4-l2': { chapter: "Day 4 : How to speak for 2 minutes", video: "Describing a shop" },
  'c5-l0': { chapter: "Day 5 : Speaking for 2 minutes ??? easy peasy", video: "VOCABULARY FOR PEOPLE (PART 2)" },
  'c5-l3': { chapter: "Day 5 : Speaking for 2 minutes ??? easy peasy", video: "Vocabulary for Places (Speaking Part 2)" },
  'c5-l4': { chapter: "Day 5 : Speaking for 2 minutes ??? easy peasy", video: "Practice : Talk about places (Market)" },
  'c6-l0': { chapter: "Day 6 : Talk about people", video: "TIPS for talking about activities" },
  'c6-l1': { chapter: "Day 6 : Talk about people", video: "Practice : Habit that annoys you a lot (PART 2)" },
  'c6-l2': { chapter: "Day 6 : Talk about people", video: "TIPS for speaking about objects" },
  'c6-l3': { chapter: "Day 6 : Talk about people", video: "Practice : Talk about a product you bought and were dissatisfied (part2)" },
  'c7-l0': { chapter: "Day 7 : Focus on using past tenses in speaking and introduction to part 3", video: "Template for talking about event (part 2)" },
  'c7-l1': { chapter: "Day 7 : Focus on using past tenses in speaking and introduction to part 3", video: "Practice : Describe an event you recently took" },
  'c7-l2': { chapter: "Day 7 : Focus on using past tenses in speaking and introduction to part 3", video: "Introduction to Part 3 (Focus on vocabulary) - Questions about education" },
  'c8-l0': { chapter: "Day 8 : Learn how to expand and justify your response (part 3)", video: "ambition / work" },
  'c8-l1': { chapter: "Day 8 : Learn how to expand and justify your response (part 3)", video: "personality" },
  'c8-l2': { chapter: "Day 8 : Learn how to expand and justify your response (part 3)", video: "places" },
  'c8-l3': { chapter: "Day 8 : Learn how to expand and justify your response (part 3)", video: "Pride/ Achievement" },
  'c9-l0': { chapter: "Day 9 : Acing your part 3 answers", video: "Questions about social media" },
  'c9-l1': { chapter: "Day 9 : Acing your part 3 answers", video: "Talk about creativity and art" },
  'c9-l3': { chapter: "Day 9 : Acing your part 3 answers", video: "Questions about money and business" },
  'c9-l4': { chapter: "Day 9 : Acing your part 3 answers", video: "Language and Education" },
  'c9-l5': { chapter: "Day 9 : Acing your part 3 answers", video: "Environment" },
  'c10-l0': { chapter: "Summing it all up", video: "สรุปเทคนิคการตอบทั้งหมด - Grammar" }
}

/**
 * A few techniques are taught in a later video of the same chapter than the one the sheet is
 * attached to (the video title names the section of the sheet): Day 1 "FUTURE TENSE" and
 * "#2 … DISCOURSE MARKERS", Day 2 "#3: HOW TO ORGANIZE YOUR OPINION".
 */
const TAUGHT_IN = {
  't-future-simple': 'c1-l1',
  't-future-continuous': 'c1-l1',
  't-present-cont-future': 'c1-l1',
  't-however-though': 'c1-l2',
  't-hopefully-unfortunately': 'c1-l2',
  'o-organize': 'c2-l1'
}

const t = (id, parts, sheet, phrase, th, example) => ({
  id,
  parts,
  sheet,
  doc: TAUGHT_IN[id] || SPEAKING_CLASS_SHEETS[sheet]?.doc || '',
  phrase,
  th,
  example
})
const P1 = ['part1']
const P2 = ['part2']
const P3 = ['part3']
const P13 = ['part1', 'part3']
const ALL = ['part1', 'part2', 'part3']

/**
 * The class techniques. `phrase` = the sheet's own pattern (… marks a gap, / separates
 * choices). `th` = one plain Thai line. `example` = one sentence from the sheet.
 */
export const SPEAKING_CLASS_TECHNIQUES = [
  // ── Part 1: the 4 essential patterns (Speaking Part 1 Summary) ─────────────────────
  t('p1-used-to-however', P1, 'part1Summary', 'I used to… However, I….',
    'Pattern 1: เล่าอดีตด้วย used to แล้วต่อด้วย However + ตอนนี้',
    'Well, I used to like traveling by boat a lot; however, now I get sea sick very easily, so not anymore.'),
  t('p1-currently-future', P1, 'part1Summary', 'Currently… However, in the future, I…',
    'Pattern 2: ตอนนี้ (Currently) แล้วต่อด้วย However, in the future',
    'Right now, not really, I don’t take photographs; however, in the future, I think that I will take a lot more photographs because I would like to keep more memories.'),
  t('p1-many-things', P1, 'part1Summary', 'Many things actually…. Firstly, Secondly, and most importantly',
    'Pattern 3: ตอบเป็นข้อ Firstly / Secondly / most importantly',
    'Well, we do so many things together, actually. Firstly, we like to cook together, and secondly, we like to go out together.'),
  t('p1-whether-it-be', P1, 'part1Summary', '….whether it be…',
    'Pattern 3 อีกแบบ: รวมหลายอย่างไว้ในประโยคเดียวด้วย whether it be … or …',
    'Well, I think that depends on the people, so, you know, whether it be by going to the gym or by following a healthy diet, I would say that it really depends on the people.'),
  t('p1-yes-because-example', P1, 'part1Summary', 'Yes/no (definitely, not really), because, for example…',
    'Pattern 4: ตอบ yes / no แล้วตามด้วย because และ for example',
    'Definitely, I love traveling by boat because, usually, I would get to see the animals. For example, last time I went to Australia, I only traveled by boat because I wanted to see the sea animals there.'),
  t('p1-fillers', P1, 'part1Summary', 'definitely / I don’t think so / Personally, I believe that / not really / I would say…',
    'Filler words: คำขึ้นต้นคำตอบ พูดต่อได้ทันที',
    'Oh, definitely, whether it be from the north of Thailand or from the southern part of Thailand, so, yeah, it really depends because Thailand is a very diverse country, I would say.'),
  t('p1-closers', P1, 'part1Summary', 'that’s about it / that’s all I can think of right now / I would say that’s about it',
    'ปิดจบคำตอบ',
    'so, yeah, I think that’s about it.'),
  t('p1-past-present-future', P1, 'summingUp', 'Remember to use Past/ Present/ Future',
    'คำถามสั้น (Part 1) ใช้ อดีต / ปัจจุบัน / อนาคต ในคำตอบเดียว',
    'Generally, I take a sky train to travel to work. However, I drove myself here today because the location is not accessible by public transport.'),
  t('p1-where-when-why', P1, 'summingUp', 'Say - where/ when/ why?',
    'ขยายคำตอบด้วย where / when / why + ความเห็นของนักเรียน',
    'I really love Japanese food because I think that the food is very nicely made and it is a piece of art.'),

  // ── Tenses (Day 1) ─────────────────────────────────────────────────────────────────
  t('t-past-simple', ALL, 'day1', 'PAST SIMPLE S + V.2', 'เรื่องที่จบไปแล้ว ใช้ V.2', 'I missed the bus.'),
  t('t-used-to', ALL, 'day1', 'Used to + V.infinitive', 'used to + V.infinitive = เคย',
    'I used to watch a lot of cartoons back when I was in high school.'),
  t('t-future-simple', ALL, 'day1', 'S + will + V.infinitive', 'future ทั่ว ๆ ไป: will + V.infinitive',
    'I will graduate next year.'),
  t('t-future-continuous', ALL, 'day1', 'S + will + be + v.ing', 'future แบบมั่นใจ พูดแล้วประโยค natural ขึ้น',
    'I will be attending a university next year.'),
  t('t-present-cont-future', ALL, 'day1', 'S + is/am/are + V.ing / S + is going to (gonna) + V.infinitive',
    'Present Continuous ก็บอก future ได้',
    'However, I am planning to move back to live with my parents next month because I can work from home, so it will be more cost-saving for me.'),
  t('t-present-simple', ALL, 'day1', 'S+V1 / Usually, generally, normally, generally speaking, nowadays, in this day and age',
    'Present Simple = เรื่องปกติ',
    'Generally speaking, I get up at 6 am every morning.'),
  t('t-present-continuous', ALL, 'day1', 'S+ is/am/are + V.ing / currently, at the moment',
    'Present Continuous = กำลังเกิดขึ้น',
    'I’m studying finance at the moment, but I used to think about majoring in arts two years ago when I was in high school.'),
  t('t-present-perfect', ALL, 'day1', 'S + have/has + v.3 / for/ since',
    'Present Perfect = ทำแล้วในอดีต ตอนนี้ก็ทำอยู่',
    'I have studied at university for 4 years.'),
  t('t-present-perfect-continuous', ALL, 'day1', 'S + have/has + been + v.ing',
    'Present Perfect Continuous = บอกว่าทำอยู่นานแล้ว และจะทำต่อไป',
    'I have been working as a lawyer for 10 years now.'),
  t('t-however-though', ALL, 'day1', 'USE “HOWEVER”, “THOUGH” TO SEPARATE PAST FROM PRESENT',
    'ใช้ However / Though แยกอดีตกับปัจจุบัน',
    'I would say yes. However, in the past, I used to be absolutely scared of flowers because I was allergic to them.'),
  t('t-hopefully-unfortunately', ALL, 'day1', 'USE “HOPEFULLY” AND “UNFORTUNATELY” WHEN YOU TALK ABOUT FUTURE',
    'พูดถึงอนาคต ใช้ Hopefully / Unfortunately',
    'Hopefully, things will change in the future because I believe that teenagers should have more time to relax.'),

  // ── Giving your opinion (Day 2) ────────────────────────────────────────────────────
  t('o-opener', ALL, 'day2',
    'personally / honestly / to be honest / from my point of view / according to me/ my experience + I believe that / I would say that / I think that / I feel that / I have a feeling that / I have an impression that',
    'ออกความเห็น: ขึ้นต้นด้วย Personally / Honestly / To be honest แล้วตามด้วย I believe that / I would say that',
    'To be honest I have the impression that students in primary school shouldn’t learn mathematics.'),
  t('o-even-though', ALL, 'day2', 'Even though ____, ______.',
    'ยอมรับอีกฝั่งก่อน แล้วค่อยบอกความเห็นด้วย Even though',
    'Well, honestly I think children should watch TV because even though a lot of people think the TV is detrimental for children’s development, I would say that it’s actually beneficial for children.'),
  t('o-hesitation', P13, 'day2', 'Perhaps, probably, possibly, maybe / I suppose that, perhaps,…',
    'ไม่แน่ใจ ใช้ Perhaps / probably / I suppose that',
    'You know, it depends from person to person, but I suppose that perhaps, they enjoy watching television.'),
  t('o-mixed-feelings', P13, 'day2', 'Well, I have mixed feelings about this. Perhaps, on the one hand, + S +V. On the other hand….',
    'ตอบสองฝั่ง: I have mixed feelings about this … on the one hand … On the other hand',
    'Well, honestly, I have mixed feelings about this because, on the one hand, manners should be taught before children go to school because it’s not something that is taught in school.'),
  t('o-assume', P13, 'day2', 'I would assume that / According to xx, I would assume that',
    'ไม่รู้คำตอบจริง ใช้ I would assume that / According to …',
    'Well, that’s a very interesting question. However, if I have to answer the question, then I would assume that it has nothing to do with gender.'),
  t('o-it-depends', P13, 'day2', 'It depends/ varies',
    'ขึ้นอยู่กับ… ใช้ It depends แล้วบอกว่าขึ้นอยู่กับอะไร',
    'Well, it actually depends because there are many types of families in my country.'),
  t('o-if-i-have-to', P13, 'day2', 'if I have to answer your question, I would say that',
    'คำถามยาก: if I have to answer your question, I would say that …',
    'However, if I have to answer your question, I would say that it’s probably football because I’ve seen a lot of football fans in my country.'),
  t('o-organize', ALL, 'day2',
    'Well, in my opinion, there are a couple of things (xxx) that….(I can think of..) / The first reason is that/ The first thing that comes to my mind is that / Secondly, thirdly, lastly / But most importantly',
    'เรียงความเห็น: there are a couple of … / The first thing that comes to my mind is that / Secondly / But most importantly',
    'Well, there are a couple of actions that I can think of. The first thing that comes to my mind is that people can avoid using plastic bags, so when they go to the supermarket, they could just use eco-friendly bags instead.'),
  t('o-elaborate', P1, 'day2', 'Elaborate your answer with where/ when/ why + your opinion',
    'ขยายคำตอบด้วย where / when / why + ความเห็น',
    'I think my favorite subject when I was little was biology.'),

  // ── Useful phrases to increase your fluency ────────────────────────────────────────
  t('f-when-it-comes-to', ALL, 'fluency', 'WHEN IT COMES TO...', 'เปลี่ยนเรื่องย่อยด้วย When it comes to …',
    'I generally liked all subjects in high school, but when it comes to history, I would say that I was pretty bad at it.'),
  t('f-in-terms-of', ALL, 'fluency', 'IN TERMS OF, / V.ING', 'พูดถึงด้านไหน ใช้ In terms of …',
    'in terms of my career, I plan to come back to Thailand to take on a more challenging role'),
  t('f-whether-it-be', ALL, 'fluency', 'WHETHER IT BE...OR....', 'ยกตัวอย่าง 2 อย่าง: whether it be … or …',
    'I used to enjoy outdoor activities so much, whether it be running in the playground or cooking outside.'),
  t('f-as-for', ALL, 'fluency', 'AS FOR,', 'แยกเรื่องหนึ่งออกมาพูด: As for …',
    'but as for cooking in the summer, I would say that I tend to avoid it'),
  t('f-while', ALL, 'fluency', 'WHILE / V.ING', 'เล่าสองอย่างที่เกิดพร้อมกัน: while + V.ing',
    'I remember being bad at math while studying in high school.'),
  t('f-although', ALL, 'fluency', 'ALTHOUGH S+V, S+V.', 'Although + ประโยค, + ประโยค',
    'Although I was quite shy when I was younger, I took a lot of public speaking classes and I became more confident as I grew older.'),
  t('f-instead-of', ALL, 'fluency', 'INSTEAD OF / V.ING / RATHER THAN', 'แทนที่จะ…: Instead of + V.ing / Rather than',
    'I remember that when I was younger, instead of paying attention to my classes, I used to play a lot of video games.'),
  t('f-whenever', ALL, 'fluency', 'WHENEVER S+V,S+V.', 'Whenever + ประโยค, + ประโยค',
    'whenever they have any questions, I have to answer them.'),
  t('f-related-to', ALL, 'fluency', 'TO BE RELATED TO / TO BE ASSOCIATED WITH', 'เกี่ยวข้องกับ: be related to / be associated with',
    'There are many risks associated with starting a company.'),
  t('f-which', ALL, 'fluency', 'S+V, WHICH IS / GREAT/COOL / FRUSTRATING / ANNOYING', 'เติมความรู้สึกท้ายประโยค: …, which is great',
    'My home is located at the center of the city, which is great because it makes it quite convenient to travel to places.'),
  t('f-if-clause', ALL, 'fluency', 'If S+V, S + will/would + v.inf / Assuming that S+V, S + will/would + V.inf / Unless S+V, S + will/would + V.inf',
    'ประโยคเงื่อนไข (Basic if-clause): If / Assuming that / Unless',
    'If I have the opportunity to study abroad, I would definitely take it because it would be an excellent way for me to improve my English.'),

  // ── Grammar Self-Check (Speaking Part 1 Summary) ───────────────────────────────────
  t('g-present-s', ALL, 'part1Summary', 'Present Simple', 'ประธานเอกพจน์ + verb s', 'Generally speaking, I get up at 6 am every morning.'),
  t('g-used-to', ALL, 'part1Summary', 'used to + v.infinitive', 'เคยทำในอดีต (ตอนนี้ไม่ทำแล้ว): used to + v.infinitive',
    'Well, I used to live in Australia; however, I currently live in Bangkok because my parents moved here two years ago.'),
  t('g-v2-sound', ALL, 'part1Summary', 'v.2 (v.ed) / ex. walked/talked/discussed', 'v.2 (v.ed) ออกเสียงดี ๆ ดัง ๆ', 'I walked to school.'),
  t('g-countable-general', ALL, 'part1Summary', '(I love animals…)', 'เรื่องทั่วไป: นามนับได้ → เติม s ไม่มี the', 'I love animals'),
  t('g-uncountable-general', ALL, 'part1Summary', '(I love drinking water…)', 'เรื่องทั่วไป: นามนับไม่ได้ → ไม่มี s ไม่มี the',
    'I have sadness, or I can see sadness in her eyes.'),

  // ── Part 2: speak for 2 minutes in 4 parts ─────────────────────────────────────────
  t('p2-four-parts', P2, 'twoMinutes', 'how to separate your speech into 4 parts',
    'แบ่ง Part 2 เป็น 4 ส่วน: เปิดเรื่อง → To start off → Moving on to → อนาคต / Looking back',
    'However, today, I decided that I am going to talk about the Bangkok Art and Cultural Center.'),
  t('p2-intro', P2, 'twoMinutes', 'Throughout my life, / Generally speaking, / such as / whether it be......, or.......... / However, I decided that I am going to talk about......',
    'ส่วนที่ 1 (20–25 วินาที): Throughout my life / Generally speaking + whether it be … or … แล้วจบด้วย I decided that I am going to talk about …',
    'Throughout my life, I have visited a couple of museums and art galleries, whether it be the art museum in Bangkok when I was a teenager or the history museum in London when I traveled with my family.'),
  t('p2-start-off', P2, 'twoMinutes', 'To start off, / Naturally, / I used to / I had to / I was / I was studying in',
    'ส่วนที่ 2: To start off, / Naturally, แล้วเล่าอดีตหรือเรื่องตัวเองด้วย past simple',
    'Though I wasn’t quite interested in the subject, I had to visit the museum as we had to write an essay for that class, so it was kind of mandatory.'),
  t('p2-wh', P2, 'summingUp', 'To start off, / what? / where? / when? / why?',
    'ส่วนที่ 2: To start off แล้วตอบ what / where / when / why',
    'it is located in major shopping malls, not only in Bangkok but also in smaller provinces as well'),
  t('p2-moving-on', P2, 'twoMinutes', 'Moving on to the....... / in terms of / when it comes to / when speaking about',
    'ส่วนที่ 3: Moving on to the … แล้วบรรยายเป็นข้อด้วย in terms of / when it comes to',
    'Moving on to the description of the museums.'),
  t('p2-reasons', P2, 'movie', 'Moving on to + the reason why/ the description of..... / Firstly / Secondly / Most importantly',
    'ส่วนที่ 3: Moving on to the reason why … / Firstly / Secondly / Most importantly',
    'The first reason that comes to my mind is that the story is very fun and very relatable.'),
  t('p2-future', P2, 'twoMinutes', 'In the near future, hopefully / I am given/ have the opportunity / I would definitely / I hope that',
    'ส่วนที่ 4 (20–25 วินาที): In the near future / If I have the opportunity, I would definitely …',
    'In the near future, if I have an opportunity or time, I would definitely find some time to visit the museum again.'),
  t('p2-looking-back', P2, 'events',
    'Looking back..... / I am glad that I took this trip / I am so thankful for this experience / I wish I had known better / I wish somebody had warned me before I + v.2',
    'ส่วนที่ 4 (เรื่องในอดีต): Looking back, I am glad that … / I wish I had known better',
    'Looking back, I am really glad that I finally made a decision to buy that car because after I got it, I was able to drive to places without having any worries.'),
  t('p2-recommend', P2, 'product', 'if people ask me if I recommend / it depends on whether / Though, I have to warn them that',
    'ส่วนที่ 4 (สิ่งของ): if people ask me if I recommend … / Though, I have to warn them that …',
    'Finally, if people ask me if I recommend products from Shopee, I would say that it depends on whether they want to waste their time and money or not.'),
  t('p2-event-tenses', P2, 'events', 'Past Simple / Past Continuous / Past Perfect / At that moment/ at that time + past simple / I had to / I wanted to / I decided to',
    'เล่าเหตุการณ์: past simple + past continuous + past perfect (had + V.3)',
    'I had worked for the company for 3 years when this happened.'),
  t('p2-setting', P2, 'events', 'I consider myself a frugal person, so.... / I am working as a...../ I used to work as a..., so / I have always like + v.ing, so..... / I have travelled extensively, so....',
    'เปิดเรื่องด้วยตัวเอง: I consider myself a … person, so …',
    'Generally speaking, I consider myself a frugal person, so I usually think a lot before making a purchase, whether it be my new laptop or my new car.'),

  // ── Part 3: expanding your ideas ───────────────────────────────────────────────────
  t('p3-reason', P3, 'part3', 'The reason why I said this is because / My reasoning is that / Mainly because / According to the statistics, / According to the majority of people / For one thing',
    'Justify your response: ให้เหตุผลด้วย The reason why I said this is because / My reasoning is that',
    'My reasoning is that in the future, it will be fundamental for people to be able to think on their own in order to thrive personally and professionally.'),
  t('p3-example', P3, 'part3', 'For example, / For instance, / Imagine, / There are a number of cases/ situations where',
    'Give an example: ยกตัวอย่างด้วย For example / For instance / Imagine',
    'For example, there are many cases where kids become bilingual because they started speaking two languages when they were young.'),
  t('p3-two-views', P3, 'summingUp', 'Discuss two points of view (on the one hand, on the other hand..)',
    'พูดสองมุมมอง: on the one hand … on the other hand …',
    'It depends, actually. I think this is very hard to answer because, on the one hand, movies are great because they’re visual.'),
  t('p3-couple', P3, 'summingUp', 'I can think of a couple of benefits, but the most important benefit, in my opinion, would be',
    'ตอบข้อดี: I can think of a couple of … but the most important … would be …',
    'Well, I can think of a couple of benefits, but the most important benefit, in my opinion, would be for the economy.'),
  t('p3-emotions', P3, 'summingUp', 'Put your emotions forward...', 'ใส่ความรู้สึกของนักเรียนลงไปในคำตอบ',
    'Honestly, I think that there’s nothing wrong with it because it’s just their nature to like competition.'),
  t('p3-topic-vocab', P3, 'summingUp', 'Review vocabulary on each topic (education, social media, personality...)',
    'ทบทวนคำศัพท์ตามหัวข้อ', 'positive encouragement actually works scientifically')
]

/** Topic vocabulary from the class sheets, for the "English Plan's Recommendations" card. */
export const SPEAKING_CLASS_TOPIC_VOCAB = [
  // Part 1 topics
  { id: 'work-study', parts: P1, sheet: 'fluency', match: /work|job|study|studies|subject|school|university|career|office/i, phrases: [
    ['I work as a marketing manager', 'ฉันทำงานเป็น…'],
    ['take care of anything that is related to marketing', 'ดูแลทุกอย่างที่เกี่ยวกับ…'],
    ['pursue a career in', 'สร้างอาชีพในด้าน…'],
    ['take on a more challenging role', 'รับบทบาทที่ท้าทายขึ้น'],
    ['I am not enrolled in any educational program at the moment', 'ตอนนี้ไม่ได้เรียนที่ไหน'],
    ['calculation is definitely not my strong suit', '…ไม่ใช่จุดแข็งของฉันเลย']
  ] },
  { id: 'home-town', parts: P1, sheet: 'day1', match: /home|hometown|city|live|neighbo|apartment|house|area/i, phrases: [
    ['a very busy and chaotic city', 'เมืองที่วุ่นวายมาก'],
    ['green spaces', 'พื้นที่สีเขียว'],
    ['accessible by public transport', 'ไปถึงได้ด้วยรถสาธารณะ'],
    ['which is great because it makes it quite convenient to travel to places', '…ซึ่งดีมาก เพราะเดินทางสะดวก']
  ] },
  { id: 'free-time', parts: P1, sheet: 'day1', match: /hobby|free time|weekend|relax|music|movie|film|read|book|sport|game/i, phrases: [
    ['my schedule is extremely packed', 'ตารางแน่นมาก'],
    ['my favorite thing to do in my free time', 'สิ่งที่ชอบทำที่สุดตอนว่าง'],
    ['I consider myself an extrovert person', 'ฉันเป็นคนชอบเข้าสังคม'],
    ['things that are related to self-care or relaxation', 'อะไรที่เกี่ยวกับการดูแลตัวเองหรือพักผ่อน'],
    ['gain new knowledge', 'ได้ความรู้ใหม่']
  ] },
  { id: 'health-food', parts: P1, sheet: 'day1', match: /health|food|eat|cook|diet|exercise|sleep|fit/i, phrases: [
    ['I generally follow a healthy diet', 'ปกติกินอาหารเพื่อสุขภาพ'],
    ['work out at least 3 times a week', 'ออกกำลังกายอย่างน้อยสัปดาห์ละ 3 ครั้ง'],
    ['get sufficient sleep each night', 'นอนให้พอทุกคืน']
  ] },
  { id: 'technology', parts: P1, sheet: 'day1', match: /internet|computer|phone|technology|online|app|social media/i, phrases: [
    ['on a daily basis', 'ทุกวัน'],
    ['communicate with my teammates as well as my clients', 'คุยกับทีมและลูกค้า'],
    ['gadgets like smartphones and tablets', 'อุปกรณ์อย่างมือถือและแท็บเล็ต']
  ] },
  // Part 2 topics
  { id: 'person', parts: P2, sheet: 'people', match: /person|people|teacher|friend|family|member|someone|famous|leader|relative|child/i, phrases: [
    ['I\'ve known xxx for xx years', 'ฉันรู้จัก … มา … ปีแล้ว'],
    ['I remember meeting xxxx when + past simple', 'จำได้ว่าเจอ … ตอน …'],
    ['one of the most + intelligent/ smart/ hard-working people I know', 'หนึ่งในคนที่ … ที่สุดที่ฉันรู้จัก'],
    ['I look up to', 'ฉันนับถือ'],
    ['I admire', 'ฉันชื่นชม'],
    ['in awe of', 'ทึ่งใน…'],
    ['Even though we are both very busy,', 'ถึงเราจะยุ่งทั้งคู่…']
  ] },
  { id: 'place', parts: P2, sheet: 'places', match: /place|city|town|market|park|country|visit|travel|trip|building|restaurant|cafe|café/i, phrases: [
    ['located in/ situated in', 'ตั้งอยู่ที่…'],
    ['can be found in', 'หาเจอได้ที่…'],
    ['is surrounded by', 'ล้อมรอบด้วย…'],
    ['Generally, it takes.....to get there', 'ปกติใช้เวลา … เดินทางไป'],
    ['it is well known for its.....', 'ขึ้นชื่อเรื่อง…'],
    ['What I like most about this ...... is that', 'สิ่งที่ฉันชอบที่สุดของ … คือ'],
    ['picturesque', 'สวยเหมือนภาพวาด'],
    ['vibrant/ bustling', 'คึกคัก']
  ] },
  { id: 'object', parts: P2, sheet: 'objects', match: /thing|object|item|gift|device|book|product|bought|buy|phone|kept|own/i, phrases: [
    ['Generally speaking, I am passionate about + v.ing, so I.....', 'ปกติฉันชอบ … มาก เลย…'],
    ['I purchased it from', 'ฉันซื้อมาจาก…'],
    ['It was given to me by', 'ได้มาจาก… (มีคนให้)'],
    ['what I like about the book is that', 'สิ่งที่ฉันชอบเกี่ยวกับ … คือ'],
    ['Though, I have to warn them that', 'แต่ต้องเตือนว่า…']
  ] },
  { id: 'event', parts: P2, sheet: 'events', match: /time when|event|occasion|journey|meeting|celebrat|wedding|party|experience|happened|decision|memorable|wait/i, phrases: [
    ['There are a couple of reasons why', 'มีเหตุผลอยู่ 2–3 ข้อที่…'],
    ['I experienced a number of feelings', 'ฉันรู้สึกหลายอย่าง'],
    ['At that moment/ at that time', 'ตอนนั้น'],
    ['I wish I had known better', 'ถ้ารู้แบบนี้ก่อนก็ดี'],
    ['I couldn\'t ask for a better', 'ขออะไรที่ดีกว่านี้ไม่ได้แล้ว']
  ] },
  { id: 'activity', parts: P2, sheet: 'activity', match: /activity|relax|habit|skill|hobby|sport|learn|exercise|music/i, phrases: [
    ['I always listen to music whenever I feel stressed.', 'ฉันฟังเพลงทุกครั้งที่เครียด'],
    ['I find it therapeutic and soothing.', 'มันช่วยให้ผ่อนคลาย'],
    ['on a regular basis', 'เป็นประจำ'],
    ['Not to mention', 'ไม่ต้องพูดถึง…'],
    ['As long as', 'ตราบใดที่…']
  ] },
  { id: 'shop-film', parts: P2, sheet: 'shop', match: /shop|store|film|movie|series|show/i, phrases: [
    ['The store offers a variety of products', 'ร้านมีของหลากหลาย'],
    ['I particularly like the fact that', 'ฉันชอบเป็นพิเศษที่ว่า…'],
    ['a film adapted from a book series', 'หนังที่ดัดแปลงจากหนังสือ'],
    ['it reminds me of my childhood', 'มันทำให้นึกถึงตอนเด็ก']
  ] },
  // Part 3 topics
  { id: 'social-media', parts: P3, sheet: 'socialMedia', match: /social media|internet|online|technology|phone|newspaper|television|tv|media/i, phrases: [
    ['use social media for relaxation', 'ใช้โซเชียลเพื่อพักผ่อน'],
    ['for personal and educational purposes', 'เพื่อเรื่องส่วนตัวและการเรียน'],
    ['very intuitive to use', 'ใช้ง่ายมาก'],
    ['more reliable compared to social media', 'น่าเชื่อถือกว่าโซเชียล']
  ] },
  { id: 'education', parts: P3, sheet: 'education', match: /school|student|teacher|educat|learn|subject|class|university|child/i, phrases: [
    ['stay hungry for knowledge', 'อยากรู้อยู่ตลอด'],
    ['media literacy', 'ความรู้เท่าทันสื่อ'],
    ['make the subject more relevant to students', 'ทำให้วิชาใกล้ตัวนักเรียน'],
    ['focus too much on grammar rules and memorization', 'เน้นกฎไวยากรณ์กับการท่องจำมากไป'],
    ['theoretical knowledge', 'ความรู้ทางทฤษฎี'],
    ['critical thinking', 'การคิดวิเคราะห์']
  ] },
  { id: 'environment', parts: P3, sheet: 'environment', match: /environment|pollution|plastic|nature|climate|waste|green|energy|animal/i, phrases: [
    ['natural resources', 'ทรัพยากรธรรมชาติ'],
    ['irreversible', 'แก้คืนไม่ได้'],
    ['plastic waste', 'ขยะพลาสติก'],
    ['tackle environmental issues', 'แก้ปัญหาสิ่งแวดล้อม'],
    ['polluting fuels', 'เชื้อเพลิงที่ก่อมลพิษ']
  ] },
  { id: 'money', parts: P3, sheet: 'money', match: /money|business|company|spend|save|shop|buy|job|industr|compet/i, phrases: [
    ['frivolous items', 'ของฟุ่มเฟือย'],
    ['invest it in stocks or real estate', 'ลงทุนในหุ้นหรืออสังหาฯ'],
    ['just in case of an emergency', 'เผื่อมีเหตุฉุกเฉิน'],
    ['financial risks', 'ความเสี่ยงทางการเงิน'],
    ['brings out the best in employees', 'ดึงศักยภาพของพนักงาน']
  ] },
  { id: 'art', parts: P3, sheet: 'art', match: /art|creativ|book|movie|film|music|paint|museum|culture/i, phrases: [
    ['creativity is part of being a human', 'ความคิดสร้างสรรค์เป็นส่วนหนึ่งของความเป็นมนุษย์'],
    ['creative in problem-solving', 'สร้างสรรค์ในการแก้ปัญหา'],
    ['regardless of their profession', 'ไม่ว่าจะทำอาชีพอะไร'],
    ['every profession requires a certain level of creativity', 'ทุกอาชีพต้องใช้ความคิดสร้างสรรค์บ้าง']
  ] },
  { id: 'personality', parts: P3, sheet: 'personality', match: /personalit|character|trait|men and women|gender|people who|behaviou?r/i, phrases: [
    ['personality is innate', 'นิสัยติดตัวมาแต่เกิด'],
    ['heavily influenced by the environment', 'ได้รับผลจากสิ่งแวดล้อมมาก'],
    ['team-working skills', 'ทักษะการทำงานเป็นทีม'],
    ['open-minded and accepting', 'เปิดใจและยอมรับ']
  ] },
  { id: 'travel', parts: P3, sheet: 'travel', match: /travel|transport|tourism|tourist|car|train|flight|air|cafe|café|city|place/i, phrases: [
    ['low-cost airlines', 'สายการบินต้นทุนต่ำ'],
    ['eco-friendly', 'เป็นมิตรกับสิ่งแวดล้อม'],
    ['according to statistics', 'ตามสถิติ'],
    ['the construction and development of railway systems', 'การสร้างและพัฒนาระบบราง']
  ] },
  { id: 'ambition', parts: P3, sheet: 'ambition', match: /ambition|dream|goal|work|career|life|balance|success/i, phrases: [
    ['have a stable job', 'มีงานที่มั่นคง'],
    ['a balanced life', 'ชีวิตที่สมดุล'],
    ['a clear separation between professional time and personal time', 'แยกเวลางานกับเวลาส่วนตัวให้ชัด'],
    ['overwork', 'ทำงานหนักเกินไป']
  ] },
  { id: 'pride', parts: P3, sheet: 'pride', match: /proud|pride|reward|parent|child|achiev|job|success/i, phrases: [
    ['performs well academically', 'เรียนได้ดี'],
    ['good citizens of society', 'พลเมืองที่ดีของสังคม'],
    ['professional success', 'ความสำเร็จในงาน'],
    ['positive encouragement', 'การให้กำลังใจ'],
    ['take pride in', 'ภูมิใจใน…']
  ] }
]

/** Quick lookup by id. */
export const SPEAKING_CLASS_TECHNIQUE_BY_ID = Object.fromEntries(SPEAKING_CLASS_TECHNIQUES.map((item) => [item.id, item]))

/** Short sheet label for a card chip, e.g. "Speaking Part 1 Summary". */
export const speakingClassSheetTitle = (sheet) => SPEAKING_CLASS_SHEETS[sheet]?.title || ''

/**
 * The lesson a tip comes from. `source` is a technique id ("p3-reason"), a sheet key
 * ("environment") or a course lesson key ("c9-l5").
 */
export const classLessonFor = (source) => {
  const key = String(source || '').trim()
  const doc = SPEAKING_CLASS_TECHNIQUE_BY_ID[key]?.doc || SPEAKING_CLASS_SHEETS[key]?.doc || key
  const lesson = SPEAKING_CLASS_LESSONS[doc]
  return lesson ? { doc, chapter: lesson.chapter, video: lesson.video } : null
}

/** "📺 เรียนในบท <chapter> · วิดีโอ <video>" — the line shown under a tip. No link, no PDF. */
export const classLessonLine = (source) => {
  const lesson = classLessonFor(source)
  return lesson ? `📺 เรียนในบท ${lesson.chapter} · วิดีโอ ${lesson.video}` : ''
}

/** Techniques that fit a test mode ('part1' | 'part2' | 'part3' | 'full'). */
export const classTechniquesForMode = (testMode = 'full') => {
  const mode = String(testMode || '').toLowerCase()
  if (mode === 'part1' || mode === 'part2' || mode === 'part3') {
    return SPEAKING_CLASS_TECHNIQUES.filter((item) => item.parts.includes(mode))
  }
  return SPEAKING_CLASS_TECHNIQUES
}

/**
 * The block that goes into every Speaking coaching prompt. The model may only coach with
 * these techniques and must name the one it used by id.
 */
export const buildClassTechniquePromptBlock = (testMode = 'full') => {
  const lines = classTechniquesForMode(testMode).map((item) => `- [${item.id}] ${item.phrase} — e.g. "${item.example}"`)
  return [
    "P'DOY'S CLASS TECHNIQUES — the ONLY advice you may give. Every coaching line, rewrite and tip must apply one of these,",
    'using the phrase exactly as written here. Do not recommend anything else (no idioms, no "native-like" or "more natural"',
    'wording, no C1/C2 word swaps, no phrases that are not in this list). Grammar corrections of real mistakes are still allowed.',
    ...lines
  ].join('\n')
}

/** Keep a technique id only if it is in the class list. */
export const normalizeClassTechniqueId = (value) => {
  const id = String(value || '').trim().replace(/^\[|\]$/g, '')
  return SPEAKING_CLASS_TECHNIQUE_BY_ID[id] ? id : ''
}

/**
 * AI rewrites ("ปลดล็อก Band ถัดไป"): keep only the ones that apply a class technique, and
 * show the class's own line as the label instead of the model's wording.
 */
export const filterClassRewrites = (items) =>
  (Array.isArray(items) ? items : [])
    .map((item) => {
      const techniqueId = normalizeClassTechniqueId(item?.techniqueId)
      if (!techniqueId) return null
      return {
        ...item,
        techniqueId,
        requirement: SPEAKING_CLASS_TECHNIQUE_BY_ID[techniqueId].th,
        lessonThai: classLessonLine(techniqueId)
      }
    })
    .filter(Boolean)
