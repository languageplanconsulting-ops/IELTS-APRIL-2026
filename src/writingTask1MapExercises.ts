import type { WgbExercise, WgbSegment, WgbFocus, WgbStep } from './writingGuidedBuilder'
import { overviewOpener } from './writingTask1Overview'

const t = (text: string): WgbSegment => ({ kind: 'text', text })
const sel = (
  id: string,
  options: string[],
  answer: string,
  focus: WgbFocus,
  explain?: string
): WgbSegment => ({ kind: 'blank', blank: { kind: 'select', id, options, answer, focus, explain } })
const typ = (
  id: string,
  base: string,
  answers: string[],
  focus: WgbFocus,
  explain?: string
): WgbSegment => ({ kind: 'blank', blank: { kind: 'type', id, base, answers, focus, explain } })

const ROLE_LABEL_TH: Record<WgbStep['role'], string> = {
  intro: 'Introduction',
  overview: 'Overview',
  body1: 'Body Paragraph 1',
  body2: 'Body Paragraph 2'
}

const HINT_PARAPHRASE = 'เลือกคำ paraphrase ที่เหมาะสมที่สุด (ความหมายเดียวกับโจทย์)'
const HINT_CONJUGATE = 'พิมพ์คำกริยาที่ผันรูปให้ถูกต้อง — คำในวงเล็บคือรูปพื้นฐาน'

// ── Map essays (SOP in CLAUDE.md + the course's map lessons) ─────────────
// Introduction: "The maps compare the transformation of [place] from [year] to [year]." — nothing after.
// Overview:     "Overall, it can be clearly observed that various transformations took place (have taken place for today maps),
//                including the addition of …, the [noun] of …, and the [noun] of …." — each change once.
// Body 1:       "Starting with the northern/western part of the map, …" (while / whereas / although).
// Body 2:       "In terms of the eastern side/section or southern section of the map, …".
// Every later body sentence opens with a taught transition. Tense follows the map's years:
// two past years → past simple ("was replaced by"); a year to today → present perfect
// ("has been replaced by"). Say each location once, and only state what the maps show.

/** two past years → past simple; a year to today (or before/after) → present perfect */
type MapTense = 'past' | 'perfect'

type MapContrast = 'while' | 'whereas' | 'although'

type MapSentenceStarter =
  | 'However'
  | 'On the other hand'
  | 'In contrast'
  | 'Likewise'
  | 'Similarly'
  | 'Interestingly'
  | 'Surprisingly'
  | 'It is interesting to note that'

type MapOverviewNoun =
  | 'demolition'
  | 'destruction'
  | 'removal'
  | 'relocation'
  | 'transformation'
  | 'conversion'
  | 'expansion'
  | 'reduction'
  | 'replacement'
  | 'construction'

/**
 * One piece of a map sentence. Plain strings are model text; the objects become blanks.
 * Pieces are joined with single spaces (no space is kept before , or .).
 */
type MapPiece =
  | string
  | { verb: string; base: string }
  | { feature: string }
  | { loc: 'located in' | 'situated in' }
  | { unchanged: true }
  | { prep: 'by' | 'into' }
  | { pick: string; options: string[]; explain: string; focus?: WgbFocus }

const v = (verb: string, base: string): MapPiece => ({ verb, base })
const f = (feature: string): MapPiece => ({ feature })
const pick = (answer: string, options: string[], explain: string, focus: WgbFocus = 'word-choice'): MapPiece => ({
  pick: answer,
  options,
  explain,
  focus
})
const LOCATED: MapPiece = { loc: 'located in' }
const SITUATED: MapPiece = { loc: 'situated in' }
const UNCHANGED: MapPiece = { unchanged: true }
const BY: MapPiece = { prep: 'by' }
const INTO: MapPiece = { prep: 'into' }

type MapSentence = { starter: MapSentenceStarter; pieces: MapPiece[] }

type MapBody<Area extends string> = {
  area: Area
  contrast: MapContrast
  /** the rest of the first sentence, after "Starting with … ," / "In terms of … ," and the contrast word */
  first: MapPiece[]
  /** later sentences — each opens with a taught transition */
  more: MapSentence[]
}

export type MapExerciseSpec = {
  id: string
  promptId: string
  tense: MapTense
  /** what follows "The maps compare the transformation of" — either place/from/to or custom pieces */
  intro: { place: string; from: string; to: string } | MapPiece[]
  /** "including the addition of …" */
  added: string
  /** "the [noun] of …" */
  second: [MapOverviewNoun, string]
  /** "and the [noun] of …" */
  third: [MapOverviewNoun, string]
  body1: MapBody<'the northern part of the map' | 'the western part of the map'>
  body2: MapBody<'the eastern side of the map' | 'the eastern section of the map' | 'the southern section of the map'>
}

const NOT_TAUGHT = ' ส่วน Therefore (ดังนั้น) และ For example (ตัวอย่างเช่น) ไม่อยู่ในรายการคำเชื่อมที่เรียน'

const STARTER_EXPLAIN: Record<MapSentenceStarter, string> = {
  However: 'However = อย่างไรก็ตาม ใช้เมื่อประโยคนี้ต่างจากประโยคก่อน (เช่น มีส่วนที่ไม่เปลี่ยน)' + NOT_TAUGHT,
  'On the other hand': 'On the other hand = ในทางกลับกัน ใช้บอกอีกด้านที่ต่างจากประโยคก่อน' + NOT_TAUGHT,
  'In contrast': 'In contrast = ในทางตรงข้าม ใช้เทียบสิ่งที่ตรงข้ามกับประโยคก่อน' + NOT_TAUGHT,
  Likewise: 'Likewise = ในทำนองเดียวกัน ใช้เมื่อประโยคนี้เป็นการเปลี่ยนแปลงแบบเดียวกับประโยคก่อน' + NOT_TAUGHT,
  Similarly: 'Similarly = เช่นเดียวกัน ใช้เมื่อประโยคนี้เป็นการเปลี่ยนแปลงแบบเดียวกับประโยคก่อน' + NOT_TAUGHT,
  Interestingly: 'Interestingly = ที่น่าสนใจคือ ใช้ชี้รายละเอียดที่น่าสังเกตบนแผนที่' + NOT_TAUGHT,
  Surprisingly: 'Surprisingly = ที่น่าแปลกใจคือ ใช้ชี้รายละเอียดที่ไม่คาดคิดบนแผนที่' + NOT_TAUGHT,
  'It is interesting to note that':
    'It is interesting to note that = เป็นที่น่าสังเกตว่า ตามด้วยประโยคเต็มได้เลย (ไม่มีคอมมา)' + NOT_TAUGHT
}

