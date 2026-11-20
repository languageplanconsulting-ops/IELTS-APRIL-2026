#!/usr/bin/env node
// Scan every Reading exam students can open (Cambridge / GT / practice banks in server/ +
// the Normal ด่าน journey exams built from src/) for scan (OCR) damage and data bugs.
// Usage: node scripts/scanReadingData.mjs [report.json]
//
// Checks: junk characters, page/header markers in passages, broken hyphenation,
// run-together sentences, non-dictionary words, cut-off statements, question-type
// mismatches, Thai explanations that contradict the answer key, fill answers that are
// not in the passage, evidence (exactPortion) not found in the passage, numbering gaps.
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outFile = process.argv[2] || join(root, 'scripts', '.reading-scan.json')

// ---------- load exams ----------
const exams = []
for (const file of readdirSync(join(root, 'server')).filter((f) => /^userProvidedReading.*\.mjs$/.test(f))) {
  const mod = await import(pathToFileURL(join(root, 'server', file)).href)
  for (const value of Object.values(mod)) {
    if (!Array.isArray(value)) continue
    for (const exam of value) if (exam?.parsedPayload?.passages) exams.push({ source: file, exam })
  }
}
const { buildIntensiveJourneyExam } = await import(pathToFileURL(join(root, 'src', 'readingJourney.ts')).href)
for (let stage = 1; stage <= 25; stage += 1) {
  const exam = buildIntensiveJourneyExam(stage)
  if (exam) exams.push({ source: 'src/journeyIntensivePassages*.ts', exam })
}

// ---------- dictionary ----------
const dict = new Set()
for (const path of ['/usr/share/dict/words', '/usr/share/dict/web2a']) {
  if (!existsSync(path)) continue
  for (const word of readFileSync(path, 'utf8').split('\n')) if (word) dict.add(word.toLowerCase())
}
const EXTRA_WORDS = `internet online website email software hardware smartphone app apps digital media data
covid ebola pandemic smartphones website websites blog blogs microplastics biodiversity ecosystem ecosystems
sustainability sustainable renewable emissions climate offline startup startups download downloads upload
okay workplace workplaces lifestyle lifestyles teenager teenagers healthcare wellbeing globalisation
globalization urbanisation urbanization organisation organisations organise organised recognise recognised
realise realised behaviour behaviours colour colours favour favourite centre centres metre metres litre
programme programmes analyse analysed travelling travelled labelled modelling defence licence practise
judgement ageing focussed cancelled fuelled signalling counselling jewellery grey tyre tyres kerb cheque`.split(/\s+/)
for (const word of EXTRA_WORDS) dict.add(word)
// Words that occur across several different passages are almost certainly real.
const corpusPassages = new Map()

const stem = (word) => {
  const forms = [word]
  const push = (value) => value && value.length >= 2 && forms.push(value)
  if (word.endsWith('ies')) push(word.slice(0, -3) + 'y')
  if (word.endsWith('ied')) push(word.slice(0, -3) + 'y')
  if (word.endsWith('es')) push(word.slice(0, -2))
  if (word.endsWith('s')) push(word.slice(0, -1))
  if (word.endsWith('ed')) { push(word.slice(0, -2)); push(word.slice(0, -1)); push(word.slice(0, -3)) }
  if (word.endsWith('ing')) { push(word.slice(0, -3)); push(word.slice(0, -3) + 'e'); push(word.slice(0, -4)) }
  if (word.endsWith('ly')) { push(word.slice(0, -2)); push(word.slice(0, -3) + 'y'); push(word.slice(0, -2) + 'e') }
  if (word.endsWith('er')) { push(word.slice(0, -2)); push(word.slice(0, -1)); push(word.slice(0, -3)) }
  if (word.endsWith('est')) { push(word.slice(0, -3)); push(word.slice(0, -2)) }
  if (word.endsWith('ness')) push(word.slice(0, -4))
  if (word.endsWith('ment')) push(word.slice(0, -4))
  if (word.endsWith('isation')) push(word.slice(0, -7) + 'ization')
  if (word.endsWith('ise')) push(word.slice(0, -3) + 'ize')
  if (word.endsWith('ised')) push(word.slice(0, -4) + 'ized')
  if (word.endsWith('ising')) push(word.slice(0, -5) + 'izing')
  if (word.endsWith('our')) push(word.slice(0, -3) + 'or')
  return forms
}
const isKnown = (word) => stem(word).some((form) => dict.has(form))

