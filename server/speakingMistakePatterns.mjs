// The 10 mistake types (split into 25 exact patterns) a student can "repeat" in Speaking.
//
// The grader already gives every grammar mistake one coarse type (article, plural, tense …, see
// speakingMistakeQuality.mjs). That is too broad to coach from: "article" mixes "forgot a" with
// "too many the". This file splits each coarse type into the patterns we actually saw in the
// Dec 2026 review of 103 reports / 828 mistakes, using only the wrong-vs-fixed words. No AI
// call, so it can tag new reports for free and re-tag old ones the same way.
//
// Pure functions only — tested by scripts/validate-speaking-mistakes.ts.

import { classifySpeakingMistake, cleanSpeechTranscript, diffWords } from './speakingMistakeQuality.mjs'

/**
 * The fixed list. Order = the order a student sees them in when counts tie.
 * cue: 2–3 word reminder chip · label: short Thai-first name · tipTh: one-line "how to avoid it" · wrong/right: one example.
 */
export const SPEAKING_MISTAKE_PATTERNS = {
  'a-an-missing': {
    cue: 'a / an',
    type: 'article',
    label: 'ลืม a / an',
    tipTh: 'ของชิ้นเดียวที่นับได้ ต้องมี a / an นำหน้าเสมอ',
    wrong: 'When I was child, I lived in Bangkok.',
    right: 'When I was a child, I lived in Bangkok.'
  },
  'the-missing': {
    cue: 'the',
    type: 'article',
    label: 'ลืม the',
    tipTh: 'ถ้ารู้กันว่าหมายถึงอันไหน (พูดถึงไปแล้ว หรือมีอันเดียว) ต้องใช้ the',
    wrong: 'As for restaurant itself, it is very cosy.',
    right: 'As for the restaurant itself, it is very cosy.'
  },
  'the-extra': {
    cue: 'the เกิน',
    type: 'article',
    label: 'ใส่ the เกิน',
    tipTh: 'พูดแบบทั่วไป: คำนามนับไม่ได้ → ไม่มี s ไม่มี the (I love drinking water) · ชื่อแอป ชื่อภาษา ก็ไม่ต้องมี the',
    wrong: 'I use the YouTube to learn the English.',
    right: 'I use YouTube to learn English.'
  },
  'a-an-extra': {
    cue: 'a เกิน',
    type: 'article',
    label: 'ใส่ a / an เกิน',
    tipTh: 'a / an ใช้กับของชิ้นเดียวเท่านั้น ห้ามใช้กับพหูพจน์หรือคำนามนับไม่ได้',
    wrong: 'I like to buy a clothes and a healthy food.',
    right: 'I like to buy clothes and healthy food.'
  },
  'plural-quantity': {
    cue: '-s หลัง many',
    type: 'plural',
    label: 'ลืม -s หลัง one of / many / a lot of',
    tipTh: 'หลัง one of my / many / a lot of / some / these / ตัวเลข คำนามนับได้ต้องเติม -s เสมอ',
    wrong: 'It is one of my favourite place and it has a lot of restaurant.',
    right: 'It is one of my favourite places and it has a lot of restaurants.'
  },
  'plural-general': {
    cue: '-s',
    type: 'plural',
    label: 'ลืม -s เวลาพูดถึงหลายอัน',
    tipTh: 'พูดแบบทั่วไป: คำนามนับได้ → เติม s ไม่มี the (I love animals) · ของหลายชิ้นก็ใช้พหูพจน์ (students, smartphones)',
    wrong: 'Student should use smartphone carefully.',
    right: 'Students should use smartphones carefully.'
  },
  'uncountable-s': {
    cue: '-s เกิน',
    type: 'plural',
    label: 'เติม -s เกิน / คำนามนับไม่ได้',
    tipTh: 'information, advice, music, homework นับไม่ได้ ห้ามเติม -s · หลัง a / each / every ใช้เอกพจน์',
    wrong: 'I searched for more informations about each countries.',
    right: 'I searched for more information about each country.'
  },
  'subject-verb': {
    cue: 'it has / they are',
    type: 'subject-verb',
    label: 'กริยาไม่ตรงกับประธาน (it has / they are)',
    tipTh: 'Present Simple: ประธานเอกพจน์ (he, she, it, English) + verb เติม s, has, is · ประธานพหูพจน์ → ไม่เติม s, have, are',
    wrong: 'It have a big garden and my parents is very kind.',
    right: 'It has a big garden and my parents are very kind.'
  },
  'extra-be': {
    cue: 'is เกิน',
    type: 'subject-verb',
    label: 'ใส่ is / am / are หน้ากริยา',
    tipTh: 'ถ้ามีกริยาแท้แล้ว (depend, like, help) ไม่ต้องมี is / am / are ข้างหน้า',
    wrong: "It's depends on the weather and I'm agree.",
    right: 'It depends on the weather and I agree.'
  },
  'past-simple': {
    cue: 'past',
    type: 'tense',
    label: 'เล่าเรื่องที่จบแล้ว ไม่ใช้ past',
    tipTh: 'เรื่องที่เกิดไปแล้ว (last year, yesterday) ใช้ V.2 (walked, talked) · เคยทำแต่ตอนนี้ไม่ทำแล้ว ใช้ used to + v.infinitive',
    wrong: 'Last year I go to Japan and I eat a lot of sushi.',
    right: 'Last year I went to Japan and I ate a lot of sushi.'
  },
  'present-perfect': {
    cue: 'have + V3',
    type: 'tense',
    label: 'ลืม have + V3',
    tipTh: 'since / for / until now / ever / never ใช้ have / has + V3 · หลัง have ต้องเป็น V3',
    wrong: 'I live here since 2015 and I have visit many places.',
    right: 'I have lived here since 2015 and I have visited many places.'
  },
  'tense-now': {
    cue: 'present',
    type: 'tense',
    label: 'เรื่องปัจจุบัน ใช้ tense ผิด',
    tipTh: 'เรื่องที่ทำเป็นประจำหรือยังจริงอยู่ตอนนี้ ใช้ present simple (I read, it makes) · if + past ต้องคู่กับ would',
    wrong: 'I still remembered it, and if I had time, I will go again.',
    right: 'I still remember it, and if I had time, I would go again.'
  },
  'missing-it': {
    cue: 'it / I',
    type: 'missing-word',
    label: 'ลืม it / I / they (ประธาน หรือ กรรม)',
    tipTh: 'ภาษาไทยละคำได้ แต่ภาษาอังกฤษต้องมีประธานทุกประโยค และ give / wear / like ต้องมี it / them ตามหลัง',
    wrong: 'Is very useful. My mom gave it to me and I wear every day.',
    right: 'It is very useful. My mom gave it to me and I wear it every day.'
  },
  'missing-be': {
    cue: 'is / am / are',
    type: 'missing-word',
    label: 'ลืม is / am / are',
    tipTh: 'หน้าคำคุณศัพท์ หรือคำ -ing ต้องมี am / is / are (I am busy, I am taking)',
    wrong: 'When I taking a shower, people very quiet.',
    right: 'When I am taking a shower, people are very quiet.'
  },
  'ing-or-to': {
    cue: '-ing / to',
    type: 'verb-form',
    label: 'V-ing หรือ to + V',
    tipTh: 'หลัง like, enjoy, spend time, by, about, before ใช้ V-ing · หลัง want, prefer, decide ใช้ to + V',
    wrong: 'I spend all day to read and I prefer go by train.',
    right: 'I spend all day reading and I prefer to go by train.'
  },
  'verb-form': {
    cue: 'V1 หลัง can',
    type: 'verb-form',
    label: 'รูปกริยาหลัง can / did / to และ passive',
    tipTh: 'หลัง can, will, did, don’t, to ใช้กริยาช่อง 1 · ถ้าประธานถูกกระทำ ใช้ be + V3 (is called, was born)',
    wrong: "I didn't went there because the temple call Wat Pho.",
    right: "I didn't go there because the temple is called Wat Pho."
  },
  'prep-extra': {
    cue: 'prep เกิน',
    type: 'preposition',
    label: 'ใส่ preposition เกิน',
    tipTh: 'nowadays, online, abroad, home, everywhere และ discuss, research, join ไม่ต้องมี preposition',
    wrong: 'People in nowadays like to discuss about money on online.',
    right: 'People nowadays like to discuss money online.'
  },
  'prep-missing': {
    cue: 'to / for',
    type: 'preposition',
    label: 'ลืม preposition',
    tipTh: 'บางกริยาต้องมีคู่เสมอ: listen to, wait for, arrive at, subscribe to, travel to',
    wrong: 'I listen music and I want to travel Italy.',
    right: 'I listen to music and I want to travel to Italy.'
  },
  'prep-in-on-at': {
    cue: 'in / on / at',
    type: 'preposition',
    label: 'in / on / at สลับกัน',
    tipTh: 'in + เดือน ปี ประเทศ · on + วัน weekend internet โทรศัพท์ Facebook · at + เวลา จุดที่อยู่',
    wrong: 'I read news in the internet on my free time.',
    right: 'I read news on the internet in my free time.'
  },
  'prep-partner': {
    cue: 'คู่ prep',
    type: 'preposition',
    label: 'preposition คู่ผิด',
    tipTh: 'จำเป็นคู่: spend money on, pay attention to, good at, interested in, famous for',
    wrong: 'I spend a lot of money for clothes.',
    right: 'I spend a lot of money on clothes.'
  },
  'word-form': {
    cue: 'ชนิดคำ',
    type: 'word-form',
    label: 'ใช้ verb / adjective / adverb ผิดชนิด',
    tipTh: 'benefit = verb · beneficial = adjective → ใช้ Something is beneficial. หรือ adjective + noun: a beneficial habit',
    wrong: 'Exercise is really benefit for me.',
    right: 'Exercise is really beneficial for me. / It is a beneficial habit.'
  },
  'word-order': {
    cue: 'ลำดับคำ',
    type: 'words',
    label: 'เรียงคำผิด',
    tipTh: 'เรียง ประธาน + กริยา + กรรม ก่อน แล้วค่อยบอกเวลา / สถานที่ไว้ท้ายประโยค',
    wrong: 'I every day go to work by bus.',
    right: 'I go to work by bus every day.'
  },
  'joining-ideas': {
    // Often the speech-to-text cutting a sentence, or a vocabulary point: counted, but never a
    // "repeat this" reminder on its own.
    coachable: false,
    cue: 'ประโยคครบ',
    type: 'sentence',
    label: 'ประโยคไม่ครบ / เชื่อมประโยคผิด',
    tipTh: 'Because … ต้องมีประโยคหลักด้วย · ของในลิสต์ต้องรูปเดียวกัน · เพิ่มข้อมูลท้ายประโยคใช้ “, which …”',
    wrong: 'Because I like cooking. I start with cleaning my face and brush my teeth.',
    right: 'I cook a lot because I like it. I start with cleaning my face and brushing my teeth.'
  },
  pronoun: {
    cue: 'his / her',
    type: 'words',
    label: 'สรรพนามผิด (his / her / its)',
    tipTh: 'he / she / it / they และ his / her / its / their ต้องตรงกับคนหรือสิ่งที่พูดถึง · its ไม่มี ’',
    wrong: "My sister loves his job and it's office is big.",
    right: 'My sister loves her job and its office is big.'
  },
  'word-choice': {
    // Often the speech-to-text cutting a sentence, or a vocabulary point: counted, but never a
    // "repeat this" reminder on its own.
    coachable: false,
    cue: 'คำคู่',
    type: 'words',
    label: 'เลือกคำผิด / คำไม่เข้าคู่',
    tipTh: 'ใช้คำที่มาคู่กัน (make a decision, play a role) อย่าแปลตรงจากภาษาไทย',
    wrong: 'I did a decision to study abroad.',
    right: 'I made a decision to study abroad.'
  }
}

