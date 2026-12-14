// Builds src/brandLook/BrandLook.generated.css — the automatic half of the "brand look"
// (Visit Japan Web style in English Plan colours), admin-only while the owner reviews it.
//
// It reads the Speaking / Writing / Home style files and, for every rule that draws the old
// "neo-brutalist" look (thick near-black borders, hard offset shadows, 800–900 weights), writes a
// matching rule that only applies under body.brandLook:
//   thick black border   → 1px grey hairline (one-sided accents ≥3px → brand blue, width kept)
//   hard offset shadow   → none
//   font-weight 800/900  → 700
// Each new rule has the SAME specificity as the original (prefix is wrapped in :where()) and the
// same !important, and the file loads last, so it beats the original rule but still loses to
// any more specific state rule (selected / correct / wrong colours stay as they were).
//
// Run: node scripts/build-brand-look.mjs   (re-run after editing any of the source files below)

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import postcss from 'postcss'

const SOURCES = [
  'src/index.css',
  'src/App.css',
  'src/SpeakingConsole.css',
  'src/ExpectedScoreModal.css',
  'src/SpeakingJourneyV2.css',
  'src/SpeakingCoachedRetry.css',
  'src/SpeakingHabitDrills.css',
  'src/SpeakingMistakeReminder.css',
  'src/SpeakingMistakeRuleLine.css',
  'src/SpeakingScoreTable.css',
  'src/SpeakingPart2SampleVideo.css',
  'src/StudyHome.css',
  'src/WritingGuidePage.css',
  'src/WritingReportView.css',
  'src/WriteOutDrill.css',
  'src/VocabUsageQuiz.css',
  'src/LetterHintBlank.css',
  'src/GeneralTask1LetterPractice.css',
  'src/PracticeActionToast.css',
  'src/LockedModuleNotice.css',
  'src/TrialUpsellModal.css',
  // Reading / Listening journey + browsing screens (App.css holds most of them). The tests never
  // get body.brandLook, so their files (ReadingCdExam.css, Listening*View.css) are not listed.
  'src/GeneralTrainingReadingPage.css'
]

// Classes App.tsx puts on <body>: a selector that starts with one of them must get the
// brandLook check on that same element, not on an ancestor.
const BODY_CLASSES = ['speakingV2Body', 'speakingV2Live', 'bszLockScroll', 'speaking']
// Ink tokens the old look draws its black borders with.
const INK_VARS = ['--wg-ticket-ink', '--sg-ticket-ink', '--sh-ink', '--ink', '--ep-ink', '--studio-ink', '--bc-black']