// ---------- helpers ----------
const norm = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/[^a-z0-9'%$£ -]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
const JUNK = /[�µ¢¤¦§¨ª«¬¯±²³´¶¸¹º»¼½¾¿×÷|@^`\\{}<>~­\u0000-\u0008\u000b\u000c\u000e-\u001fﬁﬂ]/
const PAGE_MARK = /(\bp\.\s?\d{2,3}\b|\bpage\s+\d+\b|READING PASSAGE\s*\d|\bTest\s+\d\b|Cambridge IELTS|Questions\s+\d+\s*[-–]\s*\d+)/
const JUDGEMENT = new Set(['true-false-not-given', 'yes-no-not-given'])
const JUDGEMENT_ANSWERS = new Set(['TRUE', 'FALSE', 'NOT GIVEN', 'YES', 'NO'])
const findings = []
const add = (entry) => findings.push(entry)

for (const { source, exam } of exams) {
  for (const passage of exam.parsedPayload.passages || []) {
    const base = { source, examId: exam.id, examTitle: exam.title, passage: passage.number }
    const paragraphs = (passage.bodyParagraphs || []).map((p) => String(p || ''))
    const body = paragraphs.join('\n')
    const bodyNorm = norm(body)
    const bodyKey = `${exam.id}#${passage.number}`

    // --- passage body ---
    paragraphs.forEach((paragraph, index) => {
      const where = { ...base, paragraph: index }
      const junk = paragraph.match(new RegExp(`.{0,25}${JUNK.source}.{0,25}`, 'g'))
      if (junk) add({ ...where, kind: 'junk_char', text: junk.slice(0, 3) })
      const mark = paragraph.match(new RegExp(`.{0,30}${PAGE_MARK.source}.{0,30}`))
      if (mark) add({ ...where, kind: 'page_marker', text: mark[0] })
      for (const m of paragraph.matchAll(/\b([A-Za-z]{2,})-\s+([a-z]{2,})\b/g)) {
        add({ ...where, kind: 'broken_hyphen', text: m[0] })
      }
      for (const m of paragraph.matchAll(/[a-z]{2}[.!?;:,][A-Z][a-z]+/g)) {
        add({ ...where, kind: 'run_together', text: m[0] })
      }
      for (const m of paragraph.matchAll(/\b[a-z]{2,}[A-Z][a-z]{2,}\b/g)) {
        if (!/^(iPhone|iPad|eBay|McDonald|YouTube|PayPal)/.test(m[0])) add({ ...where, kind: 'camel_join', text: m[0] })
      }
      for (const m of paragraph.matchAll(/(?<![A-Za-z'’-])([a-z][a-z'’]{2,})(?![A-Za-z'’-])/g)) {
        const word = m[1].replace(/['’]s$/, '').replace(/['’]/g, '')
        if (word.length < 3 || isKnown(word)) continue
        const key = word
        if (!corpusPassages.has(key)) corpusPassages.set(key, new Set())
        corpusPassages.get(key).add(bodyKey)
        add({ ...where, kind: 'unknown_word', word, text: paragraph.slice(Math.max(0, m.index - 30), m.index + word.length + 30) })
      }
    })

    // --- questions ---
    const numbers = (passage.questions || []).map((q) => q.number)
    const seen = new Set()
    for (const n of numbers) {
      if (seen.has(n)) add({ ...base, kind: 'duplicate_number', question: n })
      seen.add(n)
    }
    for (const q of passage.questions || []) {
      const where = { ...base, question: q.number, prompt: q.prompt }
      const prompt = String(q.prompt || '').trim()
      const answer = String(q.correctAnswer || '').trim()
      const answerUpper = answer.toUpperCase()
      if (JUNK.test(prompt)) add({ ...where, kind: 'junk_in_prompt' })
      if (JUDGEMENT.has(q.answerType)) {
        if (!/[.?!)'"’]$/.test(prompt)) add({ ...where, kind: 'cut_off_statement' })
        if (/\?$/.test(prompt) || /^(who|what|when|where|which|why|how)\b/i.test(prompt)) {
          add({ ...where, kind: 'type_mismatch', note: 'statement question looks like a wh-question', answer })
        }
        if (!JUDGEMENT_ANSWERS.has(answerUpper)) add({ ...where, kind: 'bad_answer', answer })
        if (q.answerType === 'true-false-not-given' && (answerUpper === 'YES' || answerUpper === 'NO')) add({ ...where, kind: 'bad_answer', answer, note: 'YES/NO answer on a TRUE/FALSE question' })
        if (q.answerType === 'yes-no-not-given' && (answerUpper === 'TRUE' || answerUpper === 'FALSE')) add({ ...where, kind: 'bad_answer', answer, note: 'TRUE/FALSE answer on a YES/NO question' })
      }
      if (q.answerType === 'text' && JUDGEMENT_ANSWERS.has(answerUpper)) add({ ...where, kind: 'type_mismatch', note: 'fill question with a T/F/NG answer', answer })
      if (q.answerType === 'multiple-choice' && !/^([A-J]|[ivx]+)$/i.test(answer)) add({ ...where, kind: 'bad_answer', answer, note: 'MCQ / matching answer is not a letter or numeral' })

      // Thai explanation contradicting the key ("… จึงตอบ TRUE" while the key is FALSE).
      const explanation = String(q.explanationThai || '')
      const said = [...explanation.matchAll(/(?:จึงตอบ|ดังนั้นตอบ|คำตอบคือ|จึงเป็น)\s*["'“]?\s*(NOT GIVEN|TRUE|FALSE|YES|NO)\b/g)].map((m) => m[1])
      if (JUDGEMENT.has(q.answerType) && said.length && said.some((value) => value !== answerUpper)) {
        add({ ...where, kind: 'explanation_contradicts_key', answer, said: [...new Set(said)] })
      }
      const fillSaid = /จึงคำตอบคือ\s*["“']([^"”']+)["”']/.exec(explanation)?.[1]
      if (q.answerType === 'text' && fillSaid) {
        const pool = [answer, ...(q.acceptedAnswers || [])].map(norm)
        if (!pool.includes(norm(fillSaid))) add({ ...where, kind: 'explanation_contradicts_key', answer, said: [fillSaid] })
      }

      // Fill answers should come from the passage.
      if (q.answerType === 'text' && answer && !JUDGEMENT_ANSWERS.has(answerUpper)) {
        const pool = [answer, ...(q.acceptedAnswers || [])].map(norm).filter(Boolean)
        if (pool.length && !pool.some((value) => bodyNorm.includes(value))) add({ ...where, kind: 'fill_answer_not_in_passage', answer, accepted: q.acceptedAnswers })
      }

      // Evidence should be a real passage quote.
      const evidence = String(q.exactPortion || '').replace(/…$|\.\.\.$/, '').trim()
      if (evidence.length >= 20) {
        const evNorm = norm(evidence)
        if (!bodyNorm.includes(evNorm)) {
          // tolerate small edits: require the first 8 words somewhere
          const head = evNorm.split(' ').slice(0, 8).join(' ')
          add({ ...where, kind: bodyNorm.includes(head) ? 'evidence_edited' : 'evidence_not_in_passage', evidence: evidence.slice(0, 160) })
        } else {
          const at = bodyNorm.indexOf(evNorm)
          if (at > 0 && /[a-z0-9]/.test(bodyNorm[at - 1])) add({ ...where, kind: 'evidence_starts_mid_word', evidence: evidence.slice(0, 80) })
        }
      }
    }
  }
}

// Words seen in 3+ different passages are real vocabulary, not scan damage.
const filtered = findings.filter((f) => f.kind !== 'unknown_word' || (corpusPassages.get(f.word)?.size || 0) < 3)
writeFileSync(outFile, JSON.stringify(filtered, null, 2))
const byKind = {}
for (const f of filtered) byKind[f.kind] = (byKind[f.kind] || 0) + 1
console.error(`scanned ${exams.length} exams → ${filtered.length} findings`)
console.error(byKind)