export const SPEAKING_MISTAKE_PATTERN_KEYS = Object.keys(SPEAKING_MISTAKE_PATTERNS)

/**
 * The 10 mistake types students and the teacher see. Counts add up by type; the 25 patterns
 * above stay underneath so the tip can say exactly what to fix ("a / an / the" → "you forget a").
 * Order = most common first in the Dec 2026 review.
 */
export const SPEAKING_REMINDER_TYPES = {
  article: { label: 'นามเอกพจน์นับได้ ต้องมี a / an', labelEn: 'Articles (a / an / the)' },
  plural: { label: 'พูดเรื่องทั่วไป นามนับได้เติม -s ไม่มี the', labelEn: 'Plural -s' },
  preposition: { label: 'คำบุพบท (in / on / at / to)', labelEn: 'Prepositions' },
  tense: { label: 'tense (past / present / have + V3)', labelEn: 'Tense' },
  'subject-verb': { label: 'present simple: ประธานเอกพจน์ กริยา + s', labelEn: 'Subject–verb agreement' },
  'verb-form': { label: 'รูปกริยา (-ing / to + V)', labelEn: 'Verb form (-ing / to)' },
  'missing-word': { label: 'ลืมประธาน หรือ is / am / are', labelEn: 'Missing small words (it / is)' },
  'word-form': { label: 'ใช้ verb / adjective / adverb ให้ถูก (part of speech)', labelEn: 'Word form' },
  words: { label: 'เรียงคำ', labelEn: 'Word order and word choice' },
  // Often the speech-to-text cutting a sentence: counted, never shown as a repeat warning.
  sentence: { label: 'พูดไม่จบประโยค', labelEn: 'Unfinished / badly joined sentences' }
}

