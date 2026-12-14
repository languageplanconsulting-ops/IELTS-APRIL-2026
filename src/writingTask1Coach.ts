// P'Doy แนะนำ for Academic Task 1, made for the chart on screen, and the "which type is this?"
// step before writing.
//
// - Patterns follow the Task 1 SOP in CLAUDE.md (taught openers, Overview opener, the closed
//   transition list). Checked by verify:writing-coach.
// - Per-question lines use only what the learner can already see on the chart (chart type,
//   years, pie titles, map years, process stages) — never the model sentence, because most of
//   its openers and phrases are blanks the learner has to fill.

import {
  getIeltsTask1ChartNoun,
  getWritingTask1ExamStem,
  type WritingTask1PracticePrompt
} from './writingGuideData'
import { getWritingGuidedBuilder, type WgbStep } from './writingGuidedBuilder'
import { WRITING_LESSON } from './writingCourseSources'

export type Task1TypeId = 'timeline' | 'no-timeline' | 'mixed' | 'map' | 'process'

export type Task1TypeGuide = { id: Task1TypeId; titleEn: string; titleTh: string; spotTh: string }

export const TASK1_TYPE_GUIDES: Record<Task1TypeId, Task1TypeGuide> = {
  timeline: {
    id: 'timeline',
    titleEn: 'Timeline',
    titleTh: 'มีช่วงเวลา (หลายปี)',
    spotTh: 'กราฟมีหลายปี ข้อมูลเปลี่ยนไปตามเวลา — line graph, bar chart หรือ table ที่มีปีเรียงกัน'
  },
  'no-timeline': {
    id: 'no-timeline',
    titleEn: 'No timeline',
    titleTh: 'ไม่มีช่วงเวลา',
    spotTh: 'ข้อมูลอยู่ในปีเดียวหรือไม่มีปี ให้เทียบกันในจุดเดียว — pie chart, bar chart หรือ table'
  },
  mixed: {
    id: 'mixed',
    titleEn: 'Mixed',
    titleTh: 'กราฟผสม',
    spotTh: 'มีกราฟ 2–3 แบบในข้อเดียว เช่น pie chart + line graph'
  },
  map: {
    id: 'map',
    titleEn: 'Map',
    titleTh: 'แผนที่',
    spotTh: 'แผนที่ 2 ภาพของที่เดียวกันคนละปี ให้บอกว่าอะไรเปลี่ยนไป'
  },
  process: {
    id: 'process',
    titleEn: 'Process',
    titleTh: 'แผนภาพขั้นตอน',
    spotTh: 'แผนภาพบอกขั้นตอนการผลิต หรือวงจร ตั้งแต่ต้นจนจบ'
  }
}

export const TASK1_TYPE_ORDER: Task1TypeId[] = ['timeline', 'no-timeline', 'mixed', 'map', 'process']

export const task1TypeOf = (prompt: WritingTask1PracticePrompt): Task1TypeId =>
  prompt.kind === 'snapshot' ? 'no-timeline' : prompt.kind

/** The closed list from the Task 1 SOP — every body sentence after the first starts with one. */
export const TASK1_TRANSITIONS = [
  'However',
  'On the other hand',
  'In contrast',
  'Likewise',
  'Similarly',
  'Interestingly',
  'Surprisingly',
  'It is interesting to note that'
]

const quote = (text: string, max = 160) => {
  const clean = text.trim()
  return `“${clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean}”`
}

const list = (items: string[], max = 4) =>
  items.length > max ? `${items.slice(0, max).map((item) => `“${item}”`).join(', ')} …` : items.map((item) => `“${item}”`).join(', ')

/** Chart nouns as the learner sees them ("line graph", "pie chart and table"). */
export const task1ChartNouns = (prompt: WritingTask1PracticePrompt): string[] => {
  if (prompt.kind === 'timeline' || prompt.kind === 'snapshot') return [getIeltsTask1ChartNoun(prompt.chartType)]
  if (prompt.kind === 'mixed') return [...new Set(prompt.panels.map((panel) => getIeltsTask1ChartNoun(panel.chartType)))]
  if (prompt.kind === 'map') return ['maps']
  return ['diagram']
}

/** Years shown on the chart (timeline / mixed timeline panels / map), first and last. */
const chartYears = (prompt: WritingTask1PracticePrompt): [string, string] | null => {
  if (prompt.kind === 'timeline') return [String(prompt.years[0]), String(prompt.years[prompt.years.length - 1])]
  if (prompt.kind === 'map') return [prompt.before.year, prompt.after.year]
  if (prompt.kind === 'mixed') {
    const years = prompt.panels.flatMap((panel) => (panel.kind === 'timeline' ? panel.years : []))
    if (years.length) return [String(Math.min(...years)), String(Math.max(...years))]
  }
  return null
}