const CONTRAST_EXPLAIN: Record<MapContrast, string> = {
  while: 'while = ในขณะที่ ใช้วางการเปลี่ยนแปลงสองจุดไว้ในประโยคเดียว (While S+V, S+V) ส่วน because (เพราะ) และ unless (เว้นแต่) ผิดความหมาย',
  whereas: 'whereas = ในขณะที่ ใช้วางการเปลี่ยนแปลงสองจุดไว้ในประโยคเดียว (Whereas S+V, S+V) ส่วน because (เพราะ) และ unless (เว้นแต่) ผิดความหมาย',
  although:
    'although = แม้ว่า ใช้เมื่อสองท่อนขัดกัน เช่น ส่วนหนึ่งไม่เปลี่ยน แต่อีกส่วนเปลี่ยน (Although S+V, S+V) ส่วน because (เพราะ) และ unless (เว้นแต่) ผิดความหมาย'
}

const OVERVIEW_NOUN: Record<MapOverviewNoun, { options: string[]; explain: string }> = {
  demolition: { options: ['demolition', 'decoration', 'declaration'], explain: 'demolition = การรื้อถอน (จาก demolish)' },
  destruction: { options: ['destruction', 'instruction', 'introduction'], explain: 'destruction = การทำลาย/รื้อทิ้ง (จาก destroy)' },
  removal: { options: ['removal', 'revival', 'refusal'], explain: 'removal = การรื้อออก/นำออกไป (จาก remove)' },
  relocation: { options: ['relocation', 'relaxation', 'reflection'], explain: 'relocation = การย้ายที่ตั้ง (จาก relocate / move)' },
  transformation: {
    options: ['transformation', 'transportation', 'translation'],
    explain: 'transformation of X into Y = การเปลี่ยน X ให้กลายเป็น Y (จาก transform / turn / change)'
  },
  conversion: {
    options: ['conversion', 'conversation', 'confusion'],
    explain: 'conversion of X into Y = การดัดแปลง X ให้เป็น Y (จาก convert)'
  },
  expansion: { options: ['expansion', 'explanation', 'expression'], explain: 'expansion = การขยาย (จาก expand / extend / enlarge)' },
  reduction: { options: ['reduction', 'production', 'introduction'], explain: 'reduction = การลดขนาด (จาก reduce)' },
  replacement: {
    options: ['replacement', 'requirement', 'retirement'],
    explain: 'replacement of X by Y = การแทนที่ X ด้วย Y (จาก replace … by)'
  },
  construction: { options: ['construction', 'instruction', 'destruction'], explain: 'construction = การสร้าง (จาก build / construct)' }
}

const verbExplain = (form: string, tense: MapTense): string => {
  const words = form.split(' ')
  const head = words[0]
  const passive = words.includes('been') || ((head === 'was' || head === 'were') && words.length > 1)
  const why =
    tense === 'past'
      ? 'ทั้งสองแผนที่เป็นปีในอดีต จึงเล่าด้วย past simple'
      : 'แผนที่เทียบอดีตกับสภาพปัจจุบัน จึงเล่าด้วย present perfect'
  const number =
    head === 'has' || head === 'was'
      ? ` — ประธานเอกพจน์ใช้ ${head}`
      : head === 'have' || head === 'were'
        ? ` — ประธานพหูพจน์ใช้ ${head}`
        : ''
  return `${why}${passive ? ' passive (ถูกกระทำ)' : ''}: ${form}${number}`
}

const PREP: Record<'by' | 'into', { options: string[]; explain: string }> = {
  by: { options: ['by', 'into', 'onto'], explain: 'replaced by = ถูกแทนที่ด้วย ต้องใช้ by เสมอ (ไม่ใช้ replaced into)' },
  into: {
    options: ['into', 'by', 'onto'],
    explain: 'transform / turn / convert / expand X into Y = เปลี่ยน X ให้กลายเป็น Y จึงใช้ into'
  }
}

/** Turn pieces into segments, numbering the blanks `${prefix}${n}` from `start`. */
function renderPieces(pieces: MapPiece[], prefix: string, counter: { n: number }, tense: MapTense): WgbSegment[] {
  const out: WgbSegment[] = []
  const id = () => `${prefix}${counter.n++}`
  pieces.forEach((piece, index) => {
    if (index > 0 || typeof piece !== 'string') out.push(t(' '))
    if (typeof piece === 'string') {
      out.push(t(index > 0 ? piece : ` ${piece}`))
    } else if ('verb' in piece) {
      out.push(
        typ(id(), piece.base, [piece.verb], piece.verb.includes(' ') ? 'v3-clause' : 'verb-tense', verbExplain(piece.verb, tense))
      )
    } else if ('feature' in piece) {
      out.push(typ(id(), 'feature', [piece.feature], 'word-choice', `เติม “${piece.feature}”`))
    } else if ('loc' in piece) {
      out.push(sel(id(), ['located in', 'situated in', 'placed on'], piece.loc, 'word-choice', 'ใช้ located in หรือ situated in เท่านั้น'))
    } else if ('unchanged' in piece) {
      out.push(sel(id(), ['unchanged', 'unchange', 'changing'], 'unchanged', 'word-choice', 'remained unchanged = ไม่เปลี่ยนแปลง'))
    } else if ('prep' in piece) {
      out.push(sel(id(), PREP[piece.prep].options, piece.prep, 'word-choice', PREP[piece.prep].explain))
    } else {
      out.push(sel(id(), piece.options, piece.pick, piece.focus ?? 'word-choice', piece.explain))
    }
  })
  return out
}

function renderMore(more: MapSentence[], prefix: string, counter: { n: number }, tense: MapTense): WgbSegment[] {
  return more.flatMap((sentence) => [
    t(' '),
    sel(`${prefix}${counter.n++}`, [sentence.starter, 'Therefore', 'For example'], sentence.starter, 'transition', STARTER_EXPLAIN[sentence.starter]),
    t(sentence.starter === 'It is interesting to note that' ? '' : ','),
    ...renderPieces(sentence.pieces, prefix, counter, tense),
    t('.')
  ])
}

