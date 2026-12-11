import {
  WRITING_MAP_PRACTICE_PROMPTS,
  WRITING_BAND7_TASK1_SAMPLE,
  WRITING_MIXED_PRACTICE_PROMPTS,
  WRITING_PROCESS_PRACTICE_PROMPTS,
  WRITING_SNAPSHOT_PRACTICE_PROMPTS,
  WRITING_TIMELINE_PRACTICE_PROMPTS
} from '../src/writingGuideData'
import { assembleGuidedEssay, getWritingGuidedBuilder } from '../src/writingGuidedBuilder'
import { WRITING_GUIDED_BUILDERS } from '../src/writingGuidedBuilder'
import { EXTRA_TASK1_GUIDED_BUILDERS } from '../src/writingTask1ExtraBuilders'
import { EXTRA_MAP_GUIDED_BUILDERS } from '../src/writingTask1MapExercises'
import { countIeltsWords, countTask1Paragraphs } from '../src/writingTask1WordCount'

const prompts = [
  ...WRITING_TIMELINE_PRACTICE_PROMPTS,
  ...WRITING_SNAPSHOT_PRACTICE_PROMPTS,
  ...WRITING_MIXED_PRACTICE_PROMPTS,
  ...WRITING_MAP_PRACTICE_PROMPTS,
  ...WRITING_PROCESS_PRACTICE_PROMPTS
]

const forbiddenTiming = [
  /from the midpoint onward/i,
  /from the midpoint onwards/i,
  /halfway through/i,
  /roughly halfway/i,
  /by the later year/i,
  /by the end of (?:the|this) (?:given )?period/i,
  /at the start of (?:the|this) (?:given )?period/i
]

// The course study sheets teach "S + V, while/whereas S + V" and "before/after + V-ing"
// (Line Graph / Bar chart / Map sheets), so those are allowed in bodies.
const forbiddenComplexStructures = [
  /,\s+with\s+[^,.]{0,100}\b[\p{L}]+ing\b/giu,
  /\bso that\b/gi,
  /;\s*/g
]

/**
 * Filler the teacher rejected (Dec 2026): not taught in the course, no chart data.
 * Applies to timeline / snapshot / mixed / map essays (process diagrams excluded).
 */
const forbiddenFillerPhrases = [
  /revealing a substantial initial difference/i,
  /narrowing the gap between the figures/i,
  /recording its strongest result/i,
  /over the same interval/i,
  /at its lowest recorded level/i,
  /confirming the marked contrast/i,
  /focusing on key changes/i,
  /replaced into/i,
  /smallest in share/i,
  /placing it ahead of every other category/i,
  /the most prominent result/i,
  /illustrates the considerable gap/i,
  /occupied the middle positions/i,
  /none matched the result/i,
  /least significant result/i,
  /the highest figure shown/i,
  /this (?:ranking|pattern|distinction) remained clear/i,
  /\bMeanwhile\b/,
  /included in the data/i,
  /contrasting with that of/i,
  // The course sheets say "compared to", never "compared with".
  /\bcompared with\b/i
]

/**
 * SOP (CLAUDE.md): in timeline / snapshot / map bodies, every sentence AFTER the
 * paragraph's taught opener must start with one of these — and nothing else.
 */
const APPROVED_BODY_TRANSITIONS = [
  'However',
  'On the other hand',
  'In contrast',
  'Likewise',
  'Similarly',
  'Interestingly',
  'Surprisingly',
  'It is interesting to note that',
  'It is noticeable that'
]

const splitSentences = (text: string): string[] =>
  text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean)

const validateBodyTransitions = (label: string, paragraphs: { role: string; text: string }[], failures: string[]) => {
  for (const paragraph of paragraphs) {
    if (paragraph.role !== 'body1' && paragraph.role !== 'body2') continue
    splitSentences(paragraph.text).forEach((sentence, index) => {
      if (index === 0) return // Body 1 "Starting with …" / Body 2 "In terms of …"
      const approved = APPROVED_BODY_TRANSITIONS.some(
        (transition) => sentence === transition || sentence.startsWith(`${transition} `) || sentence.startsWith(`${transition},`)
      )
      if (!approved) {
        failures.push(
          `${label}: body sentence must start with an approved transition (got “${sentence.split(/[\s,]+/).slice(0, 3).join(' ')}…”)`
        )
      }
    })
  }
}

