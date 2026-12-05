// One short rule for one Speaking mistake — the line a student reads under the crossed-out words.
//
// The 25 patterns (speakingMistakePatterns.mjs) are good for counting, but too broad to teach
// from: "because of we need" was filed as "article", so the card said "use a / an". Students
// asked "but how do I use because of?". This file looks at the exact words that changed and
// picks the rule that explains THAT change: "because + ประโยค · because of + คำนาม".
//
// - Specific rules first (because / because of, every / all, one of + s, famous for …).
// - Then a rule for the pattern, but only where the pattern is a real rule (a / an, -s after
//   many, past story …). Word choice, word order and unfinished sentences get no rule: the
//   grader's own Thai reason explains those better than any fixed line.
// - The rule id is the key for "you made this mistake before": the same id in an earlier test
//   is a repeat, even with different words.
//
// Pure functions only, so the app can show rules on old reports and
// scripts/validate-speaking-mistakes.ts can test them. No AI call.

import { classifySpeakingMistake, cleanSpeechTranscript, diffWords } from './speakingMistakeQuality.mjs'
import { UNCOUNTABLE, isPastOf, isPluralOf, looksParticiple, tagSpeakingMistakePattern, words } from './speakingMistakePatterns.mjs'

// ── the fixed rules (one id = one rule a student can repeat) ────────────────────────────

/** ruleTh: the rule in plain Thai, one line · example: a short right example. */
export const SPEAKING_MISTAKE_RULES = {
  'because-of': { ruleTh: 'because + ประโยค · because of + คำนาม', example: 'because it rained · because of the rain' },
  'every-all': { ruleTh: 'every + คำนามตัวเดียว · all + คำนามเติม s · ทุกคน = everyone', example: 'every student · all students · everyone' },
  'one-of-plural': { ruleTh: 'one of + คำนามเติม s เสมอ', example: 'one of my friends · one of the best places' },
  'although-but': { ruleTh: 'although กับ but ใช้ด้วยกันไม่ได้ เลือกอันเดียว', example: 'Although it rained, we went out. · It rained, but we went out.' },
  'because-so': { ruleTh: 'because / since กับ so ใช้ด้วยกันไม่ได้ เลือกอันเดียว', example: 'Because I was tired, I slept. · I was tired, so I slept.' },
  'but-however': { ruleTh: 'but กับ however แปลว่า “แต่” เหมือนกัน ใช้คำเดียวพอ', example: 'However, it is expensive. · It is good, but it is expensive.' },
  'even-though': { ruleTh: 'แม้ว่า = even though / although (even เฉย ๆ หรือ even if ใช้แทนไม่ได้)', example: 'Even though I was tired, I went.' },
  'such-as': { ruleTh: 'ยกตัวอย่าง: such as + คำนาม · for example, + ประโยค', example: 'apps such as YouTube · For example, I use it every day.' },
  parallel: { ruleTh: 'ของที่เชื่อมด้วย and / or ต้องรูปเดียวกัน', example: 'working or exercising · I cook and clean.' },
  'who-which': { ruleTh: 'ขยายคน = who + กริยา · ขยายของ = which / that + กริยา', example: 'the only one who helped me · the app that I use' },
  'there-is-have': { ruleTh: '“มี” (มีอยู่ที่ไหน) = there is / there are ไม่ใช่ have / they are', example: 'There are many temples in my city.' },
  'there-are': { ruleTh: 'there are + คำนามเติม s · there is + ของชิ้นเดียว', example: 'there are many shops · there is a park' },
  people: { ruleTh: 'people = หลายคนอยู่แล้ว ไม่เติม s · คนเดียว = a person', example: 'many people · a kind person' },
  'many-much': { ruleTh: 'many + คำนามเติม s · much + คำนามนับไม่ได้', example: 'many friends · much money · much time' },
  'a-lot-of': { ruleTh: 'a lot of ต้องมี a เสมอ', example: 'a lot of people · a lot of time' },
  'most-of': { ruleTh: 'most + คำนาม · most of + the / my + คำนาม', example: 'most people · most of my friends' },
  almost: { ruleTh: 'คนส่วนใหญ่ = most people · almost ต้องมี all / every ตามหลัง', example: 'most people · almost all people · almost every day' },
  'very-like': { ruleTh: 'ชอบมาก = really like หรือ like … very much (ไม่ใช่ very like)', example: 'I really like it. · I like it very much.' },
  'tell-say': { ruleTh: 'tell + คน · say + คำที่พูด', example: 'She told me the news. · He said hello.' },
  'ask-someone': { ruleTh: 'ขอให้ใครทำอะไร = ask + คน + to + กริยา · ขอของ = ask for + ของ', example: 'I asked my mom to help me. · I asked for help.' },
  'make-let': { ruleTh: 'make / let + คน + กริยาช่อง 1 (ไม่มี to)', example: 'It makes me feel happy. · Let me go.' },
  'go-ing': { ruleTh: 'go + V-ing ได้เลย ไม่มี to / for', example: 'go shopping · go swimming' },
  'spend-ing': { ruleTh: 'spend + เวลา / เงิน + V-ing', example: 'I spend two hours reading.' },
  'forward-to-ing': { ruleTh: 'look forward to + V-ing', example: 'I look forward to seeing you.' },
  'prep-ing': { ruleTh: 'หลัง in / at / about / by / for / with / before / after ใช้ V-ing', example: 'good at cooking · thank you for helping' },
  'modal-v1': { ruleTh: 'หลัง can / will / should / must ใช้กริยาช่อง 1 เปล่า ๆ', example: 'She can swim. · It will help.' },
  'did-v1': { ruleTh: 'หลัง do / does / did / don’t / didn’t ใช้กริยาช่อง 1', example: 'I didn’t go. · Does she like it?' },
  'to-v1': { ruleTh: 'to + กริยาช่อง 1', example: 'I want to go. · I need to study.' },
  'for-to': { ruleTh: 'จะทำอะไร = to + กริยา · for + คำนาม', example: 'time to relax · good for your health' },
  'do-not': { ruleTh: 'ปฏิเสธ = don’t / doesn’t / didn’t + กริยาช่อง 1', example: 'I don’t have many chances.' },
  'used-to': { ruleTh: 'เคยทำ (ตอนนี้ไม่ทำแล้ว) = used to + กริยาช่อง 1', example: 'I used to play football.' },
  born: { ruleTh: 'เกิด = was born (ไม่ใช่ I born)', example: 'I was born in Khon Kaen.' },
  'feel-ed': { ruleTh: 'บอกความรู้สึก = am / is / are + คำ -ed', example: 'I am interested in music. · I was excited.' },
  passive: { ruleTh: 'ถูกทำ / ถูกเรียก = is / was + กริยาช่อง 3', example: 'It is called Pad Thai. · It was built in 1782.' },
  'since-for-time': { ruleTh: 'for + ระยะเวลา · since + จุดเริ่ม', example: 'for three years · since 2020' },
  'no-prep-time': { ruleTh: 'last / next / this / every + เวลา และ nowadays, today ไม่ต้องมี in / on / at', example: 'last year · every day · nowadays' },
  'no-prep-place': { ruleTh: 'home / abroad / there / downtown ไม่ต้องมี to ข้างหน้า', example: 'go home · travel abroad · go there' },
  'go-to-place': { ruleTh: 'go / come / travel + to + สถานที่ (ยกเว้น home, abroad)', example: 'go to Bangkok · travel to Japan' },
  'on-day': { ruleTh: 'on + วัน (on Monday, on my birthday, on weekends)', example: 'on Monday · on my birthday' },
  'in-month': { ruleTh: 'in + เดือน ปี ฤดู และ in the morning / afternoon / evening', example: 'in May · in 2020 · in the morning' },
  'at-time': { ruleTh: 'at + เวลา (at 7 pm, at night, at noon)', example: 'at 7 pm · at night' },
  'on-internet': { ruleTh: 'on + internet, Facebook, YouTube, TV, phone', example: 'I watch it on YouTube.' },
  'in-place': { ruleTh: 'in + เมือง ประเทศ ห้อง หรือสาขาที่อยู่ข้างใน', example: 'in Japan · in my room · in my field' },
  'at-place': { ruleTh: 'at + จุดที่อยู่ (at home, at school, at work)', example: 'at home · at the station' },
  'ed-ing': { ruleTh: '-ed = คนรู้สึก · -ing = สิ่งที่ทำให้รู้สึก', example: 'I am bored. · The film is boring.' },
  'adverb-ly': { ruleTh: 'บอกว่าทำ “อย่างไร” ใช้ -ly · good → well', example: 'speak clearly · She sings well.' },
  'more-er': { ruleTh: 'คำสั้นเติม -er · คำยาวใช้ more · ห้ามใช้ทั้งสองอย่าง', example: 'cheaper · more expensive · better' },
  'the-most': { ruleTh: 'the + most / -est เสมอ', example: 'the best · the most beautiful' },
  'most-est': { ruleTh: 'คำสั้นเติม -est · คำยาวใช้ most · ห้ามใช้ทั้งสองอย่าง', example: 'the hardest · the most beautiful' },
  'adjective-form': { ruleTh: 'ขยายคำนาม หรือตามหลัง is / very ใช้คำบอกลักษณะ', example: 'Italian food · an economic problem · It is beneficial.' },
  'this-these': { ruleTh: 'this / that + ของชิ้นเดียว · these / those + คำนามเติม s', example: 'this shirt · those clothes' },
  'singular-after-each': { ruleTh: 'each / every / a / one / this + คำนามตัวเดียว (ไม่เติม s)', example: 'each student · every day · this city' },
  'extra-s': { ruleTh: 'พูดถึงสิ่งเดียว ไม่เติม s', example: 'my family · part of society' },
  'a-an-sound': { ruleTh: 'an + เสียงสระ (a e i o u) · a + เสียงอื่น', example: 'an apple · an hour · a university' },
  'he-she': { ruleTh: 'ผู้หญิง = she / her · ผู้ชาย = he / his / him', example: 'My mom loves her job.' },
  'it-they': { ruleTh: 'สิ่งเดียว = it · หลายสิ่ง / หลายคน = they / them', example: 'I love cats. They are cute.' },
  'verb-s': { ruleTh: 'he / she / it / คำนามตัวเดียว + กริยาเติม s (has, is, does)', example: 'My mom works in a bank. · It makes me happy.' },
  'verb-no-s': { ruleTh: 'they / people / คำนามเติม s + กริยาไม่เติม s (have, are, do)', example: 'Many people like it. · My friends are kind.' },
  'be-plus-verb': { ruleTh: 'มีกริยาแล้ว ไม่ต้องมี is / am / are', example: 'I agree. · It depends. (ไม่ใช่ I am agree)' },
  'be-adjective': { ruleTh: 'ประโยคต้องมีกริยา: ไม่มีกริยาอื่น ใส่ is / am / are', example: 'I am busy. · It is very popular. · That is the reason.' },
  'need-subject': { ruleTh: 'ทุกประโยคต้องมีประธาน (It is … / There is …)', example: 'It is very useful.' },
  'need-object': { ruleTh: 'like / give / buy / wear ต้องมี it / them ตามหลัง', example: 'I really like it. · My mom gave it to me.' },
  'past-story': { ruleTh: 'เรื่องที่จบไปแล้ว (yesterday, last year, when I was young) ใช้กริยาช่อง 2', example: 'Last year I went to Japan.' },
  'since-for-perfect': { ruleTh: 'since / for + เวลาที่ยังไม่จบ → have / has + กริยาช่อง 3', example: 'I have lived here for ten years.' },
  'have-v3': { ruleTh: 'have / has + กริยาช่อง 3 (ใช้กับ ever, never, since, for, until now)', example: 'I have never been to Japan.' },
  'if-would': { ruleTh: 'if + ช่อง 2 (if I had) คู่กับ would + กริยาช่อง 1', example: 'If I had more time, I would travel.' },
  'present-habit': { ruleTh: 'เรื่องที่ทำประจำ หรือยังจริงตอนนี้ ใช้ present simple', example: 'I usually read before bed.' },
  'a-an-missing': { ruleTh: 'ของชิ้นเดียวที่นับได้ ต้องมี a / an', example: 'a car · an apple · a good idea' },
  'the-missing': { ruleTh: 'รู้กันว่าอันไหน (มีอันเดียว / พูดถึงไปแล้ว) ใช้ the', example: 'the city I live in · the sun' },
  'the-extra': { ruleTh: 'พูดแบบทั่วไป ไม่ใส่ the', example: 'I like music. · People love travelling.' },
  'a-an-extra': { ruleTh: 'a / an ใช้กับของชิ้นเดียว ไม่ใช้กับคำเติม s หรือคำนับไม่ได้', example: 'a book · books · information' },
  'plural-after-many': { ruleTh: 'many / some / a lot of / ตัวเลข + คำนามเติม s', example: 'many friends · two dogs' },
  'plural-general': { ruleTh: 'พูดถึงหลายชิ้น หรือพูดแบบทั่วไป คำนามนับได้เติม s', example: 'I like dogs. · Students need sleep.' },
  uncountable: { ruleTh: 'information, advice, homework, music นับไม่ได้ ไม่เติม s ไม่มี a', example: 'a lot of information · some advice' },
  'ing-after': { ruleTh: 'หลัง like / love / enjoy / while / before / after / by ใช้ V-ing', example: 'I like going camping. · while using it' }
}