/** Merge neighbouring text segments (so the article quiz sees whole phrases) and drop spaces before , and . */
const mergeText = (segments: WgbSegment[]): WgbSegment[] =>
  segments
    .reduce<WgbSegment[]>((acc, segment) => {
      const last = acc[acc.length - 1]
      if (segment.kind === 'text' && last?.kind === 'text') {
        acc[acc.length - 1] = t(last.text + segment.text)
      } else {
        acc.push(segment)
      }
      return acc
    }, [])
    .map((segment) => (segment.kind === 'text' ? t(segment.text.replace(/\s+([,.])/g, '$1')) : segment))

export function buildMapExercise(spec: MapExerciseSpec): WgbExercise {
  const p = spec.id.replace(/^gb-/, 'm')
  const introCounter = { n: 3 }
  const overviewCounter = { n: 0 }
  const body1Counter = { n: 2 }
  const body2Counter = { n: 2 }
  const [secondNoun, secondText] = spec.second
  const [thirdNoun, thirdText] = spec.third

  const introTail: WgbSegment[] = Array.isArray(spec.intro)
    ? [...renderPieces(spec.intro, `${p}-i`, introCounter, spec.tense), t('.')]
    : [
        t(' '),
        typ(`${p}-i2a`, 'place', [spec.intro.place], 'word-choice', `เติมชื่อสถานที่ “${spec.intro.place}”`),
        t(' from '),
        sel(`${p}-i2b`, [spec.intro.from, '1900', '2050'], spec.intro.from, 'word-choice', `ปี/ช่วงเริ่มต้นคือ ${spec.intro.from}`),
        t(' to '),
        sel(`${p}-i2c`, [spec.intro.to, 'yesterday', 'never'], spec.intro.to, 'word-choice', `ปี/ช่วงสิ้นสุดคือ ${spec.intro.to}`),
        t('.')
      ]

  return {
    id: spec.id,
    promptId: spec.promptId,
    steps: [
      {
        id: `${p}-intro`,
        role: 'intro',
        labelTh: ROLE_LABEL_TH.intro,
        hintTh: HINT_PARAPHRASE,
        segments: mergeText([
          t('The '),
          sel(`${p}-i0`, ['maps', 'charts', 'tables'], 'maps', 'paraphrase', 'แผนที่เปรียบเทียบใช้ maps ตามแบบเรียน map question'),
          t(' '),
          sel(
            `${p}-i1`,
            ['compare', 'argue', 'promise'],
            'compare',
            'paraphrase',
            'compare the transformation = เปรียบเทียบการเปลี่ยนแปลงตามแบบแผนแผนที่'
          ),
          t(' the '),
          sel(
            `${p}-i2`,
            ['transformation', 'celebration', 'temperature'],
            'transformation',
            'paraphrase',
            'transformation = การเปลี่ยนแปลงของสถานที่ ตรงแบบแผนแผนที่'
          ),
          t(' of'),
          ...introTail
        ])
      },
      {
        id: `${p}-overview`,
        role: 'overview',
        labelTh: ROLE_LABEL_TH.overview,
        hintTh: HINT_CONJUGATE,
        segments: mergeText([
          ...overviewOpener(p),
          sel(
            `${p}-o${overviewCounter.n++}`,
            ['various', 'variety', 'vary'],
            'various',
            'word-choice',
            'various + คำนามพหูพจน์ = หลากหลาย (adjective) ส่วน variety เป็นคำนาม และ vary เป็นกริยา'
          ),
          t(' '),
          sel(
            `${p}-o${overviewCounter.n++}`,
            ['transformations', 'temperatures', 'celebrations'],
            'transformations',
            'word-choice',
            'transformations = การเปลี่ยนแปลงหลายจุด ตามแบบแผน overview ของแผนที่'
          ),
          t(' '),
          spec.tense === 'perfect'
            ? typ(
                `${p}-o${overviewCounter.n++}`,
                'take',
                ['have taken place'],
                'v3-clause',
                'แผนที่เทียบอดีตกับสภาพปัจจุบัน (today) จึงใช้ present perfect: have taken place (= ได้เกิดขึ้น) ประธาน transformations เป็นพหูพจน์จึงใช้ have'
              )
            : typ(
                `${p}-o${overviewCounter.n++}`,
                'take',
                ['took place'],
                'verb-tense',
                'ทั้งสองแผนที่เป็นปีในอดีต จึงใช้ past simple: take -> took place (= เกิดขึ้น)'
              ),
          t(', including the '),
          sel(
            `${p}-o${overviewCounter.n++}`,
            ['addition', 'additioning', 'add'],
            'addition',
            'word-choice',
            'the addition of = การเพิ่มสิ่งก่อสร้างใหม่ (จาก add / build / construct)'
          ),
          t(` of ${spec.added}, the `),
          sel(`${p}-o${overviewCounter.n++}`, OVERVIEW_NOUN[secondNoun].options, secondNoun, 'word-choice', OVERVIEW_NOUN[secondNoun].explain),
          t(` of ${secondText}, and the `),
          sel(`${p}-o${overviewCounter.n++}`, OVERVIEW_NOUN[thirdNoun].options, thirdNoun, 'word-choice', OVERVIEW_NOUN[thirdNoun].explain),
          t(` of ${thirdText}.`)
        ])
      },
      {
        id: `${p}-body1`,
        role: 'body1',
        labelTh: ROLE_LABEL_TH.body1,
        hintTh: HINT_CONJUGATE,
        segments: mergeText([
          sel(
            `${p}-b0`,
            ['Starting with', 'In terms of', 'Despite'],
            'Starting with',
            'transition',
            'Map Body 1 ต้องเปิดด้วย Starting with + ทิศทางเท่านั้น'
          ),
          t(' '),
          sel(
            `${p}-b1`,
            [
              'the northern part of the map',
              'the western part of the map',
              'the eastern section of the map',
              'the southern section of the map'
            ],
            spec.body1.area,
            'word-choice',
            'Body 1 ใช้ northern หรือ western part of the map ตามแบบเรียน'
          ),
          t(', '),
          sel(`${p}-b${body1Counter.n++}`, [spec.body1.contrast, 'because', 'unless'], spec.body1.contrast, 'transition', CONTRAST_EXPLAIN[spec.body1.contrast]),
          ...renderPieces(spec.body1.first, `${p}-b`, body1Counter, spec.tense),
          t('.'),
          ...renderMore(spec.body1.more, `${p}-b`, body1Counter, spec.tense)
        ])
      },
      {
        id: `${p}-body2`,
        role: 'body2',
        labelTh: ROLE_LABEL_TH.body2,
        hintTh: HINT_CONJUGATE,
        segments: mergeText([
          sel(
            `${p}-c0`,
            ['In terms of', 'Starting with', 'Despite'],
            'In terms of',
            'transition',
            'Map Body 2 ต้องเปิดด้วย In terms of + ทิศทางเท่านั้น'
          ),
          t(' '),
          sel(
            `${p}-c1`,
            [
              'the eastern side of the map',
              'the eastern section of the map',
              'the southern section of the map',
              'the northern part of the map',
              'the western part of the map'
            ],
            spec.body2.area,
            'word-choice',
            'Body 2 ใช้ eastern side/section หรือ southern section of the map ตามแบบเรียน'
          ),
          t(', '),
          sel(`${p}-c${body2Counter.n++}`, [spec.body2.contrast, 'because', 'unless'], spec.body2.contrast, 'transition', CONTRAST_EXPLAIN[spec.body2.contrast]),
          ...renderPieces(spec.body2.first, `${p}-c`, body2Counter, spec.tense),
          t('.'),
          ...renderMore(spec.body2.more, `${p}-c`, body2Counter, spec.tense)
        ])
      }
    ]
  }
}