const sentenceCount = (text: string): number =>
  text
    .split(/[.!?]+(?=\s|$)/)
    .map((sentence) => sentence.trim())
    .filter(Boolean).length

const validComparisonOpening =
  /^(?:The (?:line graph|bar chart|pie chart|table|diagram) compares\b|The (?:(?:two )?pie charts|charts|maps|pie chart and line graph) compare\b)/
const forbiddenIntroReportingVerb = /\b(?:illustrat(?:e|es|ed|ing)|show(?:s|ed|ing)?)\b/i
/**
 * SOP (CLAUDE.md): the Introduction is one sentence with no trailing filler
 * clause (no "presenting …", "allowing … to be identified", "highlighting …").
 * No legitimate introduction uses a ", …ing" tail, so this catches the class.
 */
const forbiddenIntroFillerClause = /,\s*[a-z]+ing\b[^.]*$/i
const snapshotOverviewByPrompt: Record<string, string> = {
  'snapshot-vietnam-us-exports':
    'Overall, it can be clearly observed that coffee accounted for the largest proportion of Vietnam’s exports to the US, while aircraft parts made up the largest proportion of US exports to Vietnam.',
  'snapshot-uk-thailand-spending':
    'Overall, it can be clearly observed that housing in the UK accounted for the largest proportion of household spending, while healthcare in Thailand accounted for the smallest.',
  'snapshot-germany-australia-energy':
    'Overall, it can be clearly observed that renewable energy made up the largest share in Germany, while coal accounted for the largest share in Australia.',
  'snapshot-universities-table':
    'Overall, it can be clearly observed that Oxford had the highest research output, while Chulalongkorn recorded the lowest figure for every indicator.',
  'snapshot-household-waste':
    'Overall, it can be clearly observed that non-recycled waste accounted for the largest proportion in 2008, whereas recycled waste made up the majority in 2018.',
  'snapshot-museum-visitors':
    'Overall, it can be clearly observed that the British Museum had the most visitors, while the Science Museum had the fewest.',
  'snapshot-phone-brands':
    'Overall, it can be clearly observed that Apple accounted for the largest proportion of the market, while Oppo made up the smallest.',
  'snapshot-student-majors':
    'Overall, it can be clearly observed that business was the most popular major in Japan, while engineering attracted the largest proportion of students in South Korea.',
  'snapshot-commute-modes':
    'Overall, it can be clearly observed that public transport accounted for the largest proportion of workers in Singapore, whereas private cars made up the largest proportion in Bangkok.',
  'snapshot-hotel-ratings':
    'Overall, it can be clearly observed that Hotel Orchid received the highest score for location, while Budget Inn received the lowest scores in almost every category.',
  'snapshot-water-use':
    'Overall, it can be clearly observed that agriculture accounted for the largest proportion of water use in Australia, whereas industry made up the largest proportion in Canada.',
  'snapshot-food-delivery-apps':
    'Overall, it can be clearly observed that GrabFood accounted for the largest proportion of orders, while other apps made up the smallest.',
  'snapshot-device-ownership':
    'Overall, it can be clearly observed that smartphones were the most commonly owned device in both Sweden and Italy, while smartwatches were the least common in both countries.',
  'snapshot-energy-bills':
    'Overall, it can be clearly observed that electricity accounted for the largest proportion of energy bills in France, whereas heating made up the largest proportion in Poland.',
  'snapshot-airport-scores':
    'Overall, it can be clearly observed that Changi received the highest scores in every category, while City West received the lowest.',
  'snapshot-study-hours':
    'Overall, it can be clearly observed that languages took up the most study time in Finland, whereas mathematics took up the most in Mexico.'
}
const pieBodyOpenings: Record<string, [string, string]> = {
  'snapshot-vietnam-us-exports': ['Starting with Vietnam’s exports to the US,', 'In terms of US exports to Vietnam,'],
  'snapshot-germany-australia-energy': ['Starting with Germany,', 'In terms of Australia,'],
  'snapshot-household-waste': ['Starting with 2008,', 'In terms of 2018,'],
  'snapshot-phone-brands': ['Starting with the two leading brands,', 'In terms of the smaller brands,'],
  'snapshot-commute-modes': ['Starting with Singapore,', 'In terms of Bangkok,'],
  'snapshot-food-delivery-apps': ['Starting with the two leading apps,', 'In terms of the smaller apps,'],
  'snapshot-energy-bills': ['Starting with France,', 'In terms of Poland,']
}