export const SPEAKING_MISTAKE_RULE_KEYS = Object.keys(SPEAKING_MISTAKE_RULES)

// Word-by-word rules: the id carries the word ("pair:famous-for"), so "famous in" twice is a
// repeat but "good in" after "famous in" is a different rule.

/** Words that always take the same little word after them. [head forms, prep, example] */
const PREP_PAIRS = [
  ['famous', 'for', 'famous for its food'],
  ['good', 'at', 'good at cooking'],
  ['bad', 'at', 'bad at maths'],
  ['interested', 'in', 'interested in music'],
  ['keen', 'on', 'keen on sport'],
  ['fond', 'of', 'fond of animals'],
  ['proud', 'of', 'proud of my family'],
  ['afraid', 'of', 'afraid of dogs'],
  ['scared', 'of', 'scared of the dark'],
  ['tired', 'of', 'tired of waiting'],
  ['full', 'of', 'full of people'],
  ['aware', 'of', 'aware of the problem'],
  ['worried', 'about', 'worried about exams'],
  ['excited', 'about', 'excited about the trip'],
  ['married', 'to', 'married to a teacher'],
  ['similar', 'to', 'similar to my hometown'],
  ['different', 'from', 'different from Bangkok'],
  ['responsible', 'for', 'responsible for the team'],
  ['ready', 'for', 'ready for the test'],
  ['addicted', 'to', 'addicted to games'],
  ['crowded', 'with', 'crowded with tourists'],
  ['related', 'to', 'related to my work'],
  ['suitable', 'for', 'suitable for children'],
  ['satisfied', 'with', 'satisfied with the result'],
  ['familiar', 'with', 'familiar with the city'],
  ['same', 'as', 'the same as my sister'],
  ['according', 'to', 'according to the news'],
  ['close', 'to', 'close to my house'],
  ['depend', 'on', 'It depends on the weather.'],
  ['rely', 'on', 'rely on my phone'],
  ['focus', 'on', 'focus on my work'],
  ['concentrate', 'on', 'concentrate on the lesson'],
  ['listen', 'to', 'listen to music'],
  ['belong', 'to', 'It belongs to my dad.'],
  ['reply', 'to', 'reply to messages'],
  ['talk', 'to', 'talk to my friends'],
  ['explain', 'to', 'explain it to me'],
  ['apply', 'for', 'apply for a job'],
  ['wait', 'for', 'wait for the bus'],
  ['look', 'for', 'look for a job'],
  ['search', 'for', 'search for information'],
  ['prepare', 'for', 'prepare for the exam'],
  ['pay', 'for', 'pay for the ticket'],
  ['ask', 'for', 'ask for help'],
  ['care', 'about', 'care about the environment'],
  ['worry', 'about', 'worry about money'],
  ['consist', 'of', 'It consists of three parts.'],
  ['deal', 'with', 'deal with stress'],
  ['agree', 'with', 'I agree with you.'],
  ['cope', 'with', 'cope with stress'],
  ['succeed', 'in', 'succeed in life'],
  ['participate', 'in', 'participate in activities'],
  ['believe', 'in', 'believe in yourself'],
  ['invest', 'in', 'invest in education'],
  ['contribute', 'to', 'contribute to society'],
  ['adapt', 'to', 'adapt to a new place'],
  ['lead', 'to', 'It can lead to stress.'],
  ['graduate', 'from', 'graduated from Khon Kaen University'],
  ['suffer', 'from', 'suffer from stress'],
  ['benefit', 'from', 'benefit from exercise'],
  ['recover', 'from', 'recover from an illness'],
  ['attention', 'to', 'pay attention to the teacher'],
  ['forward', 'to', 'look forward to the trip'],
  ['spend', 'on', 'spend money on clothes'],
  ['remind', 'of', 'It reminds me of home.'],
  ['prevent', 'from', 'It prevents me from sleeping.'],
  ['protect', 'from', 'protect us from the sun'],
  ['thank', 'for', 'Thank you for your help.'],
  ['subscribe', 'to', 'subscribe to Netflix'],
  ['unsubscribe', 'from', 'unsubscribe from the app'],
  ['arrive', 'at', 'arrive at school'],
  ['talk', 'about', 'the topic we talk about'],
  ['think', 'about', 'I never thought about it.'],
  ['work', 'as', 'I work as a manager.'],
  ['major', 'in', 'I majored in government.'],
  ['access', 'to', 'access to the internet'],
  ['appealing', 'to', 'appealing to tourists'],
  ['degree', 'in', 'a degree in food science'],
  ['priority', 'on', 'put priority on health'],
  ['perspective', 'on', 'a perspective on global issues'],
  ['catch', 'with', 'catch up with friends']
]