/** Years a model body paragraph covers (years are chart data, never blanks). */
const paragraphYears = (prompt: WritingTask1PracticePrompt, role: WgbStep['role']): [string, string] | null => {
  const step = getWritingGuidedBuilder(prompt.id)?.steps.find((item) => item.role === role)
  if (!step) return null
  const text = step.segments.map((segment) => (segment.kind === 'text' ? segment.text : '')).join(' ')
  const years = (text.match(/\b(?:19|20)\d{2}\b/g) || []).map(Number)
  if (!years.length) return null
  // The paragraph starts at the first year it names ("From 2018 onwards") and runs to the latest.
  return [String(years[0]), String(Math.max(...years))]
}

/** What the chart is made of, from its own labels (pies, bars, rows). */
const snapshotGroups = (prompt: WritingTask1PracticePrompt): string => {
  if (prompt.kind !== 'snapshot') return ''
  if (prompt.pies?.length) return `กราฟนี้มี ${prompt.pies.length} วง: ${list(prompt.pies.map((pie) => pie.title))}`
  if (prompt.series && prompt.series.length > 1) return `กราฟนี้มี ${prompt.series.length} กลุ่ม: ${list(prompt.series.map((item) => item.label))}`
  if (prompt.tableRows?.length) return `ตารางมี ${prompt.tableRows.length} แถว: ${list(prompt.tableRows.map((row) => row.entity))}`
  if (prompt.categories?.length) return `กราฟนี้มี ${prompt.categories.length} หมวด: ${list(prompt.categories)}`
  return ''
}

/** This question, for this paragraph: what to look at on the chart. */
export const task1QuestionLine = (prompt: WritingTask1PracticePrompt, role: WgbStep['role']): string => {
  // Chart names ("bar chart") are often blanks, so the learner names the chart themself.
  const nouns = prompt.kind === 'mixed' ? `${prompt.panels.length} กราฟ` : 'กราฟ'
  const years = chartYears(prompt)
  const span = years ? ` ปี ${years[0]}–${years[1]}` : ''
  if (role === 'intro') {
    const nameIt =
      prompt.kind === 'map' ? ' (The maps compare …)' : prompt.kind === 'process' ? ' (This chart shows the process of …)' : ' และบอกว่าเป็นกราฟชนิดไหน'
    return `ข้อนี้:${span ? `${span} ·` : ''} โจทย์ ${quote(getWritingTask1ExamStem(prompt), 240)} → เขียนใหม่ด้วยคำของเรา${nameIt}`
  }
  if (prompt.kind === 'timeline') {
    if (role === 'overview') return `ข้อนี้: ดูทั้งช่วง${span} — อะไรขึ้น อะไรลง`
    const covered = paragraphYears(prompt, role)
    return covered ? `ข้อนี้: ย่อหน้านี้เล่าปี ${covered[0]} → ${covered[1]} ใส่ปีและตัวเลขจริงทุกประโยค` : `ข้อนี้: ${nouns}${span}`
  }
  if (prompt.kind === 'snapshot') {
    const groups = snapshotGroups(prompt)
    if (role === 'overview') return `ข้อนี้: ${groups || nouns} — อะไรมากที่สุด อะไรน้อยที่สุด`
    if (prompt.pies?.length === 2) {
      const pie = prompt.pies[role === 'body1' ? 0 : 1]
      return `ข้อนี้: ย่อหน้านี้เล่าวง${role === 'body1' ? 'แรก' : 'ที่สอง'} “${pie.title}” พร้อมตัวเลขจริง`
    }
    return `ข้อนี้: ${groups || nouns} — แบ่งเป็น 2 กลุ่ม ย่อหน้านี้เล่ากลุ่ม${role === 'body1' ? 'แรก' : 'ที่สอง'} พร้อมตัวเลขจริง`
  }
  if (prompt.kind === 'mixed') {
    if (role === 'overview') return `ข้อนี้มี ${nouns} — บอกจุดเด่นของแต่ละกราฟ`
    const count = prompt.panels.length
    if (role === 'body1') return `ข้อนี้มี ${nouns} — ย่อหน้านี้เล่า${count > 2 ? 'กราฟแรก ๆ' : 'กราฟแรก'} พร้อมตัวเลขจริง`
    const last = prompt.panels[count - 1]
    return last.kind === 'timeline'
      ? `ข้อนี้มี ${nouns} — ย่อหน้านี้เล่ากราฟสุดท้าย (มีช่วงเวลา ${last.years[0]}–${last.years[last.years.length - 1]}) ใส่ปีจริงทุกประโยค`
      : `ข้อนี้มี ${nouns} — ย่อหน้านี้เล่ากราฟสุดท้าย พร้อมตัวเลขจริง`
  }
  if (prompt.kind === 'map') {
    if (role === 'overview') return `ข้อนี้: เทียบแผนที่ปี ${prompt.before.year} กับ ${prompt.after.year} — อะไรเพิ่ม อะไรหาย อะไรเปลี่ยน`
    return `ข้อนี้: เทียบปี ${prompt.before.year} → ${prompt.after.year} ทีละส่วน — ย่อหน้านี้เล่า${role === 'body1' ? 'ส่วนแรก' : 'อีกส่วน'}ของแผนที่`
  }
  // process
  if (role === 'overview') return 'ข้อนี้: นับขั้นตอนในแผนภาพ แล้วบอกขั้นแรกกับขั้นสุดท้าย'
  const stages = prompt.stages
  return role === 'body1'
    ? `ข้อนี้: ครึ่งแรกของขั้นตอน เริ่มที่ “${stages[0]?.label ?? ''}” เรียงตามลูกศร`
    : `ข้อนี้: ครึ่งหลังของขั้นตอน จบที่ “${stages[stages.length - 1]?.label ?? ''}”`
}

