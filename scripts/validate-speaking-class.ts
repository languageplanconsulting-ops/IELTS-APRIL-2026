/**
 * Speaking recommendations = P'Doy's class, nothing more, nothing less.
 *
 * Fails the build when the app recommends a Speaking phrase or example that is not on the
 * allowlist of class-sheet phrases (scripts/fixtures/speaking-class-allowlist.json — only the
 * exact phrases the app quotes, never the sheet text: the course is paid and the repo is
 * public), or uses advice the class does not teach (incl. a passive-voice requirement).
 * Rules: CLAUDE.md → "Speaking — class techniques". Run: npm run verify:speaking-class
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  SPEAKING_CLASS_LESSONS,
  SPEAKING_CLASS_SHEETS,
  SPEAKING_CLASS_TECHNIQUES,
  SPEAKING_CLASS_TOPIC_VOCAB,
  buildClassTechniquePromptBlock,
  classLessonFor,
  classLessonLine,
  filterClassRewrites,
  normalizeClassTechniqueId
} from '../server/speakingClassTechniques.mjs'
import {
  SPEAKING_NEXT_FOCUS_SOURCE,
  SPEAKING_NEXT_FOCUS_TH,
  SPEAKING_PART3_COACHING_SOURCE,
  SPEAKING_PART3_COACHING_TH,
  speakingPart3CoachingLessons
} from '../server/speakingClassCoaching.mjs'
import { classRecommendationBanks, getClassRecommendations } from '../src/speakingClassRecommendations'
import { SPEAKING_BAND_TIPS } from '../src/speakingBandTips'
import { EXPECTED_SCORE_OPTIONS } from '../src/speakingExpectedScoreOptions'
import { SPEAKING_LOADING_FACTS } from '../src/speakingLoadingFactData'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const failures: string[] = []
let checks = 0
const fail = (message: string) => failures.push(message)
const check = (ok: boolean, message: string) => {
  checks += 1
  if (!ok) fail(message)
}

// ── The allowlist of class-sheet phrases ──────────────────────────────────────────
export const normalize = (value: string) =>
  String(value || '')
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/…/g, '...')
    .replace(/\s+/g, ' ')
    .replace(/-\s+/g, '-')
    .trim()
type Allowlist = { sheets: Record<string, { title: string; phrases: string[] }> }
const allowlist = JSON.parse(
  readFileSync(join(root, 'scripts/fixtures/speaking-class-allowlist.json'), 'utf8')
) as Allowlist
// Phrases are joined with a separator so a check can never match across two of them.
const SEP = ' ¦ '
const sheetText: Record<string, string> = {}
for (const [doc, entry] of Object.entries(allowlist.sheets)) {
  sheetText[doc] = SEP + entry.phrases.map((phrase) => normalize(phrase)).join(SEP) + SEP
}
const corpus = Object.values(sheetText).join('')
// Sheet headings lose their spaces ("WHENITCOMESTO..."), so also compare without spaces.
const squash = (value: string) => value.replace(/ /g, '')
const corpusSquashed = squash(corpus)
const textHas = (text: string, value: string) => {
  const needle = normalize(value)
  return text.includes(needle) || squash(text).includes(squash(needle))
}
const knownDocs = new Set(Object.values(SPEAKING_CLASS_SHEETS).map((sheet) => sheet.doc))
for (const [doc, entry] of Object.entries(allowlist.sheets)) {
  check(knownDocs.has(doc), `allowlist: "${doc}" is not one of the class sheets in SPEAKING_CLASS_SHEETS`)
  for (const phrase of entry.phrases) {
    check(phrase.length <= 240, `allowlist ${doc}: one quoted phrase or sentence only, not sheet text: "${phrase.slice(0, 60)}…"`)
  }
}

// ── Where each tip is taught: src/courseLessonSources.json (real course chapter + video titles) ──
const courseLessons = (
  JSON.parse(readFileSync(join(root, 'src/courseLessonSources.json'), 'utf8')) as {
    speaking: { lessons: Record<string, { chapter: string; video: string }> }
  }
).speaking.lessons
for (const [doc, lesson] of Object.entries(SPEAKING_CLASS_LESSONS)) {
  const real = courseLessons[doc]
  check(Boolean(real), `lesson ${doc}: not in src/courseLessonSources.json`)
  check(
    real?.chapter === lesson.chapter && real?.video === lesson.video,
    `lesson ${doc}: chapter/video must match src/courseLessonSources.json exactly`
  )
}
for (const [key, sheet] of Object.entries(SPEAKING_CLASS_SHEETS)) {
  check(Boolean(courseLessons[sheet.doc] && SPEAKING_CLASS_LESSONS[sheet.doc]), `sheet ${key}: lesson ${sheet.doc} unknown`)
}
const validLessonLines = new Set(Object.keys(courseLessons).map((doc) => classLessonLine(doc)).filter(Boolean))
/** Every tip names the lesson + video that teach it: no link, no PDF or sheet name. */
const checkLesson = (source: string | undefined, where: string) => {
  const lesson = classLessonFor(String(source || ''))
  check(Boolean(lesson && courseLessons[lesson.doc]), `${where}: needs a source whose lesson is in src/courseLessonSources.json (got "${source}")`)
  const line = classLessonLine(String(source || ''))
  check(/^📺 เรียนในบท .+ · วิดีโอ .+$/.test(line) && !/https?:|\.pdf|sheet|ชีท/i.test(line), `${where}: bad lesson line "${line}"`)
}