const ARTICLE_EXPLAIN: Record<'a' | 'an' | 'the', string> = {
  a: 'ใช้ a หน้าคำนามนับได้เอกพจน์ที่ยังไม่เจาะจง และขึ้นต้นด้วยเสียงพยัญชนะ',
  an: 'ใช้ an หน้าคำนามนับได้เอกพจน์ที่ยังไม่เจาะจง และขึ้นต้นด้วยเสียงสระ',
  the: 'ใช้ the เมื่อพูดถึงสิ่งที่เจาะจงหรือถูกกล่าวถึงแล้วในแผนที่/ประโยค'
}

type ArticleHit = {
  start: number
  length: number
  surface: string
  canonical: 'a' | 'an' | 'the'
  globalIndex: number
}

/** Turn ~50% of a/an/the in map essays into select or fill-in quizzes. Idempotent. */
export function quizMapArticles(exercise: WgbExercise): WgbExercise {
  const alreadyQuizzed = exercise.steps.some((step) =>
    step.segments.some(
      (segment) => segment.kind === 'blank' && segment.blank.focus === 'article'
    )
  )
  if (alreadyQuizzed) return exercise

  let globalArticleIndex = 0
  let blankSerial = 0

  const steps = exercise.steps.map((step) => ({
    ...step,
    segments: step.segments.flatMap((segment) => {
      if (segment.kind !== 'text') return [segment]

      const hits: ArticleHit[] = []
      for (const match of segment.text.matchAll(/\b(a|an|the)\b/gi)) {
        if (match.index === undefined) continue
        hits.push({
          start: match.index,
          length: match[0].length,
          surface: match[0],
          canonical: match[0].toLowerCase() as 'a' | 'an' | 'the',
          globalIndex: globalArticleIndex
        })
        globalArticleIndex += 1
      }

      const selected = hits.filter((hit) => hit.globalIndex % 2 === 1)
      if (!selected.length) return [segment]

      const pieces: WgbSegment[] = []
      let cursor = 0
      for (const hit of selected) {
        if (hit.start > cursor) {
          pieces.push({ kind: 'text', text: segment.text.slice(cursor, hit.start) })
        }
        blankSerial += 1
        const blankId = `${exercise.id}-article-${blankSerial}`
        if (blankSerial % 2 === 1) {
          pieces.push({
            kind: 'blank',
            blank: {
              kind: 'select',
              id: blankId,
              options: [...new Set(['a', 'an', 'the', hit.surface])],
              answer: hit.surface,
              focus: 'article',
              explain: ARTICLE_EXPLAIN[hit.canonical]
            }
          })
        } else {
          pieces.push({
            kind: 'blank',
            blank: {
              kind: 'type',
              id: blankId,
              base: 'a/an/the',
              answers: [hit.surface],
              focus: 'article',
              explain: ARTICLE_EXPLAIN[hit.canonical]
            }
          })
        }
        cursor = hit.start + hit.length
      }
      if (cursor < segment.text.length) {
        pieces.push({ kind: 'text', text: segment.text.slice(cursor) })
      }
      return pieces
    })
  }))

  return { ...exercise, steps }
}


// Hand-written map exercises (listed in WRITING_GUIDED_BUILDERS, not in the extra list below).
export const TOWN_CENTRE_MAP_EXERCISE: WgbExercise = buildMapExercise({
  id: 'gb-town-centre',
  promptId: 'map-town-centre',
  tense: 'past',
  intro: [
    'a town',
    pick('centre', ['centre', 'century', 'ceremony'], 'town centre = ใจกลางเมือง ตรงกับโจทย์ ส่วน century/ceremony คนละความหมาย'),
    'from',
    pick('2005', ['2005', '1995', '2015'], 'ปีเริ่มต้นคือ 2005'),
    'to',
    pick('2025', ['2025', '2010', '2035'], 'ปีสิ้นสุดคือ 2025')
  ],
  added: 'residential housing and a civic centre',
  second: ['demolition', 'the shopping mall'],
  third: ['transformation', 'the industrial zone into a tech park'],
  body1: {
    area: 'the northern part of the map',
    contrast: 'while',
    first: ['the shopping mall', v('was replaced', 'replace'), BY, f('residential housing'), ',', f('the car park'), v('was turned', 'turn'), INTO, f('a civic centre')],
    more: [
      { starter: 'Interestingly', pieces: ['the civic centre', v('was extended', 'extend'), 'onto the eastern part of the former mall site'] },
      { starter: 'However', pieces: ['the new housing', v('took', 'take'), 'up less space than the shopping mall'] }
    ]
  },
  body2: {
    area: 'the southern section of the map',
    contrast: 'while',
    first: [
      f('the industrial zone'),
      LOCATED,
      'the southwest',
      v('was transformed', 'transform'),
      INTO,
      f('a tech park'),
      ',',
      f('the market and the open space'),
      v('were replaced', 'replace'),
      BY,
      f('a library and a park')
    ],
    more: [
      { starter: 'Interestingly', pieces: ['the library and the park', v('were', 'be'), 'each built across both the old market and the open space'] },
      { starter: 'It is interesting to note that', pieces: ['the tech park', v('kept', 'keep'), 'exactly the same size as the old industrial zone'] }
    ]
  }
})