export const SPEAKING_REMINDER_TYPE_KEYS = Object.keys(SPEAKING_REMINDER_TYPES)

/** Which of the 10 types a pattern belongs to. */
export const reminderTypeOf = (pattern) => SPEAKING_MISTAKE_PATTERNS[pattern]?.type || null

// ── word lists ───────────────────────────────────────────────────────────────────────────

const ARTICLE_A = new Set(['a', 'an'])
const DETERMINERS = new Set(['my', 'your', 'his', 'her', 'its', 'our', 'their', 'this', 'that'])
const BE = new Set(['is', 'am', 'are', 'was', 'were', 'be', "it's", "i'm", "he's", "she's", "that's", "they're", "we're", "you're", "there's", "'s", "'m", "'re"])
const HAVE = new Set(['have', 'has', "'ve", "i've", "we've", "they've", 'been', 'had'])
const SUBJECTS = new Set(['it', 'i', 'they', 'he', 'she', 'we', 'you', 'there', "it's", "i'm", "they're", "there's", "he's", "she's", "we're", "i've"])
const OBJECTS = new Set(['it', 'them', 'him', 'her', 'me', 'us', 'one'])
const HELPERS = new Set(['can', 'could', 'will', 'would', 'should', 'must', 'may', 'might', 'do', 'does', 'did', "don't", "doesn't", "didn't", "can't", "won't", 'to'])
const PREPOSITIONS = new Set(
  `about above across after against along among around as at before behind below beside between by during except for from in inside into like near of off on onto out over since through throughout to toward towards under until upon with within without`.split(/\s+/)
)
// Time / place prepositions students swap with each other (in the morning, on Monday, at 7).
const IN_ON_AT = new Set(['in', 'on', 'at', 'during'])
const QUANTITY = new Set(
  `many few several various some lots lot these those all both kinds kind types type number numbers couple multiple different
  two three four five six seven eight nine ten twenty hundred hundreds thousand thousands million millions`.split(/\s+/)
)
export const UNCOUNTABLE = new Set(
  `information advice music homework equipment furniture luggage baggage news knowledge research evidence feedback traffic
  pollution work time money food art architecture entertainment scenery stuff weather health transportation society
  experience education software hardware fun progress jewelry jewellery clothing`.split(/\s+/)
)
const SINGULAR_MARKERS = new Set(['a', 'an', 'each', 'every', 'one', 'this', 'that', 'another'])