const validateIntroduction = (
  label: string,
  introduction: string,
  failures: string[],
  kind?: string
) => {
  if (sentenceCount(introduction) !== 1) {
    failures.push(`${label}: introduction must contain exactly one sentence`)
  }
  if (kind === 'process') {
    if (label === 'process-instant-coffee') {
      if (
        !/^This chart shows the process of .+ from start to completion\.$/.test(introduction)
      ) {
        failures.push(
          `${label}: process introduction must be “This chart shows the process of … from start to completion.”`
        )
      }
      return
    }
    if (!validComparisonOpening.test(introduction)) {
      failures.push(`${label}: introduction must begin with “The [visual] compare/compares”`)
    }
    return
  }
  if (!validComparisonOpening.test(introduction)) {
    failures.push(`${label}: introduction must begin with “The [visual] compare/compares”`)
  }
  const forbidden = introduction.match(forbiddenIntroReportingVerb)?.[0]
  if (forbidden) {
    failures.push(`${label}: forbidden introduction reporting verb “${forbidden}”`)
  }
  // SOP (CLAUDE.md, 11 Dec 2026): taught Introduction shapes, nothing tacked on.
  if (/included in the data|across the categories/i.test(introduction)) {
    failures.push(`${label}: introduction filler “across the categories included in the data” is not taught`)
  }
  if (kind === 'timeline' && !/ over a \d+-year period from \d{4} to \d{4}, measured in [^,.]+\.$/.test(introduction)) {
    failures.push(`${label}: timeline introduction must end “over a N-year period from YEAR to YEAR, measured in UNIT.”`)
  }
  if (kind === 'snapshot' && (!/ in \d{4}(?: and \d{4})?\.$/.test(introduction) || /such as|measured in/i.test(introduction))) {
    failures.push(`${label}: no-timeline introduction must end at “in YEAR.” (no “such as” / “measured in”)`)
  }
  const fillerClause = introduction.match(forbiddenIntroFillerClause)?.[0]
  if (fillerClause) {
    failures.push(`${label}: introduction must not have a trailing filler clause “${fillerClause.trim()}”`)
  }
}

const failures: string[] = []
const seen = new Set<string>()
const allBuilders = [...WRITING_GUIDED_BUILDERS, ...EXTRA_MAP_GUIDED_BUILDERS, ...EXTRA_TASK1_GUIDED_BUILDERS]

