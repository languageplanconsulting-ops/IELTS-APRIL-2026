/**
 * Compact guided builders for newly added Task 1 prompts.
 * Pattern-matched to existing teacher essay structure (intro → overview → body1 → body2).
 */
import type { WgbExercise, WgbFocus, WgbSegment, WgbStep } from './writingGuidedBuilder'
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

type TimelineSpec = {
  id: string
  promptId: string
  chartNoun: 'line graph' | 'bar chart' | 'table'
  /** "the number of … / the amount of … / the percentage of …" */
  subject: string
  /** Unit after "measured in", e.g. "percentages" / "millions of people" */
  unit: string
  fromYear: string
  midYear: string
  peakYear: string
  toYear: string
  /** Noun phrase used as subject, e.g. "spending on plant-based protein" / "online learning" */
  risingNoun: string
  /** Short phrase after "that of", e.g. "meat" / "in-person classes" */
  thatOfFalling: string
  /** Noun for "this figure for X" in body 2 */
  fallingNoun: string
  startRising: string
  startFalling: string
  midRising: string
  midFalling: string
  peakRising: string
  endRising?: string
  endFalling: string
  lowFalling?: string
  lowYear?: string
  riseAdv: string
  declineAdv: string
  increaseAdv: string
  dropAdv: string
  /** Short name after "the figure for … / that of …" when risingNoun is a long phrase. */
  thatOfRising?: string
  /** 3+ series: Body 1 opens "the figure for X was the highest among all …, followed by …, respectively". */
  startList?: { group: string; first: { noun: string; value: string }; rest: { noun: string; value: string }[] }
  /** Rising series that dipped before recovering (real chart value). */
  risingDip?: { year: string; value: string }
  /** Real-data sentence(s), each opening with an approved transition. */
  body1Extra?: string
  extraAfterRising?: string
  extraAfterFalling?: string
}