const hasThai = (value: string) => /[฀-๿]/.test(value)
const quoted = new Set<string>()
const inCorpus = (value: string) => {
  const ok = corpus.includes(normalize(value)) || corpusSquashed.includes(squash(normalize(value)))
  if (ok) quoted.add(squash(normalize(value)))
  return ok
}

/** The English pieces of a pattern like "I used to… However, I…." or "located in/ situated in". */
export const phraseFragments = (phrase: string) =>
  String(phrase || '')
    .split(/\s*(?:\/|…|\.{2,}|\+|_{2,}|\(|\))\s*/)
    .map((part) => part.replace(/^[\s,.;:!?"'“”-]+|[\s,.;:!?"'“”-]+$/g, '').trim())
    .filter((part) => part.length >= 3 && !hasThai(part))

const checkPhrase = (phrase: string, where: string, sheetDoc?: string) => {
  const fragments = phraseFragments(phrase)
  check(fragments.length > 0, `${where}: "${phrase}" has no English to check`)
  fragments.forEach((fragment, index) => {
    check(inCorpus(fragment), `${where}: "${fragment}" (from "${phrase}") is not in the class sheets`)
    if (index === 0 && sheetDoc) {
      check(
        textHas(sheetText[sheetDoc] || '', fragment),
        `${where}: "${fragment}" is not on its sheet ${sheetDoc}`
      )
    }
  })
}

// ── 1. The technique list itself ─────────────────────────────────────────────────
const ids = new Set<string>()
for (const technique of SPEAKING_CLASS_TECHNIQUES) {
  const where = `technique ${technique.id}`
  check(!ids.has(technique.id), `${where}: duplicate id`)
  ids.add(technique.id)
  const sheet = SPEAKING_CLASS_SHEETS[technique.sheet]
  check(Boolean(sheet), `${where}: unknown sheet "${technique.sheet}"`)
  checkPhrase(technique.phrase, where, sheet?.doc)
  check(inCorpus(technique.example), `${where}: example is not word-for-word in the class sheets: "${technique.example}"`)
  check(hasThai(technique.th), `${where}: needs a Thai line`)
  check(technique.parts.length > 0, `${where}: needs at least one part`)
  checkLesson(technique.id, where)
}
for (const topic of SPEAKING_CLASS_TOPIC_VOCAB) {
  check(Boolean(SPEAKING_CLASS_SHEETS[topic.sheet]), `topic ${topic.id}: unknown sheet "${topic.sheet}"`)
  for (const [phrase, thai] of topic.phrases) {
    checkPhrase(phrase, `topic ${topic.id}`)
    check(hasThai(thai), `topic ${topic.id}: "${phrase}" needs a Thai meaning`)
  }
}
// Every part of the class is covered: the 4 Part 1 patterns, the 4 Part 2 parts, Part 3 reason + example.
for (const id of [
  'p1-used-to-however', 'p1-currently-future', 'p1-many-things', 'p1-yes-because-example',
  'p2-intro', 'p2-start-off', 'p2-moving-on', 'p2-future', 'p3-reason', 'p3-example', 'p3-two-views'
]) {
  check(ids.has(id), `missing class technique ${id}`)
}

// ── 2. Advice the class does not teach ───────────────────────────────────────────
const NOT_TAUGHT: Array<[RegExp, string]> = [
  [/\bidioms?\b|สำนวน/i, 'idioms'],
  [/native|เจ้าของภาษา/i, 'sounding native'],
  [/\bC1\b|\bC2\b|ระดับสูง|คำยาก ๆ/i, 'C1/C2 word upgrades'],
  [/spare time|worn out|exhausted|from my perspective|in the long run|as a result|on a fairly regular basis|from time to time|if I had to (choose|pick)|ideally,/i, 'phrases from outside the class'],
  [/complex sentence|ยกระดับคำ/i, 'generic "upgrade" advice'],
  [/intonation|เสียงขึ้นลง|stress the|แลบลิ้น|เน้นพยางค์/i, 'pronunciation drills the class does not teach']
]
const checkAdvice = (text: string, where: string) => {
  for (const [pattern, label] of NOT_TAUGHT) {
    check(!pattern.test(text), `${where}: not taught in the class (${label}): "${text}"`)
  }
  // English in quotes is a phrase or sentence we tell the student to say: it must be from a sheet.
  for (const match of String(text).matchAll(/["“]([^"”]*[A-Za-z][^"”]*)["”]/g)) {
    const quoted = match[1]
    if (hasThai(quoted)) continue
    const fragments = phraseFragments(quoted)
    for (const fragment of fragments) {
      check(inCorpus(fragment), `${where}: "${fragment}" is not in the class sheets`)
    }
  }
}

// ── 3. "English Plan's Recommendations" phrase cards ─────────────────────────────
for (const [bankName, items] of Object.entries(classRecommendationBanks())) {
  check(items.length > 0, `recommendation bank ${bankName} is empty`)
  for (const item of items) {
    checkPhrase(item.phrase, `recommendation ${bankName}`)
    check(validLessonLines.has(item.lesson), `recommendation ${bankName}: "${item.phrase}" needs its lesson line (got "${item.lesson}")`)
    check(hasThai(item.tip), `recommendation ${bankName}: "${item.phrase}" needs a Thai line`)
    checkAdvice(item.tip, `recommendation ${bankName} tip`)
  }
}
for (const [mode, question] of [
  ['part1', 'Do you like traveling by boat?'],
  ['part1', 'What do you do in your free time?'],
  ['part2', 'Describe a person you admire'],
  ['part3', 'Why is it important to protect the natural environment?'],
  ['part3', 'What are the advantages of social media?']
] as const) {
  const items = getClassRecommendations(mode, question)
  check(items.length >= 6, `${mode} "${question}": only ${items.length} recommendations`)
  check(items.every((item) => item.lesson), `${mode} "${question}": every card needs a class lesson`)
}

// ── 4. Band tips, P'Doy's Recommendation lines, loading-screen tips ─────────────
for (const [band, groups] of Object.entries(SPEAKING_BAND_TIPS)) {
  for (const group of groups) {
    const where = `band tip ${band} ${group.skill}`
    check(Boolean(group.technique && ids.has(group.technique)), `${where}: needs a class technique id (got "${group.technique}")`)
    checkLesson(group.technique, where)
    for (const example of group.examples) {
      check(inCorpus(example.en), `${where}: example is not word-for-word in the class sheets: "${example.en}"`)
    }
    for (const point of group.points) {
      checkAdvice(point, where)
      check(!/passive/i.test(point), `${where}: the class does not teach passive voice as a point: "${point}"`)
    }
    checkAdvice(group.title, where)
  }
}
for (const option of EXPECTED_SCORE_OPTIONS) {
  for (const bullet of option.bullets || []) {
    const where = `P'Doy's Recommendation ${option.id}`
    check(/^P'Doy's Recommendation: /.test(bullet.example), `${where}: must start with "P'Doy's Recommendation: "`)
    check(/["“][^"”]*[A-Za-z]/.test(bullet.example), `${where}: must quote a class phrase or sentence`)
    checkAdvice(bullet.example, where)
    checkLesson(bullet.source, where)
    check(!/passive/i.test(`${bullet.point} ${bullet.example}`), `${where}: the class does not teach passive voice as a point: "${bullet.point}"`)
  }
}
for (const [index, fact] of SPEAKING_LOADING_FACTS.entries()) {
  checkAdvice(fact.en, `loading tip ${index + 1}`)
  checkAdvice(fact.th, `loading fact ${index + 1}`)
  checkLesson(fact.source, `loading fact ${index + 1}`)
  check(fact.lesson === classLessonLine(fact.source), `loading fact ${index + 1}: lesson line must come from its source`)
}

// ── 5. Server coaching lines and the AI prompt block ─────────────────────────────
for (const [key, line] of Object.entries(SPEAKING_NEXT_FOCUS_TH)) {
  checkAdvice(line, `next focus ${key}`)
  const source = SPEAKING_NEXT_FOCUS_SOURCE[key as keyof typeof SPEAKING_NEXT_FOCUS_SOURCE]
  checkLesson(source, `next focus ${key}`)
  check(line.endsWith(classLessonLine(source)), `next focus ${key}: must end with where it is taught`)
}
for (const [key, line] of Object.entries(SPEAKING_PART3_COACHING_TH)) {
  checkAdvice(line, `Part 3 coaching ${key}`)
  checkLesson(SPEAKING_PART3_COACHING_SOURCE[key as keyof typeof SPEAKING_PART3_COACHING_SOURCE], `Part 3 coaching ${key}`)
}
check(
  speakingPart3CoachingLessons(['explanation', 'example', 'transition']).every((line) => validLessonLines.has(line)),
  'Part 3 coaching: lesson lines'
)

for (const mode of ['part1', 'part2', 'part3', 'full']) {
  const block = buildClassTechniquePromptBlock(mode)
  check(block.includes("P'DOY'S CLASS TECHNIQUES"), `prompt block ${mode}: missing heading`)
  for (const technique of SPEAKING_CLASS_TECHNIQUES) {
    if (mode !== 'full' && !technique.parts.includes(mode as 'part1')) continue
    check(block.includes(`[${technique.id}]`), `prompt block ${mode}: missing ${technique.id}`)
  }
}
const serverSource = readFileSync(join(root, 'server/index.mjs'), 'utf8')
// Passive voice is not a class point: no rubric, checklist or coaching may require it.
for (const [pattern, label] of [
  [/ต้องใช้ passive|ต้องมี passive|Use passive voice|\(Passive Voice\)|PASSIVE_VOICE_PART3_REQUIREMENTS|ให้เป็น Passive Voice/i, 'passive-voice requirement']
] as const) {
  check(!pattern.test(serverSource), `server/index.mjs: ${label} is back — the class does not teach passive voice as a point`)
}
for (const promptName of ['rubricPrompt', 'trialSpeakingRubricPrompt', 'fullMockWholeRubricPrompt', 'fullMockSection1Prompt', 'unlockRewritePrompt', 'transcriptAnnotationPrompt']) {
  const start = serverSource.indexOf(`const ${promptName} = `)
  const body = serverSource.slice(start, serverSource.indexOf('\n`', start))
  check(start >= 0 && body.includes('buildClassTechniquePromptBlock('), `${promptName} must include the class technique block`)
}

// ── 6. AI rewrites must name a class technique ───────────────────────────────────
check(normalizeClassTechniqueId('p1-used-to-however') === 'p1-used-to-however', 'known technique id kept')
check(normalizeClassTechniqueId('use-idioms') === '', 'unknown technique id dropped')
const rewrites = filterClassRewrites([
  { techniqueId: 'p1-used-to-however', requirement: 'ยกระดับคำศัพท์', originalText: 'a', improvedText: 'b', reasonThai: 'x' },
  { techniqueId: 'idioms', requirement: 'ใช้สำนวน', originalText: 'c', improvedText: 'd', reasonThai: 'y' },
  { requirement: 'ไม่มี id', originalText: 'e', improvedText: 'f', reasonThai: 'z' }
])
check(rewrites.length === 1, `filterClassRewrites keeps only class techniques (kept ${rewrites.length})`)
check(rewrites[0]?.requirement === SPEAKING_CLASS_TECHNIQUES.find((item) => item.id === 'p1-used-to-however')?.th, 'rewrite label is the class line, not the model’s')
check(validLessonLines.has(rewrites[0]?.lessonThai || ''), 'a class rewrite says which lesson teaches it')

// The allowlist holds only what the app quotes: drop phrases nothing uses any more.
for (const [doc, entry] of Object.entries(allowlist.sheets)) {
  for (const phrase of entry.phrases) {
    check(quoted.has(squash(normalize(phrase))), `allowlist ${doc}: "${phrase}" is no longer quoted by the app — remove it`)
  }
}

if (failures.length) {
  console.error(`✗ speaking class check: ${failures.length} problem(s) in ${checks} checks`)
  for (const message of failures.slice(0, 80)) console.error(`  - ${message}`)
  process.exit(1)
}
console.log(`✓ speaking recommendations match P'Doy's class (${checks} checks, ${SPEAKING_CLASS_TECHNIQUES.length} techniques)`)