export const ISLAND_RESORT_MAP_EXERCISE: WgbExercise = buildMapExercise({
  id: 'gb-island-resort',
  promptId: 'map-island-resort',
  tense: 'perfect',
  intro: [
    'a small island',
    pick('before', ['before', 'since', 'until'], 'before and after = ก่อนและหลัง ใช้เทียบสองช่วงเวลา ส่วน since (ตั้งแต่) และ until (จนกระทั่ง) ไม่เข้ากับคู่ before … after'),
    'and after the',
    pick('construction', ['construction', 'destruction', 'instruction'], 'construction = การก่อสร้างรีสอร์ท ตรงกับโจทย์ ส่วน destruction/instruction คนละความหมาย'),
    'of a',
    pick('tourist resort', ['tourist resort', 'train station', 'town centre'], 'tourist resort = รีสอร์ทนักท่องเที่ยวตามโจทย์')
  ],
  added: 'a reception building and a restaurant',
  second: ['construction', 'guest huts'],
  third: ['transformation', 'part of the open land into a pier'],
  body1: {
    area: 'the northern part of the map',
    contrast: 'while',
    first: [
      'the open land in the northwest',
      v('has been replaced', 'replace'),
      BY,
      f('a reception building'),
      ',',
      f('the land next to it'),
      v('has been transformed', 'transform'),
      INTO,
      f('a restaurant')
    ],
    more: [
      { starter: 'Similarly', pieces: ['guest huts', v('have been built', 'build'), 'in the northeast corner'] },
      { starter: 'It is interesting to note that', pieces: ['the three new buildings', v('have been placed', 'place'), 'side by side in a row'] }
    ]
  },
  body2: {
    area: 'the southern section of the map',
    contrast: 'although',
    first: [f('the beach'), v('has remained', 'remain'), UNCHANGED, ',', 'the open land in the east', v('has been transformed', 'transform'), INTO, f('a pier')],
    more: [
      { starter: 'However', pieces: ['a smaller area of open land', v('has been kept', 'keep'), 'to the west of the pier'] },
      { starter: 'Interestingly', pieces: ['the number of trees', v('has fallen', 'fall'), 'from five to three'] }
    ]
  }
})