/** Pairs where a few words can sit between ("spend money on", "reminds me of"). */
const GAP_PAIRS = new Set(['spend', 'remind', 'prevent', 'protect', 'thank', 'catch'])
/** Pairs whose rule needs its own words. */
const PAIR_TEXT = {
  spend: 'ใช้เงิน / เวลากับอะไร = spend + เงิน / เวลา + on',
  remind: 'ทำให้นึกถึง = remind + คน + of',
  prevent: 'กันไม่ให้ทำ = prevent + คน + from + V-ing',
  protect: 'ป้องกันจาก = protect + สิ่งที่ปกป้อง + from',
  thank: 'ขอบคุณเรื่องอะไร = thank + คน + for',
  'talk-about': 'พูดเรื่องอะไร = talk about + เรื่อง · พูดกับใคร = talk to + คน',
  'talk-to': 'พูดกับใคร = talk to + คน · พูดเรื่องอะไร = talk about + เรื่อง',
  'think-about': 'คิดเรื่องอะไร = think about + เรื่อง',
  'arrive-at': 'arrive at + สถานที่ (school, the airport) · arrive in + เมือง',
  'work-as': 'ทำงานเป็นอะไร = work as + อาชีพ',
  catch: 'ตามทันใคร = catch up with + คน'
}

/** Heads that are verbs, so "depends on" and "relied on" count too. */
const VERB_HEADS = new Set(
  `depend rely focus concentrate listen belong reply talk explain apply wait look search prepare pay ask care worry consist
  deal agree cope succeed participate believe invest contribute adapt lead graduate suffer benefit recover spend remind
  prevent protect thank subscribe unsubscribe arrive think work major catch`.split(/\s+/)
)

/** Verbs that take their object straight away. [verb, example] */
const NO_PREP_VERBS = [
  ['discuss', 'discuss the plan'],
  ['enter', 'enter the room'],
  ['marry', 'marry her'],
  ['reach', 'reach the top'],
  ['attend', 'attend a class'],
  ['contact', 'contact the teacher'],
  ['visit', 'visit my grandma'],
  ['call', 'call my mom'],
  ['answer', 'answer the question'],
  ['join', 'join a club'],
  ['mention', 'mention the problem'],
  ['describe', 'describe my hometown'],
  ['tell', 'tell me'],
  ['meet', 'meet my friends'],
  ['research', 'research the topic'],
  ['match', 'match the way I think'],
  ['face', 'face problems'],
  ['emphasize', 'emphasize the point'],
  ['emphasise', 'emphasise the point']
]

/** Verbs followed by V-ing. [verb, example] */
const ING_VERBS = [
  ['enjoy', 'I enjoy cooking.'],
  ['finish', 'I finished reading it.'],
  ['mind', 'Do you mind waiting?'],
  ['avoid', 'I avoid eating sugar.'],
  ['keep', 'Keep trying.'],
  ['suggest', 'I suggest going early.'],
  ['practise', 'I practise speaking every day.'],
  ['practice', 'I practice speaking every day.'],
  ['consider', 'I am considering moving.'],
  ['miss', 'I miss living there.'],
  ['imagine', 'Imagine living by the sea.'],
  ['recommend', 'I recommend visiting Chiang Mai.'],
  ['quit', 'He quit smoking.']
]

/** Verbs followed by to + verb. [verb, example] */
const TO_VERBS = [
  ['want', 'I want to travel.'],
  ['need', 'I need to study.'],
  ['decide', 'I decided to stay.'],
  ['plan', 'I plan to visit Japan.'],
  ['hope', 'I hope to pass.'],
  ['learn', 'I learned to swim.'],
  ['promise', 'I promised to help.'],
  ['refuse', 'She refused to go.'],
  ['manage', 'I managed to finish.'],
  ['choose', 'I chose to study here.'],
  ['expect', 'I expect to win.'],
  ['afford', 'I can’t afford to buy it.'],
  ['prefer', 'I prefer to stay home.'],
  ['try', 'I try to sleep early.'],
  ['forget', 'Don’t forget to call me.']
]

/** Nouns that never take -s. */
const NO_S_NOUNS = new Set(
  `information advice homework equipment furniture luggage baggage knowledge research evidence feedback traffic pollution
  stuff scenery software jewelry jewellery clothing music weather transportation vocabulary garbage rubbish accommodation
  money housework luck`.split(/\s+/)
)

const FIXED_PHRASES = [
  'on the other hand',
  'in my opinion',
  'for example',
  'in the future',
  'in the past',
  'at the moment',
  'at the same time',
  'in front of',
  'at least',
  'on foot',
  'by car',
  'by bus',
  'by train',
  'by plane',
  'by bike',
  'by motorbike',
  'apart from',
  'in my free time',
  'in my spare time',
  'at the end of',
  'at the age of'
]

const SHORT_ADJECTIVES = `big small cheap easy happy busy fast slow hot cold warm cool old young new long short tall high low large
  nice safe close near clean quiet loud rich poor strong weak hard soft healthy early late funny lucky heavy light dark
  bright simple smart great wide deep fresh calm sad fat thin pretty ugly tiny huge friendly`.split(/\s+/)
/** better, cheaper, bigger, easier … */
const isComparative = (word) =>
  ['better', 'worse', 'further', 'farther'].includes(word) ||
  SHORT_ADJECTIVES.some(
    (adjective) =>
      word === `${adjective}er` || word === `${adjective}r` || word === `${adjective.slice(0, -1)}ier` || word === `${adjective}${adjective.slice(-1)}er`
  )

const pairId = (head, prep) => `pair:${head}-${prep}`
const PAIR_BY_ID = new Map(PREP_PAIRS.map(([head, prep, example]) => [pairId(head, prep), { head, prep, example }]))
const NO_PREP_BY_VERB = new Map(NO_PREP_VERBS)
const ING_BY_VERB = new Map(ING_VERBS)
const TO_BY_VERB = new Map(TO_VERBS)

/**
 * The rule for an id, including word-by-word ids. Returns { id, ruleTh, example } or null.
 * `word` fills in rules built around one word (no-prep, uncountable).
 */