for (const prompt of prompts) {
  if (seen.has(prompt.id)) failures.push(`${prompt.id}: duplicate prompt id`)
  seen.add(prompt.id)

  const exercise = getWritingGuidedBuilder(prompt.id)
  if (!exercise) {
    failures.push(`${prompt.id}: missing guided builder`)
    continue
  }
  const builderCount = allBuilders.filter((builder) => builder.promptId === prompt.id).length
  if (builderCount !== 1) failures.push(`${prompt.id}: expected one guided builder, found ${builderCount}`)

  const paragraphs = assembleGuidedEssay(exercise)
  const essay = paragraphs.map((paragraph) => paragraph.text).join(' ')
  const words = countTask1Paragraphs(paragraphs)
  if (words < 160 || words > 190) failures.push(`${prompt.id}: ${words} words (expected 160–190)`)
  const introduction = paragraphs.find((paragraph) => paragraph.role === 'intro')?.text ?? ''
  validateIntroduction(prompt.id, introduction, failures, prompt.kind)
  if (prompt.kind === 'timeline') {
    const overview = paragraphs.find((paragraph) => paragraph.role === 'overview')?.text ?? ''
    if (!/^Overall, it can be clearly observed that .+ experienced an upward trend, while .+ showed a downward trend over the given period\.$/.test(overview)) {
      failures.push(`${prompt.id}: timeline overview must be “Overall, it can be clearly observed that X experienced an upward trend, while Y showed a downward trend over the given period.”`)
    }
  }

  if (prompt.kind === 'process' && prompt.id === 'process-instant-coffee') {
    const overview = paragraphs.find((paragraph) => paragraph.role === 'overview')?.text ?? ''
    if (sentenceCount(overview) !== 1) {
      failures.push(`${prompt.id}: overview must contain exactly one sentence`)
    }
    if (
      !/^Overall, it can be clearly observed that the process entails .+ steps, starting from .+ and culminating in .+\.$/.test(
        overview
      )
    ) {
      failures.push(
        `${prompt.id}: overview must be “Overall, it can be clearly observed that the process entails … steps, starting from … and culminating in ….”`
      )
    }
  }

  for (const pattern of forbiddenTiming) {
    if (pattern.test(essay)) failures.push(`${prompt.id}: vague timing “${essay.match(pattern)?.[0]}”`)
  }

  if (prompt.kind === 'timeline' || prompt.kind === 'snapshot') {
    // The taught Overview frame is "Overall, it can be clearly observed that X, while Y",
    // so ", while" is required there; the ban still applies to the rest of the essay.
    const essayOutsideOverview = paragraphs
      .filter((paragraph) => paragraph.role !== 'overview')
      .map((paragraph) => paragraph.text)
      .join(' ')
    for (const pattern of forbiddenComplexStructures) {
      if (pattern.test(essayOutsideOverview)) {
        failures.push(`${prompt.id}: forbidden complex structure “${essayOutsideOverview.match(pattern)?.[0]}”`)
      }
      pattern.lastIndex = 0
    }
  }

  if (prompt.kind === 'timeline' || prompt.kind === 'snapshot' || prompt.kind === 'map') {
    validateBodyTransitions(prompt.id, paragraphs, failures)
  }

  if (prompt.kind !== 'process') {
    for (const pattern of forbiddenFillerPhrases) {
      const hit = essay.match(pattern)?.[0]
      if (hit) failures.push(`${prompt.id}: filler not taught in the course “${hit}”`)
    }
  }

  if (prompt.kind === 'timeline') {
    // Course Line Graph sheet: Body 1 "Starting in [year], …", Body 2 "From [year] onwards, …".
    const body1 = paragraphs.find((paragraph) => paragraph.role === 'body1')?.text ?? ''
    const body2 = paragraphs.find((paragraph) => paragraph.role === 'body2')?.text ?? ''
    if (!/^Starting in \d{4}, at /.test(body1)) {
      failures.push(`${prompt.id}: timeline Body 1 must begin “Starting in [year], at [number], …”`)
    }
    if (!/^From \d{4} onwards, /.test(body2)) {
      failures.push(`${prompt.id}: timeline Body 2 must begin “From [year] onwards, …”`)
    }
  }

  if (prompt.kind === 'snapshot') {
    const body1 = paragraphs.find((paragraph) => paragraph.role === 'body1')?.text ?? ''
    const body2 = paragraphs.find((paragraph) => paragraph.role === 'body2')?.text ?? ''
    if (!/^Starting with /.test(body1)) failures.push(`${prompt.id}: Body 1 must begin “Starting with …”`)
    if (!/^In terms of /.test(body2)) failures.push(`${prompt.id}: Body 2 must begin “In terms of …”`)
  }

  if (prompt.kind === 'timeline') {
    const bodyText = paragraphs
      .filter((paragraph) => paragraph.role === 'body1' || paragraph.role === 'body2')
      .map((paragraph) => paragraph.text)
      .join(' ')
    if (!prompt.years.some((year) => bodyText.includes(String(year)))) {
      failures.push(`${prompt.id}: timeline body does not state a chart year`)
    }
  }

  if (prompt.kind === 'snapshot') {
    const overview = paragraphs.find((paragraph) => paragraph.role === 'overview')?.text ?? ''
    const expectedOverview = snapshotOverviewByPrompt[prompt.id]
    if (overview !== expectedOverview) {
      failures.push(`${prompt.id}: overview must state only the taught largest/smallest features`)
    }
    if (sentenceCount(overview) !== 1) {
      failures.push(`${prompt.id}: overview must contain exactly one sentence`)
    }
    const forbiddenSnapshotPhrase = essay.match(/\bcontrasting(?:\s+with)?\b|\bleaving\s+other\s+sources\b/i)?.[0]
    if (forbiddenSnapshotPhrase) {
      failures.push(`${prompt.id}: forbidden No Timeline phrase “${forbiddenSnapshotPhrase}”`)
    }
    const requiredOpenings = pieBodyOpenings[prompt.id]
    if (requiredOpenings) {
      const body1 = paragraphs.find((paragraph) => paragraph.role === 'body1')?.text ?? ''
      const body2 = paragraphs.find((paragraph) => paragraph.role === 'body2')?.text ?? ''
      if (!body1.startsWith(requiredOpenings[0])) {
        failures.push(`${prompt.id}: pie-chart Body 1 must begin “${requiredOpenings[0]}”`)
      }
      if (!body2.startsWith(requiredOpenings[1])) {
        failures.push(`${prompt.id}: pie-chart Body 2 must begin “${requiredOpenings[1]}”`)
      }
    }
  }

  if (prompt.kind === 'map') {
    const body1 = paragraphs.find((paragraph) => paragraph.role === 'body1')?.text ?? ''
    const body2 = paragraphs.find((paragraph) => paragraph.role === 'body2')?.text ?? ''
    if (!/^Starting with the (?:northern|western) part of the map\b/.test(body1)) {
      failures.push(
        `${prompt.id}: map Body 1 must begin “Starting with the northern/western part of the map”`
      )
    }
    if (!/^In terms of the (?:eastern side|eastern section|southern section) of the map\b/.test(body2)) {
      failures.push(
        `${prompt.id}: map Body 2 must begin “In terms of the eastern side/section or southern section of the map”`
      )
    }
    const blanksByRole = Object.fromEntries(
      exercise.steps.map((step) => [
        step.role,
        step.segments.filter((segment) => segment.kind === 'blank').length
      ])
    )
    if ((blanksByRole.body1 ?? 0) < 9) {
      failures.push(`${prompt.id}: map Body 1 must have at least 9 questions`)
    }
    if ((blanksByRole.body2 ?? 0) < 9) {
      failures.push(`${prompt.id}: map Body 2 must have at least 9 questions`)
    }
    if ((blanksByRole.intro ?? 0) < 6) {
      failures.push(`${prompt.id}: map introduction must have at least 6 questions`)
    }
    if ((blanksByRole.overview ?? 0) < 7) {
      failures.push(`${prompt.id}: map overview must have at least 7 questions`)
    }
  }
}