const NAMED = { black: [0, 0, 0, 1] }
const parseColor = (s) => {
  s = s.trim().toLowerCase()
  if (NAMED[s]) return NAMED[s]
  let m = s.match(/^#([0-9a-f]{3,8})$/)
  if (m) {
    let h = m[1]
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('')
    const n = (i) => parseInt(h.slice(i, i + 2), 16)
    return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1]
  }
  m = s.match(/^rgba?\(([^)]+)\)$/)
  if (m) {
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map((x) => (x.endsWith('%') ? (parseFloat(x) / 100) * 255 : parseFloat(x)))
    return [p[0], p[1], p[2], p[3] === undefined ? 1 : p[3] > 1 ? p[3] / 255 : p[3]]
  }
  return null
}
const lum = ([r, g, b]) => {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}
const COLOR_RE = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|\bblack\b|var\((--[a-z0-9-]+)[^)]*\)/g
const isDarkToken = (tok) => {
  const v = tok.match(/^var\((--[a-z0-9-]+)\s*(?:,\s*([^)]+))?/i)
  if (v) return INK_VARS.includes(v[1]) || (!!v[2] && isDarkToken(v[2].trim()))
  const c = parseColor(tok)
  return !!c && c[3] >= 0.6 && lum(c) < 0.03
}
const hasDarkColor = (value) => (value.match(COLOR_RE) || []).some(isDarkToken)
const widthOf = (value) => {
  const m = value.match(/(^|\s)(\d*\.?\d+)px\b/)
  if (m) return parseFloat(m[2])
  if (/\bthick\b/.test(value)) return 5
  if (/\bmedium\b/.test(value)) return 3
  if (/\bthin\b/.test(value)) return 1
  return null
}
const splitTop = (value) => {
  const out = []; let depth = 0, cur = ''
  for (const ch of value) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ',' && depth === 0) { out.push(cur); cur = '' } else cur += ch
  }
  out.push(cur)
  return out.map((s) => s.trim()).filter(Boolean)
}
// A "hard" shadow: an outer layer with an offset and no blur (the sticker-like drop shadow).
const isHardShadow = (value) => {
  if (/var\(--(wg|sg)-ticket-shadow|var\(--luxury-shadow/.test(value)) return true
  return splitTop(value).some((layer) => {
    if (/\binset\b/.test(layer)) return false
    const nums = (layer.replace(COLOR_RE, ' ').match(/-?\d*\.?\d+(px|rem|em)?/g) || []).map(parseFloat)
    if (nums.length < 2) return false
    const [x, y, blur = 0] = nums
    return blur === 0 && (x !== 0 || y !== 0)
  })
}

const prefixSelector = (sel) => {
  sel = sel.trim()
  if (/^(:root|html)\b/.test(sel) && !/\s/.test(sel)) return null
  const m = sel.match(/^(html[^\s>+~]*)\s*(.*)$/)
  if (m) return m[2] ? `${m[1]} :where(body.brandLook) ${m[2]}` : null
  const b = sel.match(/^(body[^\s>+~]*)(.*)$/)
  if (b) return `${b[1]}:where(.brandLook)${b[2]}`
  const first = sel.match(/^([^\s>+~]+)(.*)$/)
  if (first && BODY_CLASSES.some((c) => new RegExp(`\\.${c}(?![\\w-])`).test(first[1]))) return `${first[1]}:where(.brandLook)${first[2]}`
  return `:where(body.brandLook) ${sel}`
}

const out = postcss.root()
const stats = { borders: 0, sides: 0, shadows: 0, weights: 0, rules: 0 }
for (const file of SOURCES) {
  const root = postcss.parse(readFileSync(file, 'utf8'), { from: file })
  const header = postcss.comment({ text: ` from ${file} ` })
  let wroteHeader = false
  root.walkRules((rule) => {
    if (rule.parent?.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) return
    const decls = []
    rule.each((d) => {
      if (d.type !== 'decl') return
      const prop = d.prop.toLowerCase(), v = d.value, imp = d.important
      const add = (p, val) => decls.push(postcss.decl({ prop: p, value: val, important: imp }))
      if ((prop === 'border' || prop === 'border-color') && hasDarkColor(v)) {
        add('border-color', 'var(--bl-line)')
        const w = widthOf(v)
        if (prop === 'border' && w && w >= 2) add('border-width', '1px')
        stats.borders++
      } else if (/^border-(top|right|bottom|left)$/.test(prop) && hasDarkColor(v)) {
        const w = widthOf(v)
        if (w && w >= 3) add(`${prop}-color`, 'var(--bl-blue)')
        else { add(`${prop}-color`, 'var(--bl-line)'); if (w && w >= 2) add(`${prop}-width`, '1px') }
        stats.sides++
      } else if (/^border-(top|right|bottom|left)-color$/.test(prop) && hasDarkColor(v)) {
        add(prop, 'var(--bl-line)'); stats.sides++
      } else if ((prop === 'box-shadow' || prop === 'text-shadow') && isHardShadow(v)) {
        add(prop, 'none'); stats.shadows++
      } else if (prop === 'font-weight' && /^(800|900|black|heavy)$/.test(v.trim())) {
        add('font-weight', '700'); stats.weights++
      }
    })
    if (!decls.length) return
    const selectors = rule.selectors.map(prefixSelector).filter(Boolean)
    if (!selectors.length) return
    const copy = postcss.rule({ selectors })
    decls.forEach((d) => copy.append(d))
    // Rebuild the @media / @supports wrappers the rule sits in.
    let node = copy
    for (let p = rule.parent; p && p.type === 'atrule'; p = p.parent) {
      const wrap = postcss.atRule({ name: p.name, params: p.params })
      wrap.append(node); node = wrap
    }
    if (!wroteHeader) { out.append(header); wroteHeader = true }
    out.append(node)
    stats.rules++
  })
}

mkdirSync('src/brandLook', { recursive: true })
const banner = `/* GENERATED by scripts/build-brand-look.mjs — do not edit by hand.\n   Admin-only "brand look": thick black borders → hairlines, hard shadows → none, 800/900 → 700.\n   ${JSON.stringify(stats)} */\n`
writeFileSync('src/brandLook/BrandLook.generated.css', banner + out.toString() + '\n')
console.log('wrote src/brandLook/BrandLook.generated.css', stats)