// ── The plan shown after the right type is picked ─────────────────────────────────────────

const JOB_TH: Record<Task1TypeId, Record<WgbStep['role'], string>> = {
  timeline: {
    intro: '1 ประโยค: ปูโจทย์ด้วยคำของเรา + ช่วงปี แล้วหยุด',
    overview: '1 ประโยค: อะไรขึ้น อะไรลง — ไม่ใส่ตัวเลข',
    body1: 'ปีแรก → ปีกลาง พร้อมตัวเลขจริง',
    body2: 'ปีกลาง → ปีสุดท้าย พร้อมตัวเลขจริง'
  },
  'no-timeline': {
    intro: '1 ประโยค: ปูโจทย์ด้วยคำของเรา แล้วหยุด',
    overview: '1 ประโยค: อะไรมากที่สุด while อะไรน้อยที่สุด — ไม่ใส่ตัวเลข',
    body1: 'กลุ่มแรก พร้อมตัวเลขจริง',
    body2: 'กลุ่มที่สอง พร้อมตัวเลขจริง'
  },
  mixed: {
    intro: '1 ประโยค: ปูโจทย์ให้ครบทุกกราฟ แล้วหยุด',
    overview: '1 ประโยค: จุดเด่นกราฟแรก while จุดเด่นกราฟที่สอง — ไม่ใส่ตัวเลข',
    body1: 'กราฟแรก พร้อมตัวเลขจริง',
    body2: 'กราฟที่สอง พร้อมตัวเลขจริง'
  },
  map: {
    intro: '1 ประโยค: ปูโจทย์ + ปีของแผนที่ทั้งสอง แล้วหยุด',
    overview: '1 ประโยค: มีการเปลี่ยนแปลงอะไรบ้าง',
    body1: 'ส่วนแรกของแผนที่ (เช่น ทิศเหนือ / ตะวันตก)',
    body2: 'อีกส่วนของแผนที่ (เช่น ทิศใต้ / ตะวันออก)'
  },
  process: {
    intro: '1 ประโยค ตามสูตร แล้วหยุด',
    overview: '1 ประโยค: กี่ขั้น เริ่มจากอะไร จบที่อะไร',
    body1: 'ครึ่งแรกของขั้นตอน เรียงตามลำดับ + passive (is / are + V3)',
    body2: 'ครึ่งหลังของขั้นตอน + passive (is / are + V3)'
  }
}

const OVERVIEW_OPENER = 'Overall, it can be clearly observed that …'