export const EXTRA_MAP_GUIDED_BUILDERS: WgbExercise[] = [
  buildMapExercise({
    id: 'gb-grange-park',
    promptId: 'map-grange-park',
    tense: 'perfect',
    intro: { place: 'Grange Park', from: '1920', to: 'today' },
    added: 'a café and a west entrance',
    second: ['replacement', 'the stage seating by an amphitheatre'],
    third: ['transformation', 'the rose garden into a children’s play area'],
    body1: {
      area: 'the western part of the map',
      contrast: 'although',
      first: [f('the glasshouse'), LOCATED, 'the southwest', v('has remained', 'remain'), UNCHANGED, ',', 'the stage and seats', v('have been replaced', 'replace'), BY, f('a café')],
      more: [
        { starter: 'Interestingly', pieces: ['a new entrance', v('has been added', 'add'), 'on the western edge, leading in from Eldon Street'] },
        { starter: 'It is interesting to note that', pieces: ['the fountain in the centre', v('has been converted', 'convert'), INTO, 'a water feature'] }
      ]
    },
    body2: {
      area: 'the eastern section of the map',
      contrast: 'while',
      first: [
        'the other stage and seats',
        v('have been replaced', 'replace'),
        BY,
        f('an amphitheatre'),
        ',',
        f('the rose garden'),
        SITUATED,
        'the southeast',
        v('has been transformed', 'transform'),
        INTO,
        f('a children’s play area')
      ],
      more: [
        { starter: 'Interestingly', pieces: ['the amphitheatre', v('has been built', 'build'), 'on a larger site than the old stage'] },
        { starter: 'Surprisingly', pieces: ['the play area', v('has kept', 'keep'), 'exactly the same size as the old rose garden'] }
      ]
    }
  }),
  buildMapExercise({
    id: 'gb-riverside-village',
    promptId: 'map-riverside-village',
    tense: 'past',
    intro: { place: 'the village of Elmford', from: '1990', to: '2015' },
    added: 'a supermarket and a leisure centre',
    second: ['construction', 'a new road'],
    third: ['transformation', 'the farmland into housing estates'],
    body1: {
      area: 'the northern part of the map',
      contrast: 'while',
      first: ['the farmland', v('was replaced', 'replace'), BY, f('two housing estates'), ',', f('the River Lea'), 'beside it', v('remained', 'remain'), UNCHANGED],
      more: [
        { starter: 'Interestingly', pieces: ['a new road', v('was built', 'build'), 'from these estates down to the main road'] },
        { starter: 'It is interesting to note that', pieces: ['the estates', v('covered', 'cover'), 'the whole area north of the village, right up to the river'] }
      ]
    },
    body2: {
      area: 'the southern section of the map',
      contrast: 'whereas',
      first: ['the old shop', v('was replaced', 'replace'), BY, f('a supermarket'), ',', f('the empty land below it'), v('was transformed', 'transform'), INTO, f('a leisure centre')],
      more: [
        { starter: 'However', pieces: ['the main road and the bridge over the River Lea', v('remained', 'remain'), UNCHANGED] },
        { starter: 'Similarly', pieces: ['the original houses in the southwest', v('were kept', 'keep'), ', although they covered a slightly smaller area'] }
      ]
    }
  }),
  buildMapExercise({
    id: 'gb-school-campus',
    promptId: 'map-school-campus',
    tense: 'past',
    intro: { place: 'a school campus', from: '2000', to: '2020' },
    added: 'a sports hall and a library',
    second: ['relocation', 'the car park'],
    third: ['transformation', 'the garden into a science block'],
    body1: {
      area: 'the northern part of the map',
      contrast: 'although',
      first: [f('the main building'), LOCATED, 'the centre', v('remained', 'remain'), UNCHANGED, ',', 'the playground', v('was replaced', 'replace'), BY, f('a sports hall')],
      more: [
        { starter: 'Similarly', pieces: ['the garden to the east of the main building', v('was transformed', 'transform'), INTO, 'a science block'] },
        { starter: 'Interestingly', pieces: ['three of the four trees around the garden', v('were removed', 'remove')] }
      ]
    },
    body2: {
      area: 'the southern section of the map',
      contrast: 'whereas',
      first: ['the old car park', v('was replaced', 'replace'), BY, f('a library'), ',', f('a new car park'), v('was built', 'build'), 'to the west of the main building'],
      more: [
        { starter: 'Interestingly', pieces: ['the library', v('was built', 'build'), 'on only the western part of the old car park site'] },
        { starter: 'It is interesting to note that', pieces: ['a short path', v('was added', 'add'), 'to link the new car park to the main building'] },
        { starter: 'However', pieces: ['School Road', v('remained', 'remain'), UNCHANGED] }
      ]
    }
  }),
  buildMapExercise({
    id: 'gb-hospital-site',
    promptId: 'map-hospital-site',
    tense: 'perfect',
    intro: { place: "St Mary's Hospital", from: '1985', to: 'today' },
    added: 'an outpatient wing',
    second: ['relocation', 'the staff car park to the west'],
    third: ['construction', 'a café with a garden'],
    body1: {
      area: 'the western part of the map',
      contrast: 'while',
      first: [
        'the empty land beside the hospital',
        v('has been turned', 'turn'),
        INTO,
        f('a new staff car park'),
        ',',
        f('the main hospital'),
        LOCATED,
        'the centre',
        v('has remained', 'remain'),
        UNCHANGED
      ],
      more: [
        { starter: 'Similarly', pieces: ['the gardens to the north of it', v('have remained', 'remain'), 'almost the same'] },
        { starter: 'Interestingly', pieces: ['a short path', v('has been added', 'add'), 'to link the new car park to the hospital'] }
      ]
    },
    body2: {
      area: 'the eastern section of the map',
      contrast: 'whereas',
      first: [
        'the old staff car park',
        v('has been replaced', 'replace'),
        BY,
        f('an outpatient wing'),
        ',',
        f('the empty area to the north of it'),
        v('has been transformed', 'transform'),
        INTO,
        f('a café with a garden')
      ],
      more: [
        {
          starter: 'It is interesting to note that',
          pieces: [
            'the outpatient wing is slightly',
            pick('larger', ['larger', 'largest', 'large'], 'larger than = ใหญ่กว่า ใช้ขั้นกว่าเมื่อเทียบสองสิ่ง (ตึกใหม่กับลานจอดรถเดิม) ส่วน largest ใช้เทียบสามสิ่งขึ้นไป และ large ไม่ได้เทียบ'),
            'than the car park it replaced'
          ]
        },
        { starter: 'Similarly', pieces: ['a new path', v('has been added', 'add'), 'to link this wing to the main hospital'] }
      ]
    }
  }),
  buildMapExercise({
    id: 'gb-harbour-town',
    promptId: 'map-harbour-town',
    tense: 'past',
    intro: { place: 'the harbour of Porthaven', from: '1995', to: '2010' },
    added: 'a marina, a hotel and shops',
    second: ['demolition', 'the warehouses'],
    third: ['transformation', 'the open land into a car park'],
    body1: {
      area: 'the northern part of the map',
      contrast: 'while',
      first: ['the open land', v('was turned', 'turn'), INTO, f('a car park'), ',', f('the warehouses'), v('were replaced', 'replace'), BY, f('public gardens')],
      more: [
        { starter: 'However', pieces: ['Quay Road', v('remained', 'remain'), UNCHANGED, ', separating this area from the waterfront'] },
        {
          starter: 'Surprisingly',
          pieces: ['the three trees on the open land', v('were removed', 'remove'), ', while four new trees', v('were planted', 'plant'), 'around the gardens']
        }
      ]
    },
    body2: {
      area: 'the southern section of the map',
      contrast: 'whereas',
      first: ['the fishing docks', v('were transformed', 'transform'), INTO, f('a marina'), ',', f('the fish market'), v('was replaced', 'replace'), BY, f('a hotel and shops')],
      more: [
        { starter: 'Interestingly', pieces: ['the hotel', v('was built', 'build'), 'on the western part of the old market site, with the shops beside it'] },
        { starter: 'It is interesting to note that', pieces: ['a short path', v('was added', 'add'), 'to link the car park with the marina'] }
      ]
    }
  }),
  buildMapExercise({
    id: 'gb-city-library',
    promptId: 'map-city-library',
    tense: 'past',
    intro: { place: 'a city library', from: '2010', to: '2024' },
    added: 'a computer area and a children’s section',
    second: ['reduction', 'the reading hall'],
    third: ['transformation', 'the newspaper room into a café'],
    body1: {
      area: 'the northern part of the map',
      contrast: 'while',
      first: [
        'part of the book shelf area in the northeast',
        v('was transformed', 'transform'),
        INTO,
        f('a computer area'),
        ',',
        f('the reading hall'),
        v('was reduced', 'reduce'),
        'in size'
      ],
      more: [
        { starter: 'Similarly', pieces: ['the remaining book shelves', v('were moved', 'move'), 'to a smaller space in the middle'] },
        { starter: 'However', pieces: ['the reading hall', v('remained', 'remain'), 'the largest room in the library'] }
      ]
    },
    body2: {
      area: 'the southern section of the map',
      contrast: 'whereas',
      first: ['the newspaper room', v('was replaced', 'replace'), BY, f('a café'), ',', f('the storage room'), v('was transformed', 'transform'), INTO, f('a children’s section')],
      more: [
        { starter: 'However', pieces: ['the office in the southeast corner', v('remained', 'remain'), UNCHANGED] },
        {
          starter: 'It is interesting to note that',
          pieces: ['the café and the children’s section', v('occupied', 'occupy'), 'exactly the same spaces as the rooms they replaced']
        }
      ]
    }
  }),
  buildMapExercise({
    id: 'gb-farm-site',
    promptId: 'map-farm-site',
    tense: 'past',
    intro: { place: 'a farmland site', from: '1995', to: '2020' },
    added: 'housing and a shopping centre',
    second: ['removal', 'the crop fields'],
    third: ['transformation', 'the farm track into a lake'],
    body1: {
      area: 'the northern part of the map',
      contrast: 'while',
      first: [
        'the crop fields in the west',
        v('were replaced', 'replace'),
        BY,
        f('housing'),
        ',',
        f('those in the east'),
        v('were transformed', 'transform'),
        INTO,
        f('a shopping centre and a park')
      ],
      more: [
        { starter: 'Interestingly', pieces: ['the shopping centre', v('was placed', 'place'), 'between the housing and the park'] },
        { starter: 'It is interesting to note that', pieces: ['Farm Road', v('was renamed', 'rename'), 'Main Road, although it kept the same route'] }
      ]
    },
    body2: {
      area: 'the southern section of the map',
      contrast: 'whereas',
      first: ['the barn', v('was replaced', 'replace'), BY, f('more housing'), ',', f('the farmhouse'), v('was demolished', 'demolish'), 'to make way for', f('a car park')],
      more: [
        { starter: 'Interestingly', pieces: ['this housing', v('was extended', 'extend'), 'onto part of the old farmhouse site'] },
        { starter: 'Similarly', pieces: ['the farm track in the southeast corner', v('was turned', 'turn'), INTO, 'a lake, directly below the new park'] }
      ]
    }
  }),
  buildMapExercise({
    id: 'gb-sports-centre',
    promptId: 'map-sports-centre',
    tense: 'past',
    intro: { place: 'a sports centre', from: '2005', to: '2025' },
    added: 'a gym and a café',
    second: ['replacement', 'the tennis courts by an indoor pool'],
    third: ['removal', 'the car park'],
    body1: {
      area: 'the northern part of the map',
      contrast: 'while',
      first: ['the outdoor tennis courts', v('were replaced', 'replace'), BY, f('an indoor pool'), ',', f('the main hall'), v('was reduced', 'reduce'), 'in size'],
      more: [
        { starter: 'Interestingly', pieces: ['the pool', v('was extended', 'extend'), 'onto the eastern part of the former main hall'] },
        { starter: 'It is interesting to note that', pieces: ['the pool', v('became', 'become'), 'the same size as the main hall'] }
      ]
    },
    body2: {
      area: 'the southern section of the map',
      contrast: 'whereas',
      first: ['the car park', v('was replaced', 'replace'), BY, f('a gym and a café'), ',', f('the changing rooms'), v('were made', 'make'), 'smaller'],
      more: [
        {
          starter: 'Interestingly',
          pieces: ['the gym', v('was built', 'build'), 'between the changing rooms and the café, partly on the old changing room area']
        },
        { starter: 'Surprisingly', pieces: ['no new car park', v('was built', 'build'), 'anywhere on the site'] }
      ]
    }
  }),
  buildMapExercise({
    id: 'gb-university-campus',
    promptId: 'map-university-campus',
    tense: 'past',
    intro: { place: 'part of a university campus', from: '2000', to: '2020' },
    added: 'student flats and a research lab',
    second: ['replacement', 'the car park by a bike shelter'],
    third: ['expansion', 'the canteen into a student hub'],
    body1: {
      area: 'the northern part of the map',
      contrast: 'while',
      first: [
        'the open space',
        v('was replaced', 'replace'),
        BY,
        f('student flats and a research lab'),
        ',',
        f('the lecture hall'),
        v('was reduced', 'reduce'),
        'in size'
      ],
      more: [
        { starter: 'Interestingly', pieces: ['the flats', v('were built', 'build'), 'partly on the eastern side of the old lecture hall'] },
        { starter: 'It is interesting to note that', pieces: ['the research lab', v('was placed', 'place'), 'in the northeast corner, next to the flats'] }
      ]
    },
    body2: {
      area: 'the southern section of the map',
      contrast: 'whereas',
      first: ['the canteen', v('was expanded', 'expand'), INTO, f('a larger student hub'), ',', f('the car park'), v('was replaced', 'replace'), BY, f('a bike shelter')],
      more: [
        { starter: 'However', pieces: ['the library', v('remained', 'remain'), 'between these two buildings, although it was moved slightly to the east'] },
        { starter: 'Surprisingly', pieces: ['the student hub', v('became', 'become'), 'the largest building on this part of the campus'] }
      ]
    }
  }),
  buildMapExercise({
    id: 'gb-seaside-village',
    promptId: 'map-seaside-village',
    tense: 'perfect',
    intro: { place: 'a seaside village', from: '1980', to: 'today' },
    added: 'a hotel and holiday apartments',
    second: ['relocation', 'the shop'],
    third: ['replacement', 'the fishing docks by restaurants and a promenade'],
    body1: {
      area: 'the northern part of the map',
      contrast: 'while',
      first: ['the houses', v('have been turned', 'turn'), INTO, f('holiday apartments'), ',', f('the old shop'), v('has been replaced', 'replace'), BY, f('a hotel')],
      more: [
        { starter: 'Interestingly', pieces: ['a new shop', v('has been built', 'build'), 'further east, in the northeast corner'] },
        { starter: 'However', pieces: ['the holiday apartments', v('have been limited', 'limit'), 'to a smaller area than the original houses'] }
      ]
    },
    body2: {
      area: 'the southern section of the map',
      contrast: 'whereas',
      first: [
        'the fishing docks',
        v('have been transformed', 'transform'),
        INTO,
        f('restaurants and a promenade'),
        ',',
        f('the beach'),
        v('has been reduced', 'reduce'),
        'slightly in size'
      ],
      more: [
        {
          starter: 'Interestingly',
          pieces: ['the restaurants', v('have been built', 'build'), 'on the western part of the old docks, with the promenade to their east']
        },
        { starter: 'It is interesting to note that', pieces: ['a tree', v('has been planted', 'plant'), 'on the new promenade'] },
        { starter: 'However', pieces: ['the sea', v('has remained', 'remain'), UNCHANGED] }
      ]
    }
  }),
  buildMapExercise({
    id: 'gb-shopping-mall',
    promptId: 'map-shopping-mall',
    tense: 'past',
    intro: { place: 'a shopping mall', from: '2012', to: '2024' },
    added: 'a cinema and a food court',
    second: ['reduction', 'the outdoor car park'],
    third: ['construction', 'a multi-storey car park'],
    body1: {
      area: 'the northern part of the map',
      contrast: 'while',
      first: ['part of the retail area', v('was replaced', 'replace'), BY, f('a cinema'), ',', f('the department store'), v('was reduced', 'reduce'), 'in size'],
      more: [
        { starter: 'Similarly', pieces: ['the remaining retail stores', v('were made', 'make'), 'smaller'] },
        { starter: 'Interestingly', pieces: ['the cinema', v('was placed', 'place'), 'between the retail stores and the department store'] }
      ]
    },
    body2: {
      area: 'the southern section of the map',
      contrast: 'whereas',
      first: [
        'the eastern end of the outdoor car park',
        v('was replaced', 'replace'),
        BY,
        f('a multi-storey car park'),
        ',',
        f('the northern part of it'),
        v('was transformed', 'transform'),
        INTO,
        f('a food court and a roof garden')
      ],
      more: [
        { starter: 'Interestingly', pieces: ['the multi-storey car park', v('was built', 'build'), 'directly below the department store'] },
        { starter: 'However', pieces: ['a narrow strip of outdoor parking', v('remained', 'remain'), 'below the food court and the roof garden'] }
      ]
    }
  }),
  buildMapExercise({
    id: 'gb-train-station',
    promptId: 'map-train-station',
    tense: 'past',
    intro: { place: 'a train station', from: '2000', to: '2020' },
    added: 'coffee shops and bike parking',
    second: ['reduction', 'the waiting room'],
    third: ['transformation', 'the ticket hall into a main concourse'],
    body1: {
      area: 'the northern part of the map',
      contrast: 'while',
      first: [
        'the ticket hall',
        v('was transformed', 'transform'),
        INTO,
        f('a main concourse'),
        ',',
        f('the waiting room'),
        v('was reduced', 'reduce'),
        'to half of its original size'
      ],
      more: [
        { starter: 'Interestingly', pieces: ['coffee shops', v('were built', 'build'), 'between these two areas, on the western part of the old waiting room'] },
        { starter: 'It is interesting to note that', pieces: ['the new concourse', v('was', 'be'), 'slightly smaller than the old ticket hall'] }
      ]
    },
    body2: {
      area: 'the southern section of the map',
      contrast: 'although',
      first: [f('the platforms'), v('remained', 'remain'), 'in the same position', ',', 'they', v('were shortened', 'shorten'), 'at the eastern end'],
      more: [
        { starter: 'Interestingly', pieces: ['this space', v('was turned', 'turn'), INTO, 'bike parking, directly below the waiting room'] },
        { starter: 'However', pieces: ['the platforms', v('remained', 'remain'), 'the largest area in the station'] }
      ]
    }
  }),
  buildMapExercise({
    id: 'gb-zoo-site',
    promptId: 'map-zoo-site',
    tense: 'past',
    intro: { place: 'a zoo', from: '1990', to: '2015' },
    added: 'a visitor centre and a café',
    second: ['demolition', 'the small cages'],
    third: ['transformation', 'the open yards into safari and wetland habitats'],
    body1: {
      area: 'the northern part of the map',
      contrast: 'while',
      first: ['the entrance area', v('was turned', 'turn'), INTO, f('a visitor centre'), ',', f('the small cages'), v('were replaced', 'replace'), BY, f('a café')],
      more: [
        { starter: 'Similarly', pieces: ['the bird house', v('was expanded', 'expand'), INTO, 'a larger aviary'] },
        { starter: 'Interestingly', pieces: ['this aviary', v('was extended', 'extend'), 'westwards onto part of the old cage area'] }
      ]
    },
    body2: {
      area: 'the southern section of the map',
      contrast: 'whereas',
      first: [
        'the western part of the open yards',
        v('was transformed', 'transform'),
        INTO,
        f('a safari habitat'),
        ',',
        f('the eastern part'),
        v('was turned', 'turn'),
        INTO,
        f('a wetland habitat')
      ],
      more: [
        { starter: 'Interestingly', pieces: ['both habitats', v('were extended', 'extend'), 'further north than the old yards'] },
        { starter: 'It is interesting to note that', pieces: ['the number of trees in this area', v('rose', 'rise'), 'from three to four'] }
      ]
    }
  }),
  buildMapExercise({
    id: 'gb-factory-site',
    promptId: 'map-factory-site',
    tense: 'past',
    intro: { place: 'a factory site', from: '2005', to: '2022' },
    added: 'a café and shop',
    second: ['conversion', 'the factory and warehouse into loft apartments and art studios'],
    third: ['transformation', 'the loading bay into a riverside walkway'],
    body1: {
      area: 'the northern part of the map',
      contrast: 'while',
      first: ['the factory building', v('was converted', 'convert'), INTO, f('loft apartments'), ',', f('the warehouse'), v('was replaced', 'replace'), BY, f('art studios')],
      more: [
        {
          starter: 'Interestingly',
          pieces: ['a café with a shop', v('was added', 'add'), 'in the northeast corner, on the eastern part of the old warehouse site']
        },
        { starter: 'However', pieces: ['the loft apartments', v('took', 'take'), 'up less space than the old factory building'] }
      ]
    },
    body2: {
      area: 'the southern section of the map',
      contrast: 'although',
      first: [f('the river'), v('remained', 'remain'), 'in the same place', ',', 'the loading bay', v('was transformed', 'transform'), INTO, f('a riverside walkway')],
      more: [
        { starter: 'Interestingly', pieces: ['three trees', v('were planted', 'plant'), 'along the length of the new walkway'] },
        { starter: 'However', pieces: ['the walkway', v('was', 'be'), 'narrower than the old loading bay'] }
      ]
    }
  }),
  buildMapExercise({
    id: 'gb-community-centre',
    promptId: 'map-community-centre',
    tense: 'perfect',
    intro: { place: 'a community centre', from: '1998', to: 'today' },
    added: 'a youth club and a playground',
    second: ['reduction', 'the car park'],
    third: ['transformation', 'the storage room into a multipurpose hall'],
    body1: {
      area: 'the northern part of the map',
      contrast: 'while',
      first: [
        'the western part of the office',
        v('has been replaced', 'replace'),
        BY,
        f('a youth club'),
        ',',
        f('the main hall'),
        v('has been reduced', 'reduce'),
        'in size'
      ],
      more: [
        { starter: 'Similarly', pieces: ['the office', v('has been reduced', 'reduce'), 'to a smaller room in the northeast corner'] },
        { starter: 'It is interesting to note that', pieces: ['the youth club', v('has been built', 'build'), 'between the main hall and the office'] }
      ]
    },
    body2: {
      area: 'the southern section of the map',
      contrast: 'whereas',
      first: [
        'the storage room',
        v('has been transformed', 'transform'),
        INTO,
        f('a multipurpose hall'),
        ',',
        f('the western part of the car park'),
        v('has been replaced', 'replace'),
        BY,
        f('a playground')
      ],
      more: [
        { starter: 'However', pieces: ['a smaller car park', v('has remained', 'remain'), 'in the southeast corner'] },
        { starter: 'Interestingly', pieces: ['the multipurpose hall', v('has been made', 'make'), 'slightly smaller than the old storage room'] }
      ]
    }
  })
].map(quizMapArticles)