const IRREGULAR_PAST = new Map(
  `go:went see:saw come:came get:got give:gave take:took make:made know:knew think:thought tell:told become:became
  begin:began feel:felt find:found leave:left meet:met pay:paid run:ran say:said sit:sat sell:sold send:sent spend:spent
  stand:stood teach:taught understand:understood wear:wore win:won write:wrote buy:bought bring:brought build:built
  catch:caught choose:chose drink:drank drive:drove eat:ate fall:fell fly:flew forget:forgot grow:grew hear:heard
  hold:held keep:kept lose:lost mean:meant ride:rode sleep:slept speak:spoke swim:swam throw:threw wake:woke is:was
  am:was are:were have:had has:had do:did does:did can:could will:would`.split(/\s+/).map((pair) => pair.split(':'))
)
const PAST_FORMS = new Set(IRREGULAR_PAST.values())
const PARTICIPLES = new Set(
  `gone seen come got gotten given taken made known thought told become begun felt found left met paid run said sent spent
  stood taught understood worn won written bought brought built caught chosen drunk driven eaten fallen flown forgotten
  grown heard held kept lost meant ridden slept spoken swum thrown woken been done had`.split(/\s+/)
)

const IRREGULAR_PLURAL = new Map([
  ['person', 'people'],
  ['child', 'children'],
  ['man', 'men'],
  ['woman', 'women'],
  ['cloth', 'clothes'],
  ['foot', 'feet'],
  ['tooth', 'teeth']
])