/** The taught opener of each paragraph, with this chart's own type and years filled in. */
const openerFor = (prompt: WritingTask1PracticePrompt, role: WgbStep['role']): string => {
  const type = task1TypeOf(prompt)
  const years = chartYears(prompt)
  if (role === 'overview') {
    if (type === 'map') return 'Overall, it can be clearly observed that various transformations took place, including …'
    if (type === 'process') return 'Overall, it can be clearly observed that the process entails … steps, starting from … and culminating in …'
    return `${OVERVIEW_OPENER}, while …`
  }
  if (type === 'timeline') {
    if (role === 'intro') return `The [ชนิดกราฟ] compares … over a … period from ${years?.[0]} to ${years?.[1]}, measured in …`
    const covered = paragraphYears(prompt, role)
    if (role === 'body1') return `Starting in ${covered?.[0] ?? years?.[0]}, at …, …`
    return `From ${covered?.[0] ?? '…'} onwards, …`
  }
  if (type === 'process') {
    if (role === 'intro') return 'This chart shows the process of … from start to completion.'
    return role === 'body1' ? 'First, … → Next, … → After that, …' : 'Subsequently, … → Then, … → Finally, …'
  }
  if (role === 'intro') {
    if (type === 'map') return `The maps compare … from ${years?.[0]} to ${years?.[1]}.`
    if (type === 'mixed') return 'The charts compare …'
    return 'The [ชนิดกราฟ] compares …'
  }
  if (type === 'map') return role === 'body1' ? 'Starting with the … part of the map, …' : 'In terms of the … section of the map, …'
  return role === 'body1' ? 'Starting with …, at …, …' : 'In terms of …, …'
}

const ROLE_LABEL: Record<WgbStep['role'], string> = {
  intro: 'Introduction',
  overview: 'Overview',
  body1: 'Body 1',
  body2: 'Body 2'
}

export const task1PatternPlan = (prompt: WritingTask1PracticePrompt) =>
  (['intro', 'overview', 'body1', 'body2'] as const).map((role) => ({
    role,
    label: ROLE_LABEL[role],
    jobTh: JOB_TH[task1TypeOf(prompt)][role],
    openers: [openerFor(prompt, role)]
  }))

/** Shown under the plan (not for Process, which the transition rule does not cover). */
export const task1PlanNoteTh = (prompt: WritingTask1PracticePrompt): string =>
  prompt.kind === 'process'
    ? 'Body เรียงตามขั้นตอนในแผนภาพ ใช้ passive ทุกประโยค'
    : `Body: ประโยคแรกใช้ตัวเปิดด้านบน ประโยคต่อไปทุกประโยคขึ้นต้นด้วยคำในลิสต์นี้เท่านั้น — ${TASK1_TRANSITIONS.join(' · ')}`

export const task1WrongPickTh = (picked: Task1TypeId, prompt: WritingTask1PracticePrompt): string =>
  `ยังไม่ใช่ครับ — แบบ “${TASK1_TYPE_GUIDES[picked].titleTh}” ${TASK1_TYPE_GUIDES[picked].spotTh} ` +
  `ลองดูกราฟและโจทย์ข้อนี้อีกครั้ง: ${quote(getWritingTask1ExamStem(prompt))}`

/** Most helpful lessons for this chart: its own chart lesson first, then the pattern / basics. */
export const task1TypeLessons = (prompt: WritingTask1PracticePrompt): string[] => {
  if (prompt.kind === 'timeline') {
    if (prompt.chartType === 'bar-chart') return [WRITING_LESSON.barChart, WRITING_LESSON.lineGraph]
    if (prompt.chartType === 'table') return [WRITING_LESSON.table, WRITING_LESSON.lineGraph]
    return [WRITING_LESSON.lineGraph, WRITING_LESSON.task1Intro]
  }
  if (prompt.kind === 'snapshot') {
    if (prompt.chartType === 'pie-chart') return [WRITING_LESSON.pieChart, WRITING_LESSON.task1Intro]
    if (prompt.chartType === 'table') return [WRITING_LESSON.table, WRITING_LESSON.task1Intro]
    return [WRITING_LESSON.barChart, WRITING_LESSON.task1Intro]
  }
  if (prompt.kind === 'mixed') {
    const types = new Set(prompt.panels.map((panel) => panel.chartType))
    const lesson =
      types.has('bar-chart') && types.has('line-graph')
        ? WRITING_LESSON.mixedBarLine
        : types.has('bar-chart') && types.has('pie-chart')
          ? WRITING_LESSON.mixedBarPie
          : types.has('pie-chart') && types.has('table')
            ? WRITING_LESSON.mixedPieTable
            : WRITING_LESSON.mixedChecklist
    return [lesson, WRITING_LESSON.mixedChecklist].filter((key, index, all) => all.indexOf(key) === index)
  }
  if (prompt.kind === 'map') return [WRITING_LESSON.map, WRITING_LESSON.task1Intro]
  return [WRITING_LESSON.process, WRITING_LESSON.task1Intro]
}