export const speakingMistakeRuleById = (id, word = '') => {
  const key = String(id || '')
  if (SPEAKING_MISTAKE_RULES[key]) return { id: key, ...SPEAKING_MISTAKE_RULES[key] }
  const [family, rest = ''] = key.split(':')
  if (family === 'pair' && PAIR_BY_ID.has(key)) {
    const { head, prep, example } = PAIR_BY_ID.get(key)
    const own = PAIR_TEXT[`${head}-${prep}`] || PAIR_TEXT[head]
    if (own) return { id: key, ruleTh: own, example }
    const shown = head === 'attention' ? 'pay attention' : head === 'forward' ? 'look forward' : head
    return { id: key, ruleTh: `${shown} ต้องตามด้วย ${prep} เสมอ`, example }
  }
  if (family === 'no-prep' && NO_PREP_BY_VERB.has(rest)) {
    const prep = word || 'to / about / with'
    return { id: key, ruleTh: `${rest} + สิ่งที่ตามมาได้เลย ไม่ต้องมี ${prep}`, example: NO_PREP_BY_VERB.get(rest) }
  }
  if (family === 'ing' && ING_BY_VERB.has(rest)) {
    return { id: key, ruleTh: `${rest} + V-ing (ไม่ใช่ to + กริยา)`, example: ING_BY_VERB.get(rest) }
  }
  if (family === 'to' && TO_BY_VERB.has(rest)) {
    return { id: key, ruleTh: `${rest} + to + กริยาช่อง 1`, example: TO_BY_VERB.get(rest) }
  }
  if (family === 'no-s' && NO_S_NOUNS.has(rest)) {
    return { id: key, ruleTh: `${rest} นับไม่ได้ ไม่เติม s และไม่มี a`, example: rest === 'money' ? 'a lot of money' : `a lot of ${rest} · some ${rest}` }
  }
  if (family === 'phrase' && FIXED_PHRASES.includes(rest)) {
    return { id: key, ruleTh: `พูดเป็นชุดเสมอ: ${rest}`, example: rest }
  }
  return null
}

// ── word helpers ─────────────────────────────────────────────────────────────────────────

const IRREGULAR_FORMS = {
  spend: ['spent'],
  pay: ['paid'],
  go: ['went', 'gone'],
  come: ['came'],
  make: ['made'],
  tell: ['told'],
  say: ['said'],
  keep: ['kept'],
  meet: ['met'],
  choose: ['chose', 'chosen'],
  forget: ['forgot', 'forgotten'],
  lead: ['led'],
  think: ['thought'],
  catch: ['caught'],
  deal: ['dealt'],
  learn: ['learnt'],
  quit: ['quit']
}

/** depend → depend, depends, depended, depending (and spent, went …). */
const formsOf = (base) => {
  const forms = new Set([base, `${base}s`, `${base}es`, `${base}ed`, `${base}d`, `${base}ing`])
  if (base.endsWith('e')) forms.add(`${base.slice(0, -1)}ing`)
  if (/[^aeiou]y$/.test(base)) {
    forms.add(`${base.slice(0, -1)}ies`)
    forms.add(`${base.slice(0, -1)}ied`)
  }
  if (/[^aeiou][aeiou][bdgmnprt]$/.test(base)) {
    forms.add(`${base}${base.slice(-1)}ed`)
    forms.add(`${base}${base.slice(-1)}ing`)
  }
  for (const form of IRREGULAR_FORMS[base] || []) forms.add(form)
  return forms
}
const FORMS_CACHE = new Map()
const isFormOf = (token, base) => {
  if (!FORMS_CACHE.has(base)) FORMS_CACHE.set(base, formsOf(base))
  return FORMS_CACHE.get(base).has(token)
}
/** The base verb in `list` that `token` is a form of, or ''. */
const baseIn = (token, list) => list.find((base) => isFormOf(token, base)) || ''

const isIng = (word) => /^[a-z]{2,}ing$/.test(word) && !['thing', 'nothing', 'something', 'anything', 'everything', 'morning', 'evening', 'during', 'king', 'ring', 'spring', 'building'].includes(word)
const stripIng = (word) => word.replace(/ing$/, '')
/** "going" ↔ "go", "making" ↔ "make", "running" ↔ "run". */
const isIngOf = (ing, base) =>
  isIng(ing) && base.length > 1 && [stripIng(ing), `${stripIng(ing)}e`, stripIng(ing).replace(/(.)\1$/, '$1')].includes(base)
/** "goes" / "went" / "going" / "gone" as a form of "go" (not "go" itself). */
const isBentFormOf = (bent, base) =>
  bent !== base && (isPluralOf(bent, base) || isPastOf(bent, base) || isIngOf(bent, base) || (IRREGULAR_FORMS[base] || []).includes(bent))

/** Index of the first place `sequence` appears in `tokens` (each item a word or a test). */
const findSeq = (tokens, sequence, from = 0) => {
  for (let index = from; index <= tokens.length - sequence.length; index += 1) {
    if (sequence.every((item, offset) => (typeof item === 'function' ? item(tokens[index + offset]) : tokens[index + offset] === item))) return index
  }
  return -1
}
const hasSeq = (tokens, sequence) => findSeq(tokens, sequence) >= 0
const countSeq = (tokens, sequence) => {
  let count = 0
  for (let index = findSeq(tokens, sequence); index >= 0; index = findSeq(tokens, sequence, index + 1)) count += 1
  return count
}

const FILLERS = new Set(['not', 'never', 'also', 'really', 'just', 'still', 'always', 'usually', 'even', 'only', 'often', 'sometimes', 'actually', 'probably'])
/** The word after position `index`, skipping not / never / also … */
const nextWord = (tokens, index) => {
  let cursor = index + 1
  while (cursor < tokens.length && FILLERS.has(tokens[cursor])) cursor += 1
  return tokens[cursor] || ''
}
/** For each place `isHead` matches in both texts (same count), the word that follows in each. */
const followingPairs = (o, c, isHead) => {
  const oIdx = o.map((word, index) => (isHead(word) ? index : -1)).filter((index) => index >= 0)
  const cIdx = c.map((word, index) => (isHead(word) ? index : -1)).filter((index) => index >= 0)
  if (!oIdx.length || oIdx.length !== cIdx.length) return []
  return oIdx.map((index, n) => ({ head: o[index], before: nextWord(o, index), after: nextWord(c, cIdx[n]) }))
}

const PREPOSITIONS = new Set(
  `about after at before by during for from in into of on onto over since through to toward towards under until upon with within without`.split(/\s+/)
)
const ING_PREPS = new Set(['in', 'at', 'about', 'by', 'for', 'before', 'after', 'without', 'of', 'with', 'from'])
const MODALS = new Set(['can', 'could', 'will', 'would', 'should', 'must', 'may', 'might', "can't", 'cannot', "won't", "couldn't", "wouldn't", "shouldn't", "mustn't"])
const DO_WORDS = new Set(['do', 'does', 'did', "don't", "doesn't", "didn't"])
const BE_WORDS = new Set(['is', 'am', 'are', 'was', 'were', 'be', 'been', 'being'])
const SINGULAR_SUBJECT_PRONOUNS = new Set(['he', 'she', 'it', 'this', 'that'])