// ── small word helpers ───────────────────────────────────────────────────────────────────

export const words = (value) =>
  cleanSpeechTranscript(String(value || ''))
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[^a-z0-9' ]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)

/** "picture" → "pictures", "city" → "cities", "person" → "people". */
export const isPluralOf = (plural, singular) => {
  if (!plural || !singular || plural === singular) return false
  if (IRREGULAR_PLURAL.get(singular) === plural) return true
  if (plural === `${singular}s` || plural === `${singular}es`) return true
  if (singular.endsWith('y') && plural === `${singular.slice(0, -1)}ies`) return true
  return false
}

export const isPastOf = (past, base) => {
  if (!past || !base || past === base) return false
  const bare = base.replace(/(es|s)$/, '')
  if (IRREGULAR_PAST.get(base) === past || IRREGULAR_PAST.get(bare) === past) return true
  for (const stem of [base, bare]) {
    if (past === `${stem}ed` || past === `${stem}d`) return true
    if (stem.endsWith('y') && past === `${stem.slice(0, -1)}ied`) return true
    if (past === `${stem}${stem.slice(-1)}ed`) return true
  }
  return false
}

const looksPast = (word) => PAST_FORMS.has(word) || /[^e]ed$|[^aeiou]ied$/.test(word) || /^(used|liked|loved|lived|moved|changed|decided|tried|played|stayed)$/.test(word)
export const looksParticiple = (word) => PARTICIPLES.has(word) || /ed$/.test(word)

/** Pairs of (removed, added) words where one is the other with an ending changed. */
const morphPairs = (removed, added, test) => {
  const pairs = []
  for (const before of removed) for (const after of added) if (test(before, after)) pairs.push([before, after])
  return pairs
}

/** The word right before `target` in a token list (first occurrence). */
const wordBefore = (tokens, target, span = 4) => {
  const index = tokens.indexOf(target)
  if (index < 0) return []
  return tokens.slice(Math.max(0, index - span), index)
}

/** A slip of the tongue the learner already fixed ("it it depends", "I have AI have to"). */
const isSelfCorrection = (originalTokens, correctedTokens, added) => {
  if (added.length) return false
  const collapsed = originalTokens.filter((word, index) => word !== originalTokens[index - 1])
  return collapsed.join(' ') === correctedTokens.join(' ')
}

// ── per-group refiners ───────────────────────────────────────────────────────────────────

const articlePattern = ({ removed, added, correctedTokens }) => {
  const addedA = added.some((word) => ARTICLE_A.has(word))
  const addedThe = added.includes('the')
  const removedA = removed.some((word) => ARTICLE_A.has(word))
  const removedThe = removed.includes('the')
  if (addedA && !removedA) return 'a-an-missing'
  if (addedThe && !removedThe) return 'the-missing'
  if (removedThe) return 'the-extra'
  if (removedA) return 'a-an-extra'
  if (added.some((word) => DETERMINERS.has(word))) return 'a-an-missing'
  return correctedTokens.includes('the') ? 'the-missing' : 'a-an-missing'
}

const pluralPattern = ({ removed, added, originalTokens }) => {
  const missingS = morphPairs(removed, added, (before, after) => isPluralOf(after, before))
  const extraS = morphPairs(removed, added, (before, after) => isPluralOf(before, after))
  if (
    extraS.length ||
    (removed.includes('many') && added.includes('much')) ||
    removed.some((word) => /s$/.test(word) && UNCOUNTABLE.has(word.replace(/s$/, ''))) ||
    (removed.some((word) => ARTICLE_A.has(word)) && !missingS.length)
  ) {
    return 'uncountable-s'
  }
  if (missingS.length) {
    const [singular] = missingS[0]
    const before = wordBefore(originalTokens, singular, 5)
    if (/\bone of\b/.test(originalTokens.join(' ')) && before.includes('of')) return 'plural-quantity'
    if (before.some((word) => QUANTITY.has(word) || /^\d+$/.test(word))) return 'plural-quantity'
    return 'plural-general'
  }
  if ((removed.includes('this') && added.includes('these')) || (removed.includes('that') && added.includes('those'))) {
    return 'plural-quantity'
  }
  return 'plural-general'
}

/** "is" / "am" / "are" taken out and not put back: "it's depends" → "it depends", "I'm agree" → "I agree". */
const dropsBe = (removed, added) =>
  !added.some((word) => BE.has(word)) &&
  removed.some((word) => {
    if (!BE.has(word)) return false
    const base = word.replace(/'(s|m|re)$/, '')
    return base === word || added.includes(base) || base === ''
  })

const subjectVerbPattern = ({ removed, added }) => {
  // "it's depends" → "it depends": the problem is the extra "is", not the agreement.
  if (dropsBe(removed, added) && added.every((word) => !BE.has(word))) {
    const others = added.filter((word) => !SUBJECTS.has(word))
    if (!others.length || others.some((word) => /s$/.test(word))) return 'extra-be'
  }
  return 'subject-verb'
}

const tensePattern = ({ removed, added, originalTokens, correctedTokens }) => {
  const addsHave = added.some((word) => HAVE.has(word) && word !== 'had') || (added.includes('had') && added.some(looksParticiple) && !removed.some((word) => HAVE.has(word)))
  const haveBefore = correctedTokens.some((word) => HAVE.has(word)) && originalTokens.some((word) => HAVE.has(word))
  if (addsHave) return 'present-perfect'
  if (haveBefore && morphPairs(removed, added, (before, after) => after !== before && after.startsWith(before.replace(/e$/, '')) && looksParticiple(after)).length) {
    return 'present-perfect'
  }
  if (removed.includes('will') && added.includes('would')) return 'tense-now'
  if (morphPairs(removed, added, (before, after) => isPastOf(after, before)).length) return 'past-simple'
  if (morphPairs(removed, added, (before, after) => isPastOf(before, after)).length) return 'tense-now'
  if (removed.some(looksPast) && !added.some(looksPast)) return 'tense-now'
  if (added.some(looksPast)) return 'past-simple'
  // No past form involved ("I do reading" → "I read"): a present-tense problem.
  return 'tense-now'
}

const verbPattern = ({ removed, added, originalTokens, correctedTokens }) => {
  if (dropsBe(removed, added)) return 'extra-be'
  const ingSwap = morphPairs(removed, added, (before, after) => {
    const strip = (word) => word.replace(/ing$/, '').replace(/e$/, '')
    return (before.endsWith('ing') !== after.endsWith('ing')) && strip(before) === strip(after)
  })
  // "match to the way" → "match the way": that "to" is a preposition, not "to + verb".
  const nextAfter = (tokens, word) => tokens[tokens.indexOf(word) + 1]
  const NOUN_START = new Set([...ARTICLE_A, 'the', ...DETERMINERS, ...OBJECTS, 'each', 'every'])
  if (removed.includes('to') && !added.includes('to') && NOUN_START.has(nextAfter(originalTokens, 'to'))) return 'prep-extra'
  if (added.includes('to') && !removed.includes('to') && NOUN_START.has(nextAfter(correctedTokens, 'to'))) return 'prep-missing'
  const toChange = removed.includes('to') !== added.includes('to')
  const helperBefore = ingSwap.some(([before]) => wordBefore(originalTokens, before, 1).some((word) => HELPERS.has(word) && word !== 'to'))
  if (ingSwap.length && !helperBefore) return 'ing-or-to'
  if (toChange && !removed.some((word) => PREPOSITIONS.has(word) && word !== 'to')) return 'ing-or-to'
  return 'verb-form'
}

const missingWordPattern = ({ removed, added }) => {
  // A missing subject or object pronoun ("Is very useful", "my mom gave it") is one habit:
  // dropping the little word Thai leaves out.
  if (added.some((word) => SUBJECTS.has(word) || OBJECTS.has(word))) return 'missing-it'
  if (added.some((word) => BE.has(word))) return 'missing-be'
  // A missing verb or noun, or leftover words: the sentence is not finished.
  return removed.length || added.length ? 'joining-ideas' : null
}

const prepositionPattern = ({ removed, added }) => {
  const removedPrep = removed.filter((word) => PREPOSITIONS.has(word))
  const addedPrep = added.filter((word) => PREPOSITIONS.has(word))
  if (removedPrep.length && !addedPrep.length) return 'prep-extra'
  if (addedPrep.length && !removedPrep.length) return 'prep-missing'
  if (removedPrep.length && addedPrep.length) {
    if ([...removedPrep, ...addedPrep].every((word) => IN_ON_AT.has(word))) return 'prep-in-on-at'
    return 'prep-partner'
  }
  return 'prep-partner'
}

const COARSE_TO_PATTERN = {
  'word-form': 'word-form',
  'word-order': 'word-order',
  'sentence-structure': 'joining-ideas',
  pronoun: 'pronoun',
  'word-choice': 'word-choice'
}

/**
 * One fixed pattern key for one grammar mistake, or null when it should not be counted
 * (speech-to-text slip, spelling, a self-correction, or no clear pattern).
 * Reuses the grader's own `errorType` when present; old free-text labels work too.
 */
export const tagSpeakingMistakePattern = ({ errorType, errorTypeThai, originalText, correctedText }) => {
  const original = cleanSpeechTranscript(String(originalText || ''))
  const corrected = cleanSpeechTranscript(String(correctedText || ''))
  if (!original || !corrected) return null
  const coarse = classifySpeakingMistake({ errorType, errorTypeThai, originalText: original, correctedText: corrected })
  if (!coarse) return null
  const originalTokens = words(original)
  const correctedTokens = words(corrected)
  const { removed, added } = diffWords(original, corrected)
  // Same words, new order ("try to not think" → "try not to think").
  if (!removed.length && !added.length) return originalTokens.join(' ') !== correctedTokens.join(' ') ? 'word-order' : null
  if (isSelfCorrection(originalTokens, correctedTokens, added)) return null
  const context = { removed, added, originalTokens, correctedTokens }

  // A change of articles only is an article mistake whatever the label says.
  const changed = [...removed, ...added]
  if (changed.every((word) => ARTICLE_A.has(word) || word === 'the')) return articlePattern(context)

  switch (coarse) {
    case 'article':
      if (!changed.some((word) => ARTICLE_A.has(word) || word === 'the' || DETERMINERS.has(word))) {
        return morphPairs(removed, added, (before, after) => isPluralOf(after, before) || isPluralOf(before, after)).length
          ? pluralPattern(context)
          : null
      }
      return articlePattern(context)
    case 'plural':
      return pluralPattern(context)
    case 'subject-verb':
      return subjectVerbPattern(context)
    case 'tense':
      return tensePattern(context)
    case 'verb-pattern':
      return verbPattern(context)
    case 'missing-word':
      return missingWordPattern(context)
    case 'preposition':
      return prepositionPattern(context)
    default:
      return COARSE_TO_PATTERN[coarse] || null
  }
}

/** Count patterns in one report's grammar mistakes: { pattern: count }. */
export const countReportPatterns = (mistakes) => {
  const counts = {}
  for (const mistake of Array.isArray(mistakes) ? mistakes : []) {
    const pattern = mistake?.pattern && SPEAKING_MISTAKE_PATTERNS[mistake.pattern] ? mistake.pattern : tagSpeakingMistakePattern(mistake || {})
    if (pattern) counts[pattern] = (counts[pattern] || 0) + 1
  }
  return counts
}