const chartNumber = (value: string): number => Number(value.replace(/[^0-9.]/g, ''))
const listJoin = (items: string[]): string =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`

function buildTimelineExercise(spec: TimelineSpec): WgbExercise {
  const p = spec.id.replace(/^gb-/, 'x')
  const peakIsFinalPoint = spec.peakYear === spec.toYear
  const risingEnd = spec.endRising ?? spec.peakRising
  const fallingLow = spec.lowFalling ?? spec.endFalling
  const fallingLowYear = spec.lowYear ?? spec.toYear
  const rising = spec.thatOfRising ?? spec.risingNoun
  const startHigh = spec.startList ? spec.startList.first : { noun: spec.fallingNoun, value: spec.startFalling }
  const ratio = chartNumber(spec.startFalling) / chartNumber(spec.startRising)
  const gapWord = ratio >= 2 ? 'much ' : ratio < 1.2 ? 'slightly ' : ''
  const onlyWord = ratio >= 1.5 ? 'only ' : ''
  return {
    id: spec.id,
    promptId: spec.promptId,
    steps: [
      {
        id: `${p}-intro`,
        role: 'intro',
        labelTh: ROLE_LABEL_TH.intro,
        hintTh: HINT_PARAPHRASE,
        segments: [
          t(`The ${spec.chartNoun} `),
          sel(`${p}-i1`, ['compares', 'argues', 'decides'], 'compares', 'paraphrase', 'The + ชื่อกราฟเอกพจน์ ใช้ compares เพื่อบอกว่ากราฟเปรียบเทียบข้อมูล'),
          t(` ${spec.subject} over a ${Number(spec.toYear) - Number(spec.fromYear)}-year period from ${spec.fromYear} `),
          sel(`${p}-i2`, ['to', 'and', 'with'], 'to', 'word-choice', 'from … to … มาคู่กันเสมอ: from 2014 to 2024'),
          t(` ${spec.toYear}, measured in ${spec.unit}.`)
        ]
      },
      {
        id: `${p}-overview`,
        role: 'overview',
        labelTh: ROLE_LABEL_TH.overview,
        hintTh: HINT_CONJUGATE,
        segments: [
          ...overviewOpener(p),
          t(`${spec.risingNoun} `),
          sel(
            `${p}-o2`,
            [
              'experienced an upward trend',
              'showed an upward trend',
              'fluctuated',
              'remained unchanged'
            ],
            'experienced an upward trend',
            'trend-phrase',
            'Timeline ขาขึ้นต้องใช้ experienced an upward trend — ห้ามใช้ showed'
          ),
          t(', '),
          sel(
            `${p}-o4`,
            ['while', 'because', 'so'],
            'while',
            'transition',
            'while เชื่อมสองแนวโน้มที่สวนทางกันในประโยคเดียว: อันหนึ่งขึ้น while อีกอันลง'
          ),
          t(` ${spec.fallingNoun} `),
          sel(
            `${p}-o3`,
            [
              'showed a downward trend',
              'experienced an upward trend',
              'fluctuated',
              'remained unchanged'
            ],
            'showed a downward trend',
            'trend-phrase',
            'ขาลงใช้ showed a downward trend'
          ),
          t(' over the given period.')
        ]
      },
      {
        id: `${p}-body1`,
        role: 'body1',
        labelTh: ROLE_LABEL_TH.body1,
        hintTh: HINT_CONJUGATE,
        segments: [
          // Course (Line Graph step 4): Starting in + ปี, at + ตัวเลข, … followed by …, respectively.
          sel(`${p}-b1`, ['Starting', 'Started', 'Start'], 'Starting', 'word-choice', 'Body 1 ประโยคแรกขึ้นต้นด้วย Starting in + ปีแรกของกราฟ เสมอ'),
          t(` in ${spec.fromYear}, at ${startHigh.value}, the figure for ${startHigh.noun} `),
          typ(`${p}-b2`, 'be', ['was'], 'verb-tense', 'อดีต + ประธานเอกพจน์ (the figure) → was'),
          ...(spec.startList
            ? [
                t(' the '),
                sel(`${p}-b3`, ['highest', 'higher', 'high'], 'highest', 'word-choice', 'เทียบตั้งแต่ 3 อย่างขึ้นไป ใช้ the highest among all …'),
                t(` among all ${spec.startList.group}, `),
                sel(`${p}-b4`, ['followed by', 'following by', 'follow by'], 'followed by', 'word-choice', 'ไล่ลำดับรองลงมาใช้ followed by + ที่เหลือ'),
                t(` ${listJoin(spec.startList.rest.map((item) => item.noun))} at ${listJoin(spec.startList.rest.map((item) => item.value))}, `),
                sel(`${p}-b5`, ['respectively', 'similarly', 'consequently'], 'respectively', 'word-choice', 'บอกตัวเลขเรียงตามชื่อที่ไล่มา → , respectively (มี comma ข้างหน้าเสมอ)'),
                t('. ')
              ]
            : [
                t(` ${gapWord}`),
                sel(`${p}-b3`, ['higher', 'highest', 'high'], 'higher', 'word-choice', 'เทียบ 2 อย่าง ใช้ higher than'),
                t(' than '),
                sel(`${p}-b4`, ['that of', 'those of', 'this of'], 'that of', 'referencing', 'that of = the figure of (เอกพจน์) ไม่ต้องพูด the figure ซ้ำ'),
                t(` ${rising}, `),
                sel(`${p}-b5`, ['which', 'who', 'where'], 'which', 'referencing', 'which ขยายตัวเลข (สิ่งของ) ที่อยู่ข้างหน้า'),
                t(` stood at ${onlyWord}${spec.startRising}. `)
              ]),
          sel(`${p}-b6`, ['However', 'Therefore', 'For example'], 'However', 'transition', 'However เชื่อมสองอย่างที่ไปคนละทาง: อันหนึ่งขึ้น อีกอันลง'),
          t(`, the figure for ${rising} `),
          typ(`${p}-b7`, 'increase', ['increased'], 'verb-tense', 'past simple: increased'),
          t(' '),
          sel(`${p}-b8`, [spec.riseAdv, 'rarely', 'happily'], spec.riseAdv, 'degree-adverb', `${spec.riseAdv} บอกระดับการเพิ่มขึ้น (adverb วางหลังกริยา)`),
          t(` to ${spec.midRising} in ${spec.midYear}, `),
          sel(`${p}-b9`, ['while', 'because', 'so'], 'while', 'transition', 'complex structure: S + V, while S + V (เทียบสองอย่างที่สวนทางกัน)'),
          t(' that of '),
          t(`${spec.thatOfFalling} `),
          typ(`${p}-b10`, 'decrease', ['decreased'], 'verb-tense', 'past simple: decreased'),
          t(' '),
          sel(`${p}-b11`, [spec.declineAdv, 'happily', 'rarely'], spec.declineAdv, 'degree-adverb', `${spec.declineAdv} บอกระดับการลดลง`),
          t(` from ${spec.startFalling} to ${spec.midFalling}.`),
          ...(spec.body1Extra ? [t(` ${spec.body1Extra}`)] : [])
        ]
      },
      {
        id: `${p}-body2`,
        role: 'body2',
        labelTh: ROLE_LABEL_TH.body2,
        hintTh: HINT_CONJUGATE,
        segments: [
          // Course (Line Graph step 6): From … onwards, … continued to grow and reached a peak at …
          sel(`${p}-c1`, ['From', 'Since', 'At'], 'From', 'word-choice', 'Body 2 ขึ้นต้นด้วย From + ปี + onwards (ตั้งแต่ปีนั้นเป็นต้นไป)'),
          t(` ${spec.midYear} `),
          sel(`${p}-c2`, ['onwards', 'forwards', 'afterwards'], 'onwards', 'word-choice', 'From … onwards = ตั้งแต่ … เป็นต้นไป'),
          ...(spec.risingDip
            ? [
                t(', after '),
                typ(`${p}-c3`, 'drop', ['dropping'], 'ving-clause', 'after + V-ing: after dropping'),
                t(` to ${spec.risingDip.value} in ${spec.risingDip.year}, the figure for ${rising} `),
                typ(`${p}-c4`, 'recover', ['recovered'], 'verb-tense', 'past simple: recovered'),
                t(' and ')
              ]
            : [
                t(`, the figure for ${rising} `),
                typ(`${p}-c3`, 'continue', ['continued'], 'verb-tense', 'past simple: continued'),
                t(' '),
                sel(`${p}-c4`, ['to grow', 'growing up', 'grew'], 'to grow', 'word-choice', 'continue + to + V1: continued to grow'),
                t(' and ')
              ]),
          typ(`${p}-c5`, 'reach', ['reached'], 'verb-tense', 'past simple: reached'),
          t(' '),
          sel(`${p}-c6`, ['a peak', 'the peak', 'peak'], 'a peak', 'article', 'reach a peak at + ตัวเลข = ขึ้นไปจุดสูงสุด'),
          t(` at ${spec.peakRising} in ${spec.peakYear}${peakIsFinalPoint ? '' : `, before falling to ${risingEnd} in ${spec.toYear}`}. `),
          ...(spec.extraAfterRising ? [t(`${spec.extraAfterRising} `)] : []),
          sel(`${p}-c7`, ['On the other hand', 'Therefore', 'For example'], 'On the other hand', 'transition', 'On the other hand เชื่อมข้อมูลที่ตรงข้ามกับประโยคก่อน'),
          t(`, the figure for ${spec.fallingNoun} `),
          typ(`${p}-c8`, 'drop', ['dropped'], 'verb-tense', 'past simple: dropped'),
          t(' '),
          sel(`${p}-c9`, [spec.dropAdv, 'happily', 'rarely'], spec.dropAdv, 'degree-adverb', `${spec.dropAdv} บอกระดับการลดลง`),
          t(` from ${spec.midFalling} in ${spec.midYear} and `),
          typ(`${p}-c10`, 'reach', ['reached'], 'verb-tense', 'past simple: reached'),
          t(' '),
          sel(`${p}-c11`, ['the lowest point', 'the lower point', 'a lowest point'], 'the lowest point', 'article', 'reach the lowest point at + ตัวเลข = ลงไปจุดต่ำสุด'),
          t(` at ${fallingLow} in ${fallingLowYear}${fallingLowYear === spec.toYear ? '' : `, before rising again to ${spec.endFalling} in ${spec.toYear}`}.`),
          ...(spec.extraAfterFalling ? [t(` ${spec.extraAfterFalling}`)] : [])
        ]
      }
    ]
  }
}

type SnapshotVerb = { base: string; past: string; particle?: string }
type SnapshotClaim = { verb: SnapshotVerb; sup: 'highest' | 'largest' | 'most' | 'lowest' | 'smallest' | 'least'; obj: string }
type SnapshotGroup = {
  /** Body opener topic: "Starting with [topic], …" / "In terms of [topic], …" */
  topic: string
  lead: { name: string; value: string }
  leadClaim: SnapshotClaim
  rest: { name: string; value: string }[]
  /** Unit written once after the rest values, e.g. " hours" (optional) */
  restUnit?: string
  last?: { name: string; value: string }
  lastClaim?: SnapshotClaim
  /** Real-data sentence opening with an approved transition. */
  extra?: string
}
type SnapshotSpec = {
  id: string
  promptId: string
  chartNoun: 'pie chart' | 'pie charts' | 'bar chart' | 'table'
  /** "the percentage of … / the number of … / the amount of …" (place included) */
  subject: string
  /** Year of the data: the intro ends "… in [year]." */
  year: string
  /** Overview (course: what is most + what is least / main feature of each chart, joined with while/whereas). */
  overview: {
    a: string
    aVerb: SnapshotVerb
    aRest: string
    linker: 'while' | 'whereas'
    b: string
    bVerb: SnapshotVerb
    bRest: string
  }
  body1: SnapshotGroup
  body2: SnapshotGroup
}

const SUPERLATIVE_OPTIONS: Record<SnapshotClaim['sup'], [string, string, string]> = {
  highest: ['highest', 'higher', 'high'],
  largest: ['largest', 'larger', 'large'],
  most: ['most', 'more', 'many'],
  lowest: ['lowest', 'lower', 'low'],
  smallest: ['smallest', 'smaller', 'small'],
  least: ['least', 'less', 'little']
}

function snapshotClaimSegments(id: string, claim: SnapshotClaim): WgbSegment[] {
  return [
    typ(`${id}v`, claim.verb.base, [claim.verb.past], 'verb-tense', `อดีต (ปีในกราฟผ่านไปแล้ว): ${claim.verb.base} → ${claim.verb.past}`),
    t(`${claim.verb.particle ?? ''} the `),
    sel(
      `${id}s`,
      SUPERLATIVE_OPTIONS[claim.sup],
      claim.sup,
      'word-choice',
      `เทียบกับทุกอย่างในกลุ่ม ใช้ขั้นสูงสุด (superlative): the ${claim.sup}`
    ),
    t(` ${claim.obj}`)
  ]
}

function snapshotBodySegments(id: string, opener: 'Starting with' | 'In terms of', group: SnapshotGroup): WgbSegment[] {
  const restNames = listJoin(group.rest.map((item) => item.name))
  const restValues = `${listJoin(group.rest.map((item) => item.value))}${group.restUnit ?? ''}`
  return [
    opener === 'Starting with'
      ? sel(`${id}-1`, ['Starting', 'Started', 'Start'], 'Starting', 'word-choice', 'Body 1 ขึ้นต้นด้วย Starting with + หัวข้อแรกเสมอ')
      : sel(`${id}-1`, ['In terms of', 'In term of', 'In terms with'], 'In terms of', 'word-choice', 'Body 2 ขึ้นต้นด้วย In terms of + หัวข้อที่สอง (= With regard to)'),
    t(`${opener === 'Starting with' ? ' with' : ''} ${group.topic}, at ${group.lead.value}, ${group.lead.name} `),
    ...snapshotClaimSegments(`${id}-2`, group.leadClaim),
    ...(group.rest.length === 0
      ? [t('. ')]
      : [
          t(', '),
          sel(`${id}-3`, ['followed by', 'following by', 'follow by'], 'followed by', 'word-choice', 'ไล่อันดับรองลงมาใช้ followed by + ชื่อ + at + ตัวเลข'),
          t(` ${restNames} at ${restValues}`),
          ...(group.rest.length >= 2
            ? [
                t(', '),
                sel(`${id}-4`, ['respectively', 'similarly', 'consequently'], 'respectively', 'word-choice', 'ตัวเลขเรียงตามชื่อที่ไล่มา → , respectively (มี comma ข้างหน้าเสมอ)')
              ]
            : []),
          t('. ')
        ]),
    ...(group.last && group.lastClaim
      ? [
          sel(`${id}-5`, ['On the other hand', 'Therefore', 'For example'], 'On the other hand', 'transition', 'On the other hand เปลี่ยนจากอันที่มากที่สุดไปอันที่น้อยที่สุด (ตรงข้ามกัน)'),
          t(`, ${group.last.name} `),
          ...snapshotClaimSegments(`${id}-6`, group.lastClaim),
          t(`, at only ${group.last.value}.`)
        ]
      : []),
    ...(group.extra ? [t(`${group.last ? ' ' : ''}${group.extra}`)] : [])
  ]
}

function buildSnapshotExercise(spec: SnapshotSpec): WgbExercise {
  const p = spec.id.replace(/^gb-/, 's')
  const pluralChart = spec.chartNoun.endsWith('s')
  const o = spec.overview
  return {
    id: spec.id,
    promptId: spec.promptId,
    steps: [
      {
        id: `${p}-intro`,
        role: 'intro',
        labelTh: ROLE_LABEL_TH.intro,
        hintTh: HINT_PARAPHRASE,
        segments: [
          t(`The ${spec.chartNoun} `),
          sel(
            `${p}-i1`,
            pluralChart ? ['compare', 'complain', 'consider'] : ['compares', 'complains', 'considers'],
            pluralChart ? 'compare' : 'compares',
            'paraphrase',
            `The ${spec.chartNoun} ใช้ ${pluralChart ? 'compare' : 'compares'} ให้ตรงกับประธาน`
          ),
          t(` ${spec.subject} in ${spec.year}.`)
        ]
      },
      {
        id: `${p}-overview`,
        role: 'overview',
        labelTh: ROLE_LABEL_TH.overview,
        hintTh: HINT_CONJUGATE,
        segments: [
          ...overviewOpener(p),
          t(`${o.a} `),
          typ(`${p}-o1`, o.aVerb.base, [o.aVerb.past], 'verb-tense', `อดีต: ${o.aVerb.base} → ${o.aVerb.past}`),
          t(`${o.aRest}, `),
          sel(`${p}-o2`, [o.linker, 'because', 'so'], o.linker, 'transition', `${o.linker} เชื่อม "อะไรมากสุด" กับ "อะไรน้อยสุด/อีกกราฟ" ในประโยคเดียว`),
          t(` ${o.b} `),
          typ(`${p}-o3`, o.bVerb.base, [o.bVerb.past], 'verb-tense', `อดีต: ${o.bVerb.base} → ${o.bVerb.past}`),
          t(`${o.bRest}.`)
        ]
      },
      {
        id: `${p}-body1`,
        role: 'body1',
        labelTh: ROLE_LABEL_TH.body1,
        hintTh: HINT_CONJUGATE,
        segments: snapshotBodySegments(`${p}-b`, 'Starting with', spec.body1)
      },
      {
        id: `${p}-body2`,
        role: 'body2',
        labelTh: ROLE_LABEL_TH.body2,
        hintTh: HINT_CONJUGATE,
        segments: snapshotBodySegments(`${p}-c`, 'In terms of', spec.body2)
      }
    ]
  }
}

type ProcessSpec = {
  id: string
  promptId: string
  subject: string
  stageCount: string
  firstStage: string
  lastStage: string
  earlyPassive: string
  midPassive: string
  latePassive: string
}

function buildProcessExercise(spec: ProcessSpec): WgbExercise {
  const p = spec.id.replace(/^gb-/, 'p')
  return {
    id: spec.id,
    promptId: spec.promptId,
    steps: [
      {
        id: `${p}-intro`,
        role: 'intro',
        labelTh: ROLE_LABEL_TH.intro,
        hintTh: HINT_PARAPHRASE,
        segments: [
          t('The diagram '),
          sel(`${p}-i1`, ['compares', 'insists', 'invents'], 'compares', 'paraphrase', 'The diagram เป็นประธานเอกพจน์ จึงใช้ compares เท่านั้น'),
          t(' the '),
          sel(`${p}-i2`, ['stages', 'promise', 'progress'], 'stages', 'paraphrase', 'stages = ขั้นตอนต่าง ๆ ที่นำมาเปรียบเทียบในแผนภาพ'),
          t(` in the process by which ${spec.subject}, from the starting state to the completed output across the full production sequence.`)
        ]
      },
      {
        id: `${p}-overview`,
        role: 'overview',
        labelTh: ROLE_LABEL_TH.overview,
        hintTh: HINT_CONJUGATE,
        segments: [
          ...overviewOpener(p),
          t('the process '),
          typ(`${p}-o1`, 'consist', ['consists'], 'verb-tense', 'present simple เอกพจน์'),
          t(` of ${spec.stageCount} stages, `),
          typ(`${p}-o2`, 'begin', ['beginning'], 'ving-clause', 'V-ing'),
          t(` with ${spec.firstStage} and `),
          typ(`${p}-o3`, 'end', ['ending'], 'ving-clause', 'V-ing'),
          t(` with ${spec.lastStage}; therefore, each phase prepares the material for the next one.`)
        ]
      },
      {
        id: `${p}-body1`,
        role: 'body1',
        labelTh: ROLE_LABEL_TH.body1,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel(`${p}-b1`, ['First', 'Finally', 'Instead'], 'First', 'transition', 'First = ขั้นแรก'),
          t(`, ${spec.earlyPassive}, establishing the material needed for the later stages. `),
          sel(`${p}-b2`, ['Next', 'Lastly', 'Otherwise'], 'Next', 'transition', 'Next = ขั้นถัดไป'),
          t(`, ${spec.midPassive}; these intermediate steps alter or prepare the material before it can move towards the final part of the procedure. The stages occur in a fixed order, so each treatment is completed before the following operation begins.`)
        ]
      },
      {
        id: `${p}-body2`,
        role: 'body2',
        labelTh: ROLE_LABEL_TH.body2,
        hintTh: HINT_CONJUGATE,
        segments: [
          sel(`${p}-c1`, ['Subsequently', 'Firstly', 'Instead'], 'Subsequently', 'transition', 'Subsequently = หลังจากนั้น'),
          t(`, ${spec.latePassive}, bringing the material into its finished form after the earlier preparation and treatment stages. `),
          sel(`${p}-c2`, ['Finally', 'First', 'Unless'], 'Finally', 'transition', 'Finally = สุดท้าย'),
          t(', the completed output '),
          typ(`${p}-c3`, 'prepare', ['is prepared'], 'v3-clause', 'passive present'),
          t(' for its next destination, and no material is returned to an earlier stage. This final step completes the sequence described in the diagram and separates the finished product from the raw input used at the beginning.')
        ]
      }
    ]
  }
}

export const EXTRA_TASK1_GUIDED_BUILDERS: WgbExercise[] = [
  buildTimelineExercise({
    id: 'gb-online-learning',
    promptId: 'timeline-online-learning',
    chartNoun: 'line graph',
    subject: 'the percentage of students using online learning platforms and attending in-person classes',
    unit: 'percentages',
    fromYear: '2014',
    midYear: '2018',
    peakYear: '2024',
    toYear: '2024',
    risingNoun: 'online learning',
    thatOfFalling: 'in-person classes',
    fallingNoun: 'in-person classes',
    startRising: '18%',
    startFalling: '82%',
    midRising: '34%',
    midFalling: '66%',
    peakRising: '74%',
    endFalling: '26%',
    riseAdv: 'dramatically',
    declineAdv: 'steadily',
    increaseAdv: 'dramatically',
    dropAdv: 'sharply',
    extraAfterFalling: 'It is interesting to note that the figure for online learning in 2024 was more than four times that recorded in 2014, at 74% compared with 18%.'
  }),
  buildTimelineExercise({
    id: 'gb-food-delivery',
    promptId: 'timeline-food-delivery',
    chartNoun: 'line graph',
    subject: 'the number of petrol-powered and electric cars sold',
    unit: 'thousands of cars',
    fromYear: '2014',
    midYear: '2018',
    peakYear: '2024',
    toYear: '2024',
    risingNoun: 'electric vehicle sales',
    thatOfFalling: 'petrol vehicles',
    fallingNoun: 'petrol vehicles',
    startRising: '8 thousand',
    startFalling: '85 thousand',
    midRising: '28 thousand',
    midFalling: '72 thousand',
    peakRising: '88 thousand',
    endFalling: '30 thousand',
    riseAdv: 'dramatically',
    declineAdv: 'steadily',
    increaseAdv: 'dramatically',
    dropAdv: 'sharply',
    thatOfRising: 'electric vehicles',
    extraAfterFalling: 'It is interesting to note that the figure for electric vehicles in 2024 was eleven times that recorded in 2014.'
  }),
  buildTimelineExercise({
    id: 'gb-work-from-home',
    promptId: 'timeline-work-from-home',
    chartNoun: 'bar chart',
    subject: 'the number of people working from home and commuting to an office',
    unit: 'millions of people',
    fromYear: '2014',
    midYear: '2018',
    peakYear: '2020',
    toYear: '2024',
    risingNoun: 'remote work',
    thatOfFalling: 'office commuting',
    fallingNoun: 'office commuting',
    startRising: '4 million',
    startFalling: '48 million',
    midRising: '7 million',
    midFalling: '42 million',
    peakRising: '21 million',
    endRising: '16 million',
    endFalling: '30 million',
    lowFalling: '22 million',
    lowYear: '2020',
    riseAdv: 'moderately',
    declineAdv: 'steadily',
    increaseAdv: 'dramatically',
    dropAdv: 'sharply'
  }),
  buildTimelineExercise({
    id: 'gb-electric-bicycles',
    promptId: 'timeline-electric-bicycles',
    chartNoun: 'bar chart',
    subject: 'the amount of money spent on public libraries and digital reading services',
    unit: 'millions of dollars',
    fromYear: '2014',
    midYear: '2018',
    peakYear: '2024',
    toYear: '2024',
    risingNoun: 'spending on digital reading',
    thatOfFalling: 'public libraries',
    fallingNoun: 'public-library spending',
    startRising: '$12 million',
    startFalling: '$95 million',
    midRising: '$28 million',
    midFalling: '$72 million',
    peakRising: '$72 million',
    endFalling: '$28 million',
    riseAdv: 'steadily',
    declineAdv: 'continuously',
    increaseAdv: 'dramatically',
    dropAdv: 'dramatically',
    thatOfRising: 'digital reading',
    extraAfterFalling: 'It is interesting to note that the figure for digital reading in 2024 was six times that recorded in 2014.'
  }),
  buildTimelineExercise({
    id: 'gb-smart-tvs',
    promptId: 'timeline-smart-tvs',
    chartNoun: 'table',
    subject: 'the percentage of households owning smart TVs, laptops and desktop computers',
    unit: 'percentages',
    fromYear: '2014',
    midYear: '2018',
    peakYear: '2024',
    toYear: '2024',
    risingNoun: 'smart TV ownership',
    thatOfFalling: 'desktops',
    fallingNoun: 'desktop ownership',
    startRising: '12%',
    startFalling: '58%',
    midRising: '39%',
    midFalling: '44%',
    peakRising: '76%',
    endFalling: '22%',
    riseAdv: 'dramatically',
    declineAdv: 'steadily',
    increaseAdv: 'dramatically',
    dropAdv: 'sharply',
    thatOfRising: 'smart TVs',
    startList: {
      group: 'three devices',
      first: { noun: 'desktops', value: '58%' },
      rest: [
        { noun: 'laptops', value: '42%' },
        { noun: 'smart TVs', value: '12%' }
      ]
    },
    extraAfterRising: 'Similarly, laptop ownership rose steadily to 64% in 2024.',
    extraAfterFalling: 'It is interesting to note that the figure for smart TVs in 2024 was more than six times that recorded in 2014.'
  }),
  buildTimelineExercise({
    id: 'gb-online-shopping-3country',
    promptId: 'timeline-online-shopping-3country',
    chartNoun: 'line graph',
    subject: 'the average monthly amount spent on online shopping by adults in the UK, the USA and Australia',
    unit: 'dollars',
    fromYear: '2014',
    midYear: '2018',
    peakYear: '2024',
    toYear: '2024',
    risingNoun: 'spending in Australia',
    thatOfFalling: 'the USA',
    fallingNoun: 'spending in the USA',
    startRising: '$22',
    startFalling: '$60',
    midRising: '$50',
    midFalling: '$54',
    peakRising: '$82',
    endFalling: '$45',
    riseAdv: 'dramatically',
    declineAdv: 'steadily',
    increaseAdv: 'dramatically',
    dropAdv: 'steadily',
    thatOfRising: 'Australia',
    startList: {
      group: 'three countries',
      first: { noun: 'the USA', value: '$60' },
      rest: [
        { noun: 'the UK', value: '$45' },
        { noun: 'Australia', value: '$22' }
      ]
    },
    extraAfterRising: 'Interestingly, spending in the UK rose slightly to a peak at $55 in 2020, before falling to $53 in 2024.'
  }),
  buildTimelineExercise({
    id: 'gb-social-media-4region',
    promptId: 'timeline-social-media-4region',
    chartNoun: 'line graph',
    subject: 'the number of social media users in four regions',
    unit: 'millions of people',
    fromYear: '2010',
    midYear: '2016',
    peakYear: '2024',
    toYear: '2024',
    risingNoun: 'Asia-Pacific usage',
    thatOfFalling: 'Europe',
    fallingNoun: 'Europe',
    startRising: '12 million',
    startFalling: '70 million',
    midRising: '42 million',
    midFalling: '60 million',
    peakRising: '85 million',
    endFalling: '40 million',
    riseAdv: 'dramatically',
    declineAdv: 'steadily',
    increaseAdv: 'dramatically',
    dropAdv: 'sharply',
    thatOfRising: 'Asia-Pacific',
    startList: {
      group: 'four regions',
      first: { noun: 'Europe', value: '70 million' },
      rest: [
        { noun: 'North America', value: '55 million' },
        { noun: 'Latin America', value: '25 million' },
        { noun: 'Asia-Pacific', value: '12 million' }
      ]
    },
    extraAfterRising: 'Similarly, the figures for North America and Latin America rose steadily to 77 million and 70 million in 2024, respectively.'
  }),
  buildTimelineExercise({
    id: 'gb-renewable-energy',
    promptId: 'timeline-renewable-energy',
    chartNoun: 'line graph',
    subject: 'the percentage of electricity generated from renewable and fossil-fuel sources',
    unit: 'percentages',
    fromYear: '2014',
    midYear: '2018',
    peakYear: '2024',
    toYear: '2024',
    risingNoun: 'renewable generation',
    thatOfFalling: 'fossil fuels',
    fallingNoun: 'fossil-fuel generation',
    startRising: '22%',
    startFalling: '78%',
    midRising: '35%',
    midFalling: '65%',
    peakRising: '61%',
    endFalling: '39%',
    riseAdv: 'steadily',
    declineAdv: 'steadily',
    increaseAdv: 'dramatically',
    dropAdv: 'sharply',
    thatOfRising: 'renewable energy',
    extraAfterFalling: 'It is interesting to note that the figure for renewable energy in 2024 was almost three times that recorded in 2014, while that of fossil fuels fell by half.'
  }),
  buildTimelineExercise({
    id: 'gb-cinema-streaming',
    promptId: 'timeline-cinema-streaming',
    chartNoun: 'line graph',
    subject: 'the number of cinema tickets sold and streaming-service subscriptions',
    unit: 'millions',
    fromYear: '2014',
    midYear: '2018',
    peakYear: '2024',
    toYear: '2024',
    risingNoun: 'streaming subscriptions',
    thatOfFalling: 'cinema tickets',
    fallingNoun: 'cinema ticket sales',
    startRising: '18 million',
    startFalling: '62 million',
    midRising: '45 million',
    midFalling: '55 million',
    peakRising: '102 million',
    endFalling: '36 million',
    lowFalling: '28 million',
    lowYear: '2020',
    riseAdv: 'dramatically',
    declineAdv: 'steadily',
    increaseAdv: 'dramatically',
    dropAdv: 'sharply',
    extraAfterFalling: 'It is interesting to note that the figure for streaming subscriptions in 2024 was more than five times that recorded in 2014.'
  }),
  buildTimelineExercise({
    id: 'gb-public-transport',
    promptId: 'timeline-public-transport',
    chartNoun: 'bar chart',
    subject: 'the average number of daily public-transport and private-car trips in one city',
    unit: 'millions of trips',
    fromYear: '2014',
    midYear: '2018',
    peakYear: '2024',
    toYear: '2024',
    risingNoun: 'public-transport trips',
    thatOfFalling: 'private cars',
    fallingNoun: 'private-car trips',
    startRising: '3.2 million',
    startFalling: '6.8 million',
    midRising: '3.8 million',
    midFalling: '5.9 million',
    peakRising: '3.9 million',
    endFalling: '3.1 million',
    riseAdv: 'steadily',
    declineAdv: 'steadily',
    increaseAdv: 'steadily',
    dropAdv: 'dramatically',
    thatOfRising: 'public transport',
    risingDip: { year: '2020', value: '1.4 million' }
  }),
  buildTimelineExercise({
    id: 'gb-coffee-tea-spend',
    promptId: 'timeline-coffee-tea-spend',
    chartNoun: 'table',
    subject: 'the average weekly amount spent on coffee and tea by adults',
    unit: 'dollars',
    fromYear: '2014',
    midYear: '2018',
    peakYear: '2024',
    toYear: '2024',
    risingNoun: 'spending on coffee',
    thatOfFalling: 'tea',
    fallingNoun: 'tea',
    startRising: '$8',
    startFalling: '$14',
    midRising: '$15',
    midFalling: '$10',
    peakRising: '$26',
    endFalling: '$6',
    riseAdv: 'dramatically',
    declineAdv: 'steadily',
    increaseAdv: 'dramatically',
    dropAdv: 'steadily',
    thatOfRising: 'coffee',
    extraAfterFalling: 'It is interesting to note that the figure for coffee in 2024 was more than three times that recorded in 2014, while that of tea fell to less than half.'
  }),
  buildTimelineExercise({
    id: 'gb-tourism-arrivals',
    promptId: 'timeline-tourism-arrivals',
    chartNoun: 'line graph',
    subject: 'the number of international tourist arrivals in Thailand, Japan and Vietnam',
    unit: 'millions of tourists',
    fromYear: '2014',
    midYear: '2018',
    peakYear: '2024',
    toYear: '2024',
    risingNoun: 'arrivals in Vietnam',
    thatOfFalling: 'Japan',
    fallingNoun: 'arrivals in Japan',
    startRising: '8 million',
    startFalling: '32 million',
    midRising: '16 million',
    midFalling: '27 million',
    peakRising: '30 million',
    endFalling: '18 million',
    lowFalling: '8 million',
    lowYear: '2020',
    riseAdv: 'steadily',
    declineAdv: 'steadily',
    increaseAdv: 'dramatically',
    dropAdv: 'sharply',
    thatOfRising: 'Vietnam',
    startList: {
      group: 'three countries',
      first: { noun: 'Japan', value: '32 million' },
      rest: [
        { noun: 'Thailand', value: '25 million' },
        { noun: 'Vietnam', value: '8 million' }
      ]
    },
    risingDip: { year: '2020', value: '3 million' },
    extraAfterRising: 'Similarly, after falling to 6 million in 2020, arrivals in Thailand recovered to 34 million in 2024.'
  }),
  buildTimelineExercise({
    id: 'gb-remote-work-office',
    promptId: 'timeline-remote-work-office',
    chartNoun: 'line graph',
    subject: 'the percentage of employees working in an office and working remotely',
    unit: 'percentages',
    fromYear: '2014',
    midYear: '2018',
    peakYear: '2020',
    toYear: '2024',
    risingNoun: 'remote work',
    thatOfFalling: 'office-based work',
    fallingNoun: 'office-based work',
    startRising: '12%',
    startFalling: '88%',
    midRising: '20%',
    midFalling: '80%',
    peakRising: '58%',
    endRising: '45%',
    endFalling: '55%',
    lowFalling: '42%',
    lowYear: '2020',
    riseAdv: 'steadily',
    declineAdv: 'steadily',
    increaseAdv: 'dramatically',
    dropAdv: 'sharply',
    extraAfterFalling: 'It is interesting to note that the figure for remote work in 2024 was almost four times that recorded in 2014.'
  }),
  buildTimelineExercise({
    id: 'gb-book-ebook-sales',
    promptId: 'timeline-book-ebook-sales',
    chartNoun: 'line graph',
    subject: 'the number of printed books and e-books sold',
    unit: 'millions of copies',
    fromYear: '2014',
    midYear: '2018',
    peakYear: '2024',
    toYear: '2024',
    risingNoun: 'e-book sales',
    thatOfFalling: 'printed books',
    fallingNoun: 'printed book sales',
    startRising: '18 million',
    startFalling: '54 million',
    midRising: '35 million',
    midFalling: '46 million',
    peakRising: '58 million',
    endFalling: '34 million',
    riseAdv: 'dramatically',
    declineAdv: 'steadily',
    increaseAdv: 'dramatically',
    dropAdv: 'steadily',
    extraAfterFalling: 'It is interesting to note that the figure for e-book sales in 2024 was more than three times that recorded in 2014.'
  }),
  buildTimelineExercise({
    id: 'gb-city-bike-share',
    promptId: 'timeline-city-bike-share',
    chartNoun: 'bar chart',
    subject: 'the number of bike-share trips and short private-car trips in one city',
    unit: 'millions of trips',
    fromYear: '2014',
    midYear: '2018',
    peakYear: '2024',
    toYear: '2024',
    risingNoun: 'bike-share trips',
    thatOfFalling: 'private-car short trips',
    fallingNoun: 'private-car short trips',
    startRising: '2.1 million',
    startFalling: '12.0 million',
    midRising: '5.2 million',
    midFalling: '10.0 million',
    peakRising: '9.5 million',
    endFalling: '5.8 million',
    riseAdv: 'dramatically',
    declineAdv: 'steadily',
    increaseAdv: 'dramatically',
    dropAdv: 'sharply',
    risingDip: { year: '2020', value: '4.0 million' }
  }),
  buildTimelineExercise({
    id: 'gb-meat-plant-protein',
    promptId: 'timeline-meat-plant-protein',
    chartNoun: 'table',
    subject: 'the average weekly amount spent on meat and plant-based protein',
    unit: 'dollars',
    fromYear: '2014',
    midYear: '2018',
    peakYear: '2024',
    toYear: '2024',
    risingNoun: 'spending on plant-based protein',
    thatOfFalling: 'meat',
    fallingNoun: 'meat',
    startRising: '$2',
    startFalling: '$28',
    midRising: '$7',
    midFalling: '$26',
    peakRising: '$21',
    endFalling: '$23',
    riseAdv: 'dramatically',
    declineAdv: 'slightly',
    increaseAdv: 'dramatically',
    dropAdv: 'slightly',
    thatOfRising: 'plant-based protein',
    extraAfterFalling: 'It is interesting to note that the figure for plant-based protein in 2024 was more than ten times that recorded in 2014, while that of meat fell by only $5.'
  }),
  buildTimelineExercise({
    id: 'gb-rail-air-passengers',
    promptId: 'timeline-rail-air-passengers',
    chartNoun: 'line graph',
    subject: 'the number of rail and air passengers',
    unit: 'millions of passengers',
    fromYear: '2014',
    midYear: '2018',
    peakYear: '2024',
    toYear: '2024',
    risingNoun: 'rail passengers',
    thatOfFalling: 'air travel',
    fallingNoun: 'air passengers',
    startRising: '210 million',
    startFalling: '230 million',
    midRising: '240 million',
    midFalling: '185 million',
    peakRising: '255 million',
    endFalling: '150 million',
    lowFalling: '60 million',
    lowYear: '2020',
    riseAdv: 'steadily',
    declineAdv: 'steadily',
    increaseAdv: 'dramatically',
    dropAdv: 'sharply',
    risingDip: { year: '2020', value: '95 million' },
    extraAfterFalling: 'It is interesting to note that the figure for air passengers in 2024 was 80 million lower than that recorded in 2014.'
  }),

  buildSnapshotExercise({
    id: 'gb-phone-brands',
    promptId: 'snapshot-phone-brands',
    chartNoun: 'pie chart',
    subject: 'the percentage of the smartphone market held by each brand in one country',
    year: '2024',
    overview: {
      a: 'Apple',
      aVerb: { base: 'account', past: 'accounted' },
      aRest: ' for the largest proportion of the market',
      linker: 'while',
      b: 'Oppo',
      bVerb: { base: 'make', past: 'made' },
      bRest: ' up the smallest'
    },
    body1: {
      topic: 'the two leading brands',
      lead: { name: 'Apple', value: '34%' },
      leadClaim: { verb: { base: 'account', past: 'accounted', particle: ' for' }, sup: 'highest', obj: 'proportion of sales' },
      rest: [{ name: 'Samsung', value: '28%' }],
      extra: 'However, the figure for Samsung was 6 percentage points lower than that of Apple. Interestingly, Apple and Samsung together made up 62% of the market, which was more than half of all sales.'
    },
    body2: {
      topic: 'the smaller brands',
      lead: { name: 'other brands', value: '15%' },
      leadClaim: { verb: { base: 'account', past: 'accounted', particle: ' for' }, sup: 'largest', obj: 'proportion of this group' },
      rest: [{ name: 'Xiaomi', value: '14%' }],
      last: { name: 'Oppo', value: '9%' },
      lastClaim: { verb: { base: 'make', past: 'made', particle: ' up' }, sup: 'smallest', obj: 'proportion of the market' },
      extra: 'Similarly, Xiaomi and Oppo together accounted for less than a quarter of the market, at 23%. It is interesting to note that the figure for Apple was almost four times that of Oppo, at 34% compared with 9%.'
    }
  }),
  buildSnapshotExercise({
    id: 'gb-student-majors',
    promptId: 'snapshot-student-majors',
    chartNoun: 'bar chart',
    subject: 'the percentage of university students enrolled in five majors in Japan and South Korea',
    year: '2023',
    overview: {
      a: 'business',
      aVerb: { base: 'be', past: 'was' },
      aRest: ' the most popular major in Japan',
      linker: 'while',
      b: 'engineering',
      bVerb: { base: 'attract', past: 'attracted' },
      bRest: ' the largest proportion of students in South Korea'
    },
    body1: {
      topic: 'Japan',
      lead: { name: 'business', value: '26%' },
      leadClaim: { verb: { base: 'account', past: 'accounted', particle: ' for' }, sup: 'highest', obj: 'proportion of students' },
      rest: [{ name: 'arts', value: '22%' }, { name: 'engineering', value: '18%' }],
      last: { name: 'medicine', value: '12%' },
      lastClaim: { verb: { base: 'make', past: 'made', particle: ' up' }, sup: 'smallest', obj: 'proportion of students' },
      extra: 'Interestingly, the figure for arts in Japan was almost twice that of South Korea, at 22% compared with 12%.'
    },
    body2: {
      topic: 'South Korea',
      lead: { name: 'engineering', value: '30%' },
      leadClaim: { verb: { base: 'account', past: 'accounted', particle: ' for' }, sup: 'highest', obj: 'proportion of students' },
      rest: [{ name: 'business', value: '20%' }, { name: 'medicine', value: '16%' }],
      last: { name: 'education', value: '10%' },
      lastClaim: { verb: { base: 'make', past: 'made', particle: ' up' }, sup: 'smallest', obj: 'proportion of students' },
      extra: 'It is interesting to note that the figure for engineering in South Korea was 12 percentage points higher than that of Japan.'
    }
  }),
  buildSnapshotExercise({
    id: 'gb-commute-modes',
    promptId: 'snapshot-commute-modes',
    chartNoun: 'pie charts',
    subject: 'the percentage of workers in Singapore and Bangkok who used each type of transport to get to work',
    year: '2023',
    overview: {
      a: 'public transport',
      aVerb: { base: 'account', past: 'accounted' },
      aRest: ' for the largest proportion of workers in Singapore',
      linker: 'whereas',
      b: 'private cars',
      bVerb: { base: 'make', past: 'made' },
      bRest: ' up the largest proportion in Bangkok'
    },
    body1: {
      topic: 'Singapore',
      lead: { name: 'public transport', value: '58%' },
      leadClaim: { verb: { base: 'account', past: 'accounted', particle: ' for' }, sup: 'highest', obj: 'proportion of workers' },
      rest: [{ name: 'private cars', value: '22%' }, { name: 'walking or cycling', value: '12%' }],
      last: { name: 'other methods', value: '8%' },
      lastClaim: { verb: { base: 'make', past: 'made', particle: ' up' }, sup: 'smallest', obj: 'proportion of workers' },
      extra: 'Interestingly, the figure for private cars in Singapore was less than half that of Bangkok.'
    },
    body2: {
      topic: 'Bangkok',
      lead: { name: 'private cars', value: '46%' },
      leadClaim: { verb: { base: 'account', past: 'accounted', particle: ' for' }, sup: 'highest', obj: 'proportion of workers' },
      rest: [{ name: 'public transport', value: '28%' }, { name: 'motorbikes', value: '18%' }],
      last: { name: 'other methods', value: '8%' },
      lastClaim: { verb: { base: 'make', past: 'made', particle: ' up' }, sup: 'smallest', obj: 'proportion of workers' },
      extra: 'It is interesting to note that the figure for public transport in Singapore was more than twice that of Bangkok.'
    }
  }),
  buildSnapshotExercise({
    id: 'gb-hotel-ratings',
    promptId: 'snapshot-hotel-ratings',
    chartNoun: 'table',
    subject: 'the average scores given by guests to five hotels in four categories',
    year: '2024',
    overview: {
      a: 'Hotel Orchid',
      aVerb: { base: 'receive', past: 'received' },
      aRest: ' the highest score for location',
      linker: 'while',
      b: 'Budget Inn',
      bVerb: { base: 'receive', past: 'received' },
      bRest: ' the lowest scores in almost every category'
    },
    body1: {
      topic: 'location',
      lead: { name: 'Hotel Orchid', value: '9.2' },
      leadClaim: { verb: { base: 'receive', past: 'received' }, sup: 'highest', obj: 'score' },
      rest: [{ name: 'Sea Breeze', value: '8.5' }, { name: 'Grand Plaza', value: '8.2' }],
      last: { name: 'Budget Inn', value: '6.8' },
      lastClaim: { verb: { base: 'receive', past: 'received' }, sup: 'lowest', obj: 'score' },
      extra: 'Similarly, Budget Inn was rated the lowest for cleanliness, at 6.4, while Sea Breeze scored the highest, at 8.9.'
    },
    body2: {
      topic: 'value for money',
      lead: { name: 'Budget Inn', value: '8.6' },
      leadClaim: { verb: { base: 'receive', past: 'received' }, sup: 'highest', obj: 'score' },
      rest: [{ name: 'City Lodge', value: '8.3' }, { name: 'Sea Breeze', value: '8.0' }],
      last: { name: 'Grand Plaza', value: '7.4' },
      lastClaim: { verb: { base: 'receive', past: 'received' }, sup: 'lowest', obj: 'score' },
      extra: 'It is interesting to note that Grand Plaza received the best rating for staff service, at 8.8.'
    }
  }),
  buildSnapshotExercise({
    id: 'gb-water-use',
    promptId: 'snapshot-water-use',
    chartNoun: 'bar chart',
    subject: 'the percentage of water used by each sector in Australia and Canada',
    year: '2022',
    overview: {
      a: 'agriculture',
      aVerb: { base: 'account', past: 'accounted' },
      aRest: ' for the largest proportion of water use in Australia',
      linker: 'whereas',
      b: 'industry',
      bVerb: { base: 'make', past: 'made' },
      bRest: ' up the largest proportion in Canada'
    },
    body1: {
      topic: 'Australia',
      lead: { name: 'agriculture', value: '65%' },
      leadClaim: { verb: { base: 'account', past: 'accounted', particle: ' for' }, sup: 'highest', obj: 'proportion of water use' },
      rest: [{ name: 'industry', value: '18%' }, { name: 'households', value: '12%' }],
      last: { name: 'energy', value: '5%' },
      lastClaim: { verb: { base: 'make', past: 'made', particle: ' up' }, sup: 'smallest', obj: 'proportion of water use' },
      extra: 'Interestingly, the figure for industry in Canada was more than twice that of Australia, at 42% compared with 18%.'
    },
    body2: {
      topic: 'Canada',
      lead: { name: 'industry', value: '42%' },
      leadClaim: { verb: { base: 'account', past: 'accounted', particle: ' for' }, sup: 'highest', obj: 'proportion of water use' },
      rest: [{ name: 'agriculture', value: '28%' }, { name: 'households', value: '18%' }],
      last: { name: 'energy', value: '12%' },
      lastClaim: { verb: { base: 'make', past: 'made', particle: ' up' }, sup: 'smallest', obj: 'proportion of water use' },
      extra: 'It is interesting to note that the figure for agriculture in Australia was more than twice that of Canada.'
    }
  }),

  buildProcessExercise({
    id: 'gb-cheese-making',
    promptId: 'process-cheese-making',
    subject: 'cheese is made from milk',
    stageCount: 'seven',
    firstStage: 'pasteurisation',
    lastStage: 'packaging',
    earlyPassive: 'fresh milk is pasteurised and starter cultures are added',
    midPassive: 'the milk is left to curdle and the curds are cut',
    latePassive: 'the cheese is pressed, aged and then packaged'
  }),
  buildProcessExercise({
    id: 'gb-brick-production',
    promptId: 'process-brick-production',
    subject: 'bricks are produced',
    stageCount: 'seven',
    firstStage: 'digging clay',
    lastStage: 'delivery',
    earlyPassive: 'clay is dug and crushed with sand and water',
    midPassive: 'the mixture is moulded into bricks and dried',
    latePassive: 'the bricks are fired in a kiln, cooled and delivered'
  }),
  buildProcessExercise({
    id: 'gb-bottled-water',
    promptId: 'process-bottled-water',
    subject: 'bottled drinking water is produced',
    stageCount: 'six',
    firstStage: 'collection',
    lastStage: 'storage',
    earlyPassive: 'fresh water is collected and filtered',
    midPassive: 'minerals are balanced and bottles are filled',
    latePassive: 'the bottles are sealed, labelled and stored'
  }),
  buildProcessExercise({
    id: 'gb-paper-recycling',
    promptId: 'process-paper-recycling',
    subject: 'waste paper is recycled',
    stageCount: 'seven',
    firstStage: 'collection',
    lastStage: 'rolling new paper',
    earlyPassive: 'used paper is collected and sorted',
    midPassive: 'the paper is pulped, screened and de-inked',
    latePassive: 'the pulp is bleached and rolled into new sheets'
  }),
  buildProcessExercise({
    id: 'gb-chocolate',
    promptId: 'process-chocolate',
    subject: 'chocolate is produced from cocoa beans',
    stageCount: 'eight',
    firstStage: 'harvesting',
    lastStage: 'moulding',
    earlyPassive: 'cocoa pods are harvested and the beans are fermented',
    midPassive: 'the beans are dried, roasted and cracked',
    latePassive: 'the nibs are ground, mixed with sugar and moulded into bars'
  }),

  buildSnapshotExercise({
    id: 'gb-food-delivery-apps',
    promptId: 'snapshot-food-delivery-apps',
    chartNoun: 'pie chart',
    subject: 'the percentage of the food-delivery market held by each app in one city',
    year: '2024',
    overview: {
      a: 'GrabFood',
      aVerb: { base: 'account', past: 'accounted' },
      aRest: ' for the largest proportion of orders',
      linker: 'while',
      b: 'other apps',
      bVerb: { base: 'make', past: 'made' },
      bRest: ' up the smallest'
    },
    body1: {
      topic: 'the two leading apps',
      lead: { name: 'GrabFood', value: '38%' },
      leadClaim: { verb: { base: 'account', past: 'accounted', particle: ' for' }, sup: 'highest', obj: 'proportion of orders' },
      rest: [{ name: 'Foodpanda', value: '27%' }],
      extra: 'However, the figure for Foodpanda was 11 percentage points lower than that of GrabFood. Interestingly, GrabFood and Foodpanda together made up 65% of the market, which was almost two thirds of all orders.'
    },
    body2: {
      topic: 'the smaller apps',
      lead: { name: 'Line Man', value: '18%' },
      leadClaim: { verb: { base: 'account', past: 'accounted', particle: ' for' }, sup: 'largest', obj: 'proportion of this group' },
      rest: [],
      last: { name: 'other apps', value: '17%' },
      lastClaim: { verb: { base: 'make', past: 'made', particle: ' up' }, sup: 'smallest', obj: 'proportion of the market' },
      extra: 'Similarly, Line Man and other apps together accounted for 35% of all orders. It is interesting to note that the figure for GrabFood was more than twice that of Line Man, at 38% compared with 18%.'
    }
  }),
  buildSnapshotExercise({
    id: 'gb-device-ownership',
    promptId: 'snapshot-device-ownership',
    chartNoun: 'bar chart',
    subject: 'the percentage of adults in Sweden and Italy who owned each type of device',
    year: '2023',
    overview: {
      a: 'smartphones',
      aVerb: { base: 'be', past: 'were' },
      aRest: ' the most commonly owned device in both Sweden and Italy',
      linker: 'while',
      b: 'smartwatches',
      bVerb: { base: 'be', past: 'were' },
      bRest: ' the least common in both countries'
    },
    body1: {
      topic: 'Sweden',
      lead: { name: 'smartphones', value: '92%' },
      leadClaim: { verb: { base: 'have', past: 'had' }, sup: 'highest', obj: 'ownership rate' },
      rest: [{ name: 'laptops', value: '78%' }, { name: 'tablets', value: '54%' }],
      last: { name: 'smartwatches', value: '28%' },
      lastClaim: { verb: { base: 'have', past: 'had' }, sup: 'lowest', obj: 'ownership rate' },
      extra: 'Interestingly, more than half of adults in Sweden owned a tablet, at 54%, compared with only 41% in Italy.'
    },
    body2: {
      topic: 'Italy',
      lead: { name: 'smartphones', value: '88%' },
      leadClaim: { verb: { base: 'have', past: 'had' }, sup: 'highest', obj: 'ownership rate' },
      rest: [{ name: 'laptops', value: '62%' }, { name: 'tablets', value: '41%' }],
      last: { name: 'smartwatches', value: '18%' },
      lastClaim: { verb: { base: 'have', past: 'had' }, sup: 'lowest', obj: 'ownership rate' },
      extra: 'It is interesting to note that the figures for Sweden were higher than those of Italy in every category, especially for laptops, at 78% compared with 62%.'
    }
  }),
  buildSnapshotExercise({
    id: 'gb-energy-bills',
    promptId: 'snapshot-energy-bills',
    chartNoun: 'pie charts',
    subject: 'the percentage of household energy bills spent on each type of energy in France and Poland',
    year: '2022',
    overview: {
      a: 'electricity',
      aVerb: { base: 'account', past: 'accounted' },
      aRest: ' for the largest proportion of energy bills in France',
      linker: 'whereas',
      b: 'heating',
      bVerb: { base: 'make', past: 'made' },
      bRest: ' up the largest proportion in Poland'
    },
    body1: {
      topic: 'France',
      lead: { name: 'electricity', value: '42%' },
      leadClaim: { verb: { base: 'account', past: 'accounted', particle: ' for' }, sup: 'highest', obj: 'proportion of energy bills' },
      rest: [{ name: 'heating', value: '34%' }, { name: 'cooking', value: '14%' }],
      last: { name: 'other costs', value: '10%' },
      lastClaim: { verb: { base: 'make', past: 'made', particle: ' up' }, sup: 'smallest', obj: 'proportion' },
      extra: 'Interestingly, the figure for electricity in France was 12 percentage points higher than that of Poland.'
    },
    body2: {
      topic: 'Poland',
      lead: { name: 'heating', value: '48%' },
      leadClaim: { verb: { base: 'account', past: 'accounted', particle: ' for' }, sup: 'highest', obj: 'proportion of energy bills' },
      rest: [{ name: 'electricity', value: '30%' }, { name: 'cooking', value: '12%' }],
      last: { name: 'other costs', value: '10%' },
      lastClaim: { verb: { base: 'make', past: 'made', particle: ' up' }, sup: 'smallest', obj: 'proportion' },
      extra: 'It is interesting to note that the figure for heating in Poland was 14 percentage points higher than that of France.'
    }
  }),
  buildSnapshotExercise({
    id: 'gb-airport-scores',
    promptId: 'snapshot-airport-scores',
    chartNoun: 'table',
    subject: 'the average scores given by passengers to five airports in four categories',
    year: '2024',
    overview: {
      a: 'Changi',
      aVerb: { base: 'receive', past: 'received' },
      aRest: ' the highest scores in every category',
      linker: 'while',
      b: 'City West',
      bVerb: { base: 'receive', past: 'received' },
      bRest: ' the lowest'
    },
    body1: {
      topic: 'cleanliness',
      lead: { name: 'Changi', value: '9.4' },
      leadClaim: { verb: { base: 'receive', past: 'received' }, sup: 'highest', obj: 'score' },
      rest: [{ name: 'Incheon', value: '9.0' }, { name: 'Heathrow', value: '8.2' }],
      last: { name: 'City West', value: '7.1' },
      lastClaim: { verb: { base: 'receive', past: 'received' }, sup: 'lowest', obj: 'score' },
      extra: 'Similarly, Changi was rated the highest for shopping, at 9.1, while City West scored only 6.8.'
    },
    body2: {
      topic: 'security',
      lead: { name: 'Changi', value: '8.8' },
      leadClaim: { verb: { base: 'receive', past: 'received' }, sup: 'highest', obj: 'score' },
      rest: [{ name: 'Incheon', value: '8.5' }, { name: 'Suvarnabhumi', value: '7.6' }],
      last: { name: 'City West', value: '6.2' },
      lastClaim: { verb: { base: 'receive', past: 'received' }, sup: 'lowest', obj: 'score' },
      extra: 'Interestingly, Heathrow scored only 7.4 for security, although it received 8.8 for shopping. It is interesting to note that Changi also received the highest score for staff service, at 9.2.'
    }
  }),
  buildSnapshotExercise({
    id: 'gb-study-hours',
    promptId: 'snapshot-study-hours',
    chartNoun: 'bar chart',
    subject: 'the average number of hours secondary students in Finland and Mexico spent on each subject per week',
    year: '2023',
    overview: {
      a: 'languages',
      aVerb: { base: 'take', past: 'took' },
      aRest: ' up the most study time in Finland',
      linker: 'whereas',
      b: 'mathematics',
      bVerb: { base: 'take', past: 'took' },
      bRest: ' up the most in Mexico'
    },
    body1: {
      topic: 'Finland',
      lead: { name: 'languages', value: '5.5 hours' },
      leadClaim: { verb: { base: 'take', past: 'took', particle: ' up' }, sup: 'most', obj: 'study time' },
      rest: [{ name: 'mathematics', value: '4.5' }, { name: 'science', value: '4' }],
      restUnit: ' hours',
      last: { name: 'arts', value: '3 hours' },
      lastClaim: { verb: { base: 'take', past: 'took', particle: ' up' }, sup: 'least', obj: 'study time' },
      extra: 'Interestingly, students in Finland spent 2 more hours on languages than those in Mexico.'
    },
    body2: {
      topic: 'Mexico',
      lead: { name: 'mathematics', value: '6.5 hours' },
      leadClaim: { verb: { base: 'take', past: 'took', particle: ' up' }, sup: 'most', obj: 'study time' },
      rest: [{ name: 'science', value: '5' }, { name: 'languages', value: '3.5' }],
      restUnit: ' hours',
      last: { name: 'arts', value: '2 hours' },
      lastClaim: { verb: { base: 'take', past: 'took', particle: ' up' }, sup: 'least', obj: 'study time' },
      extra: 'It is interesting to note that students in Mexico spent 2 more hours on mathematics than those in Finland.'
    }
  }),

  buildProcessExercise({
    id: 'gb-olive-oil',
    promptId: 'process-olive-oil',
    subject: 'olive oil is produced',
    stageCount: 'six',
    firstStage: 'harvesting',
    lastStage: 'bottling',
    earlyPassive: 'olives are harvested and washed',
    midPassive: 'the olives are crushed and pressed',
    latePassive: 'the oil is separated, bottled and labelled'
  }),
  buildProcessExercise({
    id: 'gb-tea-production',
    promptId: 'process-tea-production',
    subject: 'black tea is produced',
    stageCount: 'seven',
    firstStage: 'plucking',
    lastStage: 'packing',
    earlyPassive: 'tea leaves are plucked and withered',
    midPassive: 'the leaves are rolled and oxidised',
    latePassive: 'the tea is dried, sorted and packed'
  }),
  buildProcessExercise({
    id: 'gb-glass-recycling',
    promptId: 'process-glass-recycling',
    subject: 'glass bottles are recycled',
    stageCount: 'seven',
    firstStage: 'collection',
    lastStage: 'cooling new bottles',
    earlyPassive: 'used bottles are collected, sorted and washed',
    midPassive: 'the glass is crushed and melted',
    latePassive: 'new bottles are shaped, cooled and checked'
  }),
  buildProcessExercise({
    id: 'gb-sugar-cane',
    promptId: 'process-sugar-cane',
    subject: 'sugar is produced from sugar cane',
    stageCount: 'eight',
    firstStage: 'harvesting',
    lastStage: 'packaging',
    earlyPassive: 'sugar cane is harvested and crushed',
    midPassive: 'the juice is filtered, boiled and crystallised',
    latePassive: 'the sugar is spun, dried and packaged'
  }),
  buildProcessExercise({
    id: 'gb-solar-panel',
    promptId: 'process-solar-panel',
    subject: 'solar panels are manufactured',
    stageCount: 'six',
    firstStage: 'purifying silicon',
    lastStage: 'testing',
    earlyPassive: 'silicon is purified and cut into wafers',
    midPassive: 'the wafers are treated and wired into cells',
    latePassive: 'cells are assembled into panels, tested and packaged'
  })
]