const DAYS = new Set(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday', 'mondays', 'tuesdays', 'wednesdays', 'thursdays', 'fridays', 'saturdays', 'sundays', 'weekend', 'weekends', 'weekday', 'weekdays', 'birthday', 'holiday', 'holidays', 'christmas', 'songkran', 'valentine', "valentine's", 'day'])
const MONTHS_SEASONS = new Set(['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december', 'summer', 'winter', 'spring', 'autumn', 'fall', 'morning', 'afternoon', 'evening', 'past', 'future', 'year', 'month', 'century', 'season'])
const CLOCK_WORDS = new Set(['night', 'noon', 'midnight', 'midday', 'dawn', 'lunchtime', 'dinnertime', 'bedtime', "o'clock", 'am', 'pm'])
const SCREEN_WORDS = new Set(['internet', 'facebook', 'youtube', 'tiktok', 'instagram', 'line', 'twitter', 'x', 'tv', 'television', 'phone', 'smartphone', 'radio', 'website', 'online', 'netflix', 'social', 'app', 'computer', 'laptop', 'screen'])
const TIME_STARTERS = new Set(['last', 'next', 'this', 'that', 'every', 'these'])
const TIME_UNITS = new Set(['day', 'days', 'week', 'weeks', 'month', 'months', 'year', 'years', 'weekend', 'weekends', 'morning', 'evening', 'night', 'time', 'summer', 'winter', 'semester', 'term', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday', 'holiday', 'holidays'])
const NO_PREP_TIME_WORDS = new Set(['nowadays', 'today', 'tonight', 'yesterday', 'tomorrow'])
const NO_PREP_PLACE_WORDS = new Set(['home', 'abroad', 'overseas', 'downtown', 'upstairs', 'downstairs', 'there', 'here', 'everywhere', 'somewhere', 'anywhere'])
const GO_VERBS = ['go', 'come', 'travel', 'move', 'return', 'walk', 'drive', 'fly']
const FEELINGS = ['bor', 'interest', 'excit', 'tir', 'confus', 'surpris', 'amaz', 'relax', 'satisfi', 'satisfy', 'embarrass', 'frighten', 'worr', 'disappoint', 'annoy', 'amus', 'shock', 'exhaust', 'fascinat', 'terrify', 'terrifi', 'overwhelm', 'depress', 'frustrat', 'motivat', 'inspir']

/** Skip "the" / "my" … so "in the morning" reads as "in morning". */
const DETS = new Set(['the', 'a', 'an', 'my', 'your', 'his', 'her', 'our', 'their', 'its', 'this', 'that'])
const wordAfterPrep = (tokens, index) => {
  let cursor = index + 1
  while (cursor < tokens.length && DETS.has(tokens[cursor])) cursor += 1
  return tokens[cursor] || ''
}

// ── the specific detectors, in order: the first one that fits wins ─────────────────────

const DETECTORS = [
  // because / because of
  ({ o, c }) => (countSeq(o, ['because', 'of']) !== countSeq(c, ['because', 'of']) ? 'because-of' : null),

  // every people → all people / everyone; every days → every day
  ({ o, c, removed }) => {
    if (!o.includes('every')) return null
    if (removed.includes('every') || (removed.includes('people') && c.includes('everyone'))) return 'every-all'
    const pairs = followingPairs(o, c, (word) => word === 'every')
    return pairs.some(({ before, after }) => isPluralOf(before, after) || before === 'people') ? 'every-all' : null
  },

  // one of my favorite place → places
  ({ o, c }) => {
    const index = findSeq(o, ['one', 'of'])
    if (index < 0 || !hasSeq(c, ['one', 'of'])) return null
    const window = o.slice(index + 2, index + 6)
    const cIndex = findSeq(c, ['one', 'of'])
    const cWindow = c.slice(cIndex + 2, cIndex + 6)
    return window.some((word) => cWindow.some((fixed) => isPluralOf(fixed, word))) ? 'one-of-plural' : null
  },

  // although … but / because … so
  ({ o, removed }) => {
    const hasAlthough = o.includes('although') || o.includes('though')
    if (hasAlthough && o.includes('but') && (removed.includes('but') || removed.includes('although') || removed.includes('though'))) return 'although-but'
    const CLAUSE_START = new Set(['i', 'we', 'they', 'he', 'she', 'it', 'you', 'my', 'the', 'people', 'this', 'that', 'there'])
    const starter = ['because', 'since'].find((word) => o.includes(word))
    if (starter && (removed.includes('so') || removed.includes(starter))) {
      const soClause = o.some((word, index) => word === 'so' && index > o.indexOf(starter) && CLAUSE_START.has(o[index + 1] || ''))
      if (soClause || (removed.includes('so') && hasSeq(o, ['so', starter]))) return 'because-so'
    }
    if (o.includes('but') && o.includes('however') && (removed.includes('but') || removed.includes('however'))) return 'but-however'
    return null
  },

  // even I was not good → even though I was not good; even if → even though
  ({ o, added }) => (added.includes('though') && o.includes('even') && !hasSeq(o, ['even', 'though']) ? 'even-though' : null),

  // as YouTube or Netflix → such as YouTube or Netflix
  ({ o, c, removed }) =>
    countSeq(c, ['such', 'as']) > countSeq(o, ['such', 'as']) || (removed.includes('such') && hasSeq(c, ['for', 'example'])) ? 'such-as' : null,

  // working or exercise → working or exercising; and brush my teeth → and brushing my teeth
  ({ o, c }) => {
    const LINKS = new Set(['and', 'or'])
    const SKIP = new Set(['just', 'also', 'then', 'even'])
    const around = (tokens, index) => {
      let after = index + 1
      while (SKIP.has(tokens[after])) after += 1
      return [tokens[index - 1] || '', tokens[after] || '']
    }
    const oLinks = o.map((word, index) => (LINKS.has(word) ? index : -1)).filter((index) => index >= 0)
    const cLinks = c.map((word, index) => (LINKS.has(word) ? index : -1)).filter((index) => index >= 0)
    if (!oLinks.length || oLinks.length !== cLinks.length) return null
    const swapped = (left, right) => left !== right && (isIngOf(left, right) || isIngOf(right, left) || isPluralOf(left, right) || isPluralOf(right, left))
    for (let n = 0; n < oLinks.length; n += 1) {
      const [oBefore, oAfter] = around(o, oLinks[n])
      const [cBefore, cAfter] = around(c, cLinks[n])
      if ((swapped(oAfter, cAfter) && (isIng(cAfter) || isIng(oAfter))) || (swapped(oBefore, cBefore) && cAfter === oAfter)) return 'parallel'
    }
    return null
  },

  // the only one gave me advice → the only one who gave me advice
  ({ o, added }) => (['who', 'which'].some((word) => added.includes(word) && !o.includes(word)) ? 'who-which' : null),

  // In my city have many temples → There are many temples
  ({ c, removed, added }) => {
    const thereBe = hasSeq(c, ['there', (word) => BE_WORDS.has(word) || word === "there's"]) || c.includes("there's")
    const swappedSubject = (removed.includes('they') || removed.includes('it')) && added.includes('there')
    if (thereBe && (swappedSubject || ((removed.includes('have') || removed.includes('has')) && (added.includes('there') || added.includes("there's") || added.some((word) => BE_WORDS.has(word)))))) {
      return 'there-is-have'
    }
    return null
  },

  // there is many → there are many
  ({ o, c }) => {
    const oIs = countSeq(o, ['there', 'is']) + countSeq(o, ['there', 'was']) + o.filter((word) => word === "there's").length
    const cIs = countSeq(c, ['there', 'is']) + countSeq(c, ['there', 'was']) + c.filter((word) => word === "there's").length
    const oAre = countSeq(o, ['there', 'are']) + countSeq(o, ['there', 'were'])
    const cAre = countSeq(c, ['there', 'are']) + countSeq(c, ['there', 'were'])
    return oIs !== cIs && oAre !== cAre ? 'there-are' : null
  },

  // teachers still be a role model → teachers are still role models
  ({ o, added, removed }) => {
    if (!removed.includes('be') || added.includes('be')) return null
    const index = o.indexOf('be')
    let before = index - 1
    while (before >= 0 && FILLERS.has(o[before])) before -= 1
    const helper = o[before] || ''
    if (!helper || MODALS.has(helper) || DO_WORDS.has(helper) || ['to', 'will', 'not', 'gonna', 'must', 'can'].includes(helper)) return null
    if (added.some((word) => ['are', 'were'].includes(word))) return 'verb-no-s'
    if (added.some((word) => ['is', 'was'].includes(word))) return 'verb-s'
    return null
  },

  // peoples → people; a people → a person
  ({ removed, added }) => (removed.includes('peoples') || (removed.includes('people') && added.includes('person')) ? 'people' : null),

  // many money → much money
  ({ removed, added }) => ((removed.includes('many') && added.includes('much')) || (removed.includes('much') && added.includes('many')) ? 'many-much' : null),

  // lot of → a lot of
  ({ o, c }) => (hasSeq(c, ['a', 'lot']) && countSeq(c, ['a', 'lot']) > countSeq(o, ['a', 'lot']) && o.includes('lot') ? 'a-lot-of' : null),

  // most of people → most people
  ({ o, c, removed, added }) => {
    if ((removed.includes('of') && hasSeq(o, ['most', 'of']) && !hasSeq(c, ['most', 'of'])) || (added.includes('of') && hasSeq(c, ['most', 'of']) && !hasSeq(o, ['most', 'of']))) return 'most-of'
    return null
  },

  // almost people → most people / almost all people
  ({ o, removed, added }) => (o.includes('almost') && (removed.includes('almost') || added.includes('all') || added.includes('every')) ? 'almost' : null),

  // I very like it → I really like it
  ({ o, removed }) => (hasSeq(o, ['very', (word) => /^(like|likes|liked|love|loves|loved|enjoy|enjoys|enjoyed|want|wants)$/.test(word)]) && removed.includes('very') ? 'very-like' : null),

  // say me → tell me
  ({ removed, added }) => {
    const says = (list) => list.some((word) => /^(say|says|said|saying)$/.test(word))
    const tells = (list) => list.some((word) => /^(tell|tells|told|telling)$/.test(word))
    return (says(removed) && tells(added)) || (tells(removed) && says(added)) ? 'tell-say' : null
  },

  // ask for my parents to … → ask my parents to …
  ({ o, removed }) => (removed.includes('for') && hasSeq(o, [(word) => /^(ask|asks|asked|asking)$/.test(word), 'for', (word) => DETS.has(word) || ['me', 'him', 'them', 'us', 'people', 'someone'].includes(word)]) ? 'ask-someone' : null),

  // makes me to feel → makes me feel
  ({ o, removed }) => {
    if (!removed.includes('to')) return null
    const index = o.findIndex((word, i) => /^(make|makes|made|making|let|lets|letting)$/.test(word) && (o[i + 2] === 'to' || o[i + 3] === 'to'))
    return index >= 0 ? 'make-let' : null
  },

  // go to shopping → go shopping
  ({ o, c, removed }) => {
    const isGo = (word) => /^(go|goes|went|going|gone)$/.test(word)
    return (removed.includes('to') || removed.includes('for')) && hasSeq(o, [isGo, (word) => word === 'to' || word === 'for', isIng]) && hasSeq(c, [isGo, isIng]) ? 'go-ing' : null
  },

  // spend all day to read → spend all day reading
  ({ o, c, added }) => {
    const spendAt = c.findIndex((word) => isFormOf(word, 'spend'))
    if (spendAt < 0 || !added.some(isIng)) return null
    const ingAt = c.findIndex((word, index) => index > spendAt && index <= spendAt + 5 && isIng(word))
    if (ingAt < 0) return null
    return o.some((word) => isFormOf(word, 'spend')) && !o.includes(c[ingAt]) ? 'spend-ing' : null
  },

  // look forward to see → look forward to seeing
  ({ o, c }) => {
    const oIndex = findSeq(o, ['forward', 'to'])
    const cIndex = findSeq(c, ['forward', 'to'])
    return oIndex >= 0 && cIndex >= 0 && !isIng(o[oIndex + 2] || '') && isIng(c[cIndex + 2] || '') ? 'forward-to-ing' : null
  },

  // enjoy to play → enjoy playing
  ({ o, c, added }) => {
    if (!added.some(isIng)) return null
    for (const [verb] of ING_VERBS) {
      const cIndex = c.findIndex((word) => isFormOf(word, verb))
      if (cIndex < 0 || !isIng(nextWord(c, cIndex))) continue
      const oIndex = o.findIndex((word) => isFormOf(word, verb))
      if (oIndex >= 0 && !isIng(nextWord(o, oIndex))) return `ing:${verb}`
    }
    return null
  },

  // I want go → I want to go
  ({ o, c }) => {
    for (const [verb] of TO_VERBS) {
      const cIndex = c.findIndex((word) => isFormOf(word, verb) && !isIng(word))
      if (cIndex < 0 || nextWord(c, cIndex) !== 'to') continue
      const oIndex = o.findIndex((word) => isFormOf(word, verb) && !isIng(word))
      if (oIndex >= 0 && nextWord(o, oIndex) !== 'to' && nextWord(o, oIndex)) return `to:${verb}`
    }
    return null
  },

  // good at cook → good at cooking; interested in to learn → interested in learning
  ({ o, c, added }) => {
    if (!added.some(isIng)) return null
    for (let index = 0; index < c.length - 1; index += 1) {
      if (!ING_PREPS.has(c[index]) || !isIng(c[index + 1])) continue
      const ing = c[index + 1]
      const base = [stripIng(ing), `${stripIng(ing)}e`, stripIng(ing).replace(/(.)\1$/, '$1')]
      const oIndex = o.findIndex(
        (word, i) => word === c[index] && (o[i + 1] === 'to' || base.some((verb) => o[i + 1] === verb || isBentFormOf(o[i + 1] || '', verb)))
      )
      if (oIndex >= 0) return 'prep-ing'
    }
    return null
  },

  // can goes / can went / can to go → can go
  ({ o, c }) => {
    for (const { before, after } of followingPairs(o, c, (word) => MODALS.has(word))) {
      if (before === after) continue
      if (before === 'to' || isBentFormOf(before, after)) return 'modal-v1'
    }
    return null
  },

  // didn't went → didn't go
  ({ o, c }) => {
    for (const { before, after } of followingPairs(o, c, (word) => DO_WORDS.has(word))) {
      if (before !== after && isBentFormOf(before, after)) return 'did-v1'
    }
    return null
  },

  // to went → to go
  ({ o, c }) => {
    for (const { before, after } of followingPairs(o, c, (word) => word === 'to')) {
      if (before === after || isIng(after)) continue
      if (isPastOf(before, after) || isIngOf(before, after) || (IRREGULAR_FORMS[after] || []).includes(before)) return 'to-v1'
    }
    return null
  },

  // I use to play → I used to play
  ({ removed, added, c }) => (removed.includes('use') && added.includes('used') && hasSeq(c, ['used', 'to']) ? 'used-to' : null),

  // I interest in music → I am interested in music
  ({ o, c, added }) => {
    if (!added.some((word) => BE_WORDS.has(word))) return null
    const index = c.findIndex(
      (word, i) => BE_WORDS.has(word) && /ed$/.test(c[i + 1] || '') && FEELINGS.some((feeling) => (c[i + 1] || '').startsWith(feeling))
    )
    if (index < 0) return null
    const feeling = c[index + 1]
    const stems = [feeling.slice(0, -2), feeling.slice(0, -1), feeling.replace(/ied$/, 'y')]
    return !o.includes(feeling) && o.some((word) => stems.includes(word)) ? 'feel-ed' : null
  },

  // I born → I was born; it call → it is called
  ({ o, c, added }) => {
    if (!added.some((word) => BE_WORDS.has(word))) return null
    const bornNow = hasSeq(c, [(word) => BE_WORDS.has(word), 'born'])
    if (bornNow && !hasSeq(o, [(word) => BE_WORDS.has(word), 'born'])) return 'born'
    const isFeeling = (word) => FEELINGS.some((feeling) => word.startsWith(feeling)) || ['married', 'used', 'tired'].includes(word)
    const passive = c.findIndex(
      (word, index) => BE_WORDS.has(word) && index < c.length - 1 && looksParticiple(c[index + 1]) && !isFeeling(c[index + 1]) && !o.includes(c[index + 1])
    )
    if (passive >= 0) return 'passive'
    return null
  },

  // since 3 years → for 3 years
  ({ c, removed, added }) => {
    if ((removed.includes('since') && added.includes('for')) || (removed.includes('for') && added.includes('since'))) return 'since-for-time'
    if (!added.includes('for') || removed.includes('for')) return null
    const ABOUT = new Set(['about', 'around', 'almost', 'over', 'nearly', 'more', 'than', 'a', 'many', 'several', 'few', 'the', 'past', 'last'])
    const NUMBER = /^(\d+|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|a|many|several|few)$/
    const UNITS = new Set(['minute', 'minutes', 'hour', 'hours', 'day', 'days', 'week', 'weeks', 'month', 'months', 'year', 'years', 'decade', 'decades', 'while', 'time'])
    return c.some((word, index) => word === 'for' && c.slice(index + 1, index + 5).some((next) => UNITS.has(next)) && c.slice(index + 1, index + 4).some((next) => NUMBER.test(next) || ABOUT.has(next)))
      ? 'since-for-time'
      : null
  },

  // time for do → time to do; for me for relaxing → for me to relax
  ({ o, c }) => {
    for (let index = 0; index < o.length - 1; index += 1) {
      if (o[index] !== 'for') continue
      const verb = o[index + 1]
      const hit = c.findIndex((word, i) => word === 'to' && (c[i + 1] === verb || isIngOf(verb, c[i + 1] || '')))
      if (hit >= 0 && !isIng(c[hit + 1] || '') && (DO_WORDS.has(verb) || isIngOf(verb, c[hit + 1] || '') || !DETS.has(verb))) {
        if (c[hit + 1] === verb && (DETS.has(verb) || PREPOSITIONS.has(verb) || /s$/.test(verb))) continue
        return 'for-to'
      }
    }
    return null
  },

  // I have not many opportunities → I do not have many opportunities
  ({ o, c, added }) => {
    const NEG_DO = new Set(["don't", "doesn't", "didn't"])
    const addsDo = added.some((word) => NEG_DO.has(word)) || (added.some((word) => ['do', 'does', 'did'].includes(word)) && hasSeq(c, [(word) => ['do', 'does', 'did'].includes(word), 'not']))
    return addsDo && (o.includes('not') || o.some((word) => /n't$/.test(word))) ? 'do-not' : null
  },

  // famous in → famous for; listen music → listen to music; spend money for → spend money on
  ({ o, c, added }) => {
    if (!added.some((word) => PREPOSITIONS.has(word) || word === 'as')) return null
    for (const [head, prep] of PREP_PAIRS) {
      if (!added.includes(prep)) continue
      const matches = VERB_HEADS.has(head) ? (word) => isFormOf(word || '', head) : (word) => word === head
      if (!o.some(matches)) continue
      if (GAP_PAIRS.has(head)) {
        // The little word comes a few words later: "spend money on", "reminds me of".
        const near = (tokens) => tokens.some((word, index) => matches(word) && tokens.slice(index + 1, index + 7).includes(prep))
        if (near(c) && !near(o)) return pairId(head, prep)
        continue
      }
      const cHas = countSeq(c, [matches, prep])
      if (cHas && countSeq(o, [matches, prep]) < cHas) return pairId(head, prep)
    }
    return null
  },

  // discuss about → discuss; go to home → go home; in last year → last year
  ({ o, c, removed }) => {
    const removedPreps = removed.filter((word) => PREPOSITIONS.has(word))
    if (!removedPreps.length) return null
    for (let index = 0; index < o.length - 1; index += 1) {
      const prep = o[index]
      if (!removedPreps.includes(prep)) continue
      const next = o[index + 1]
      if (NO_PREP_TIME_WORDS.has(next) || (TIME_STARTERS.has(next) && o.slice(index + 2, index + 4).some((word) => TIME_UNITS.has(word)))) {
        if (!hasSeq(c, [prep, next])) return 'no-prep-time'
      }
      if (NO_PREP_PLACE_WORDS.has(next) && !hasSeq(c, [prep, next])) return 'no-prep-place'
      const verb = baseIn(o[index - 1] || '', NO_PREP_VERBS.map(([base]) => base))
      if (verb && !hasSeq(c, [o[index - 1], prep]) && c.includes(o[index - 1])) return `no-prep:${verb}|${prep}`
    }
    return null
  },

  // go Bangkok → go to Bangkok
  ({ o, c, added }) => {
    if (!added.includes('to')) return null
    const index = c.findIndex((word, i) => baseIn(word, GO_VERBS) && c[i + 1] === 'to' && !NO_PREP_PLACE_WORDS.has(c[i + 2] || ''))
    if (index < 0) return null
    return o.includes(c[index]) && !hasSeq(o, [c[index], 'to']) && !isIng(c[index + 2] || '') ? 'go-to-place' : null
  },

  // in the other hand → on the other hand
  ({ o, c }) => {
    for (const phrase of FIXED_PHRASES) {
      const parts = phrase.split(' ')
      if (countSeq(c, parts) <= countSeq(o, parts)) continue
      // The learner said the phrase with one word wrong (or missing).
      const oneWrong = o.some((_, start) => {
        const window = o.slice(start, start + parts.length)
        return window.length === parts.length && window.filter((word, index) => word === parts[index]).length === parts.length - 1
      })
      const oneMissing = parts.some((_, skip) => hasSeq(o, parts.filter((__, index) => index !== skip)))
      if (oneWrong || oneMissing) return `phrase:${phrase}`
    }
    return null
  },

  // in Monday → on Monday; in the internet → on the internet; at 2020 → in 2020
  ({ c, removed, added }) => {
    const swapped = removed.some((word) => ['in', 'on', 'at', 'during'].includes(word)) && added.some((word) => ['in', 'on', 'at'].includes(word))
    if (!swapped) return null
    for (let index = 0; index < c.length; index += 1) {
      const prep = c[index]
      if (!added.includes(prep) || !['in', 'on', 'at'].includes(prep)) continue
      const next = wordAfterPrep(c, index)
      const soon = c.slice(index + 1, index + 4).map((word) => word.replace(/s$/, ''))
      if (prep === 'on' && (DAYS.has(next) || soon.some((word) => DAYS.has(word)))) return 'on-day'
      if (prep === 'on' && SCREEN_WORDS.has(next)) return 'on-internet'
      if (prep === 'in' && (MONTHS_SEASONS.has(next) || /^(1[89]|20)\d\d$/.test(next))) return 'in-month'
      if (prep === 'at' && (CLOCK_WORDS.has(next) || /^\d{1,2}$/.test(next) || /^\d{1,2}(am|pm)$/.test(next))) return 'at-time'
      if (prep === 'in') return 'in-place'
      if (prep === 'at') return 'at-place'
    }
    return null
  },

  // I am boring → I am bored
  ({ removed, added }) => {
    for (const before of removed) {
      for (const after of added) {
        const swap = (before.endsWith('ed') && after.endsWith('ing')) || (before.endsWith('ing') && after.endsWith('ed'))
        if (!swap) continue
        const stemOf = (word) => word.replace(/(ed|ing)$/, '').replace(/i$/, 'y')
        if (stemOf(before) === stemOf(after) && FEELINGS.some((feeling) => before.startsWith(feeling))) return 'ed-ing'
      }
    }
    return null
  },

  // speak fluent → speak fluently; do it good → do it well
  ({ removed, added }) => {
    if (removed.includes('good') && added.includes('well')) return 'adverb-ly'
    // friend → friendly, day → daily are new adjectives, not "how".
    const LY_ADJECTIVES = new Set(['friendly', 'lovely', 'costly', 'daily', 'weekly', 'monthly', 'yearly', 'likely', 'lively', 'lonely', 'timely', 'orderly', 'elderly', 'early', 'only', 'ugly', 'silly', 'family'])
    const toLy = (before, after) =>
      !LY_ADJECTIVES.has(after) && (after === `${before}ly` || after === `${before.replace(/y$/, '')}ily` || after === `${before.replace(/le$/, '')}ly`)
    return removed.some((before) => added.some((after) => toLy(before, after))) ? 'adverb-ly' : null
  },

  // more better → better; more cheap → cheaper
  ({ o, removed, added }) => {
    if (removed.includes('more') && (hasSeq(o, ['more', isComparative]) || added.some(isComparative))) return 'more-er'
    // "expensiver" → "more expensive"
    if (added.includes('more') && removed.some((word) => /er$/.test(word) && (added.includes(word.slice(0, -2)) || added.includes(word.slice(0, -1))))) return 'more-er'
    if (added.includes('more') && o.includes('than') && !o.includes('more')) return 'more-er'
    return null
  },

  // the most hardest → the hardest
  ({ o, removed }) => (removed.includes('most') && hasSeq(o, ['most', (word) => /[^e]est$/.test(word) || ['best', 'worst'].includes(word)]) ? 'most-est' : null),

  // most beautiful → the most beautiful
  ({ c, removed, added }) => {
    if (removed.includes('more') && added.includes('most')) return 'the-most'
    if (!added.includes('the')) return null
    const index = c.findIndex((word, i) => word === 'the' && /^(most|best|worst|biggest|largest|oldest|greatest|highest|cheapest|easiest|happiest|nicest)$/.test(c[i + 1] || ''))
    return index >= 0 ? 'the-most' : null
  },

  // Italy language → Italian language; It's really benefit → beneficial
  ({ o, c, removed, added }) => {
    const ADJ_END = /(an|ian|ive|ic|ical|ous|al|ful|able|ible|ent|ant|ed|y|ish|ese)$/
    const BEFORE_ADJ = new Set([...BE_WORDS, "it's", "i'm", 'really', 'very', 'so', 'quite', 'more', 'too'])
    const prefix = (left, right) => {
      let index = 0
      while (index < left.length && index < right.length && left[index] === right[index]) index += 1
      return index
    }
    for (const adjective of added) {
      if (!ADJ_END.test(adjective)) continue
      const comparativeOf = (word) => ['r', 'er', 'st', 'est'].some((end) => word === `${adjective}${end}`)
      const from = removed.find(
        (word) => word !== adjective && prefix(word, adjective) >= 4 && !isPluralOf(adjective, word) && !isPastOf(adjective, word) && !comparativeOf(word)
      )
      if (!from) continue
      const at = c.indexOf(adjective)
      const nextSame = c[at + 1] && o[o.indexOf(from) + 1] === c[at + 1]
      if (nextSame || BEFORE_ADJ.has(c[at - 1] || '')) return 'adjective-form'
    }
    return null
  },

  // that closes → those clothes
  ({ removed, added }) => {
    const one = ['this', 'that']
    const many = ['these', 'those']
    return (removed.some((word) => one.includes(word)) && added.some((word) => many.includes(word))) ||
      (removed.some((word) => many.includes(word)) && added.some((word) => one.includes(word)))
      ? 'this-these'
      : null
  },

  // a apple → an apple
  ({ removed, added }) => ((removed.includes('a') && added.includes('an')) || (removed.includes('an') && added.includes('a')) ? 'a-an-sound' : null),

  // informations → information
  ({ removed, added }) => {
    for (const word of removed) {
      const bare = word.replace(/s$/, '')
      if (word !== bare && NO_S_NOUNS.has(bare) && added.includes(bare)) return `no-s:${bare}`
    }
    return null
  },

  // my mother, he → she
  ({ removed, added }) => {
    const male = new Set(['he', 'him', 'his', 'himself'])
    const female = new Set(['she', 'her', 'hers', 'herself'])
    const swaps = (from, to) => removed.some((word) => from.has(word)) && added.some((word) => to.has(word))
    if (swaps(male, female) || swaps(female, male)) return 'he-she'
    const one = new Set(['it', 'its', 'itself'])
    const many = new Set(['they', 'them', 'their', 'themselves'])
    if (swaps(one, many) || swaps(many, one)) return 'it-they'
    return null
  }
]

// ── rules that need the pattern (direction of the change) ──────────────────────────────

const subjectVerbRule = ({ o, removed, added }) => {
  // "teachers still be" → "teachers are": the verb tells the direction, not "role models".
  const PLURAL_VERBS = ['are', 'were', 'have', 'do', "don't", "aren't", "weren't", "haven't"]
  const SINGULAR_VERBS = ['is', 'was', 'has', 'does', "doesn't", "isn't", "wasn't", "hasn't"]
  if (removed.includes('be') || removed.includes('am')) {
    if (added.some((word) => PLURAL_VERBS.includes(word))) return 'verb-no-s'
    if (added.some((word) => SINGULAR_VERBS.includes(word))) return 'verb-s'
  }
  const SINGULAR_TO_PLURAL = { is: 'are', was: 'were', has: 'have', does: 'do', "doesn't": "don't", "isn't": "aren't", "wasn't": "weren't", "hasn't": "haven't" }
  for (const [singular, plural] of Object.entries(SINGULAR_TO_PLURAL)) {
    if (removed.includes(singular) && added.includes(plural)) return 'verb-no-s'
    if (removed.includes(plural) && added.includes(singular)) return 'verb-s'
  }
  if (removed.some((before) => added.some((after) => isPluralOf(before, after)))) return 'verb-no-s'
  if (removed.some((before) => added.some((after) => isPluralOf(after, before)))) return 'verb-s'
  return o.some((word) => SINGULAR_SUBJECT_PRONOUNS.has(word)) ? 'verb-s' : null
}

const PATTERN_RULES = {
  'subject-verb': subjectVerbRule,
  'extra-be': () => 'be-plus-verb',
  'missing-be': () => 'be-adjective',
  'missing-it': ({ c, added }) => {
    // "It is easy" (start of the sentence) needs a subject; "my mom gave it" needs an object.
    const JOINERS = new Set(['and', 'but', 'so', 'because', 'when', 'if', 'that', 'then', 'also', 'or', 'think', 'because'])
    const SUBJECT_ONLY = new Set(['i', 'they', 'he', 'she', 'we', 'there', "it's", "i'm", "there's", "they're"])
    // After an object "it" comes the end, a little word or "really": "I find it really useful".
    const OBJECT_FOLLOWERS = new Set([...PREPOSITIONS, 'really', 'very', 'so', 'too', 'a', 'lot', 'every', 'again', 'more', 'much', 'because', 'and', 'but', 'when', 'if', 'that', 'now', 'today', 'there', 'here', 'up', 'down', 'out', 'back', 'off', 'or', 'quite', 'also', 'all', 'yet', 'anymore'])
    for (const word of added) {
      if (SUBJECT_ONLY.has(word)) return 'need-subject'
      if (word !== 'it') continue
      const index = c.indexOf('it')
      const next = c[index + 1] || ''
      if (index === 0 || JOINERS.has(c[index - 1]) || BE_WORDS.has(next) || MODALS.has(next) || (next && !OBJECT_FOLLOWERS.has(next))) return 'need-subject'
    }
    return 'need-object'
  },
  'past-simple': () => 'past-story',
  'present-perfect': ({ o, c }) => (o.includes('since') || o.includes('for') || c.includes('since') || c.includes('for') ? 'since-for-perfect' : 'have-v3'),
  'tense-now': ({ o, removed, added }) => ((removed.includes('will') && added.includes('would')) || (o.includes('if') && added.includes('would')) ? 'if-would' : 'present-habit'),
  'a-an-missing': () => 'a-an-missing',
  'the-missing': () => 'the-missing',
  'the-extra': () => 'the-extra',
  'a-an-extra': () => 'a-an-extra',
  'plural-quantity': () => 'plural-after-many',
  'plural-general': () => 'plural-general',
  'uncountable-s': ({ o, removed, added }) => {
    const extra = removed.find((word) => added.some((bare) => isPluralOf(word, bare)))
    if (!extra) return removed.some((word) => /s$/.test(word) && UNCOUNTABLE.has(word.replace(/s$/, ''))) ? 'uncountable' : null
    const before = o.slice(Math.max(0, o.indexOf(extra) - 3), o.indexOf(extra))
    if (before.some((word) => ['each', 'every', 'a', 'an', 'one', 'this', 'that', 'another'].includes(word))) return 'singular-after-each'
    return UNCOUNTABLE.has(added.find((bare) => isPluralOf(extra, bare))) ? 'uncountable' : 'extra-s'
  },
  'ing-or-to': ({ c, added }) => {
    const AFTER = new Set(['like', 'likes', 'love', 'loves', 'hate', 'enjoy', 'enjoys', 'while', 'before', 'after', 'by', 'about', 'without', 'when'])
    return c.some((word, index) => isIng(word) && added.includes(word) && AFTER.has(c[index - 1] || '')) ? 'ing-after' : null
  }
}

/**
 * The one rule that explains this mistake, or null (then the card keeps the grader's reason).
 * Takes the stored mistake as-is: { originalText, correctedText, errorType, errorTypeThai, pattern }.
 * Returns { id, ruleTh, example }.
 */
export const matchSpeakingMistakeRule = (mistake) => {
  const originalText = cleanSpeechTranscript(String(mistake?.originalText || ''))
  const correctedText = cleanSpeechTranscript(String(mistake?.correctedText || ''))
  if (!originalText || !correctedText) return null
  // Spelling, full stops and misheard words are the machine's, never the learner's.
  if (!classifySpeakingMistake({ errorType: mistake?.errorType, errorTypeThai: mistake?.errorTypeThai, originalText, correctedText })) return null
  const pattern = mistake?.pattern || tagSpeakingMistakePattern(mistake || {})
  // "every every month", "I I came": the learner's stutter is not a grammar change.
  const o = words(originalText).filter((word, index, list) => word !== list[index - 1])
  const c = words(correctedText)
  const { removed, added } = diffWords(o.join(' '), c.join(' '))
  if (!removed.length && !added.length) return null
  const context = { o, c, removed, added, pattern }
  for (const detect of DETECTORS) {
    const hit = detect(context)
    if (!hit) continue
    const [id, word] = hit.split('|')
    const rule = speakingMistakeRuleById(id, word)
    if (rule) return rule
  }
  const fromPattern = PATTERN_RULES[pattern]?.(context)
  return fromPattern ? speakingMistakeRuleById(fromPattern) : null
}