const sampleText = WRITING_BAND7_TASK1_SAMPLE.segments.map((segment) => segment.text).join(' ')
const sampleIntroduction = sampleText.match(/^[^.!?]+[.!?]/)?.[0] ?? ''
validateIntroduction('Band 7 Task 1 sample', sampleIntroduction, failures)
const sampleWords = countIeltsWords(sampleText)
if (sampleWords < 160 || sampleWords > 190) {
  failures.push(`Band 7 Task 1 sample: ${sampleWords} words (expected 160–190)`)
}
for (const pattern of forbiddenTiming) {
  if (pattern.test(sampleText)) failures.push(`Band 7 Task 1 sample: vague timing “${sampleText.match(pattern)?.[0]}”`)
}
for (const pattern of forbiddenComplexStructures) {
  if (pattern.test(sampleText)) {
    failures.push(`Band 7 Task 1 sample: forbidden complex structure “${sampleText.match(pattern)?.[0]}”`)
  }
  pattern.lastIndex = 0
}

if (failures.length) {
  console.error(`Task 1 validation failed (${failures.length} issue${failures.length === 1 ? '' : 's'}):`)
  failures.forEach((failure) => console.error(`- ${failure}`))
  process.exit(1)
}

console.log(`Task 1 validation passed: ${prompts.length} model answers, all 160–190 words.`)
