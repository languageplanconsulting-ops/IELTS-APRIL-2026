// Every Section 2 "Label the map / plan" question must show its picture, in both the
// Section 2 exam and the foundation drill built from it. Before 1 Dec 2026 eight sets
// showed only "Map label A … H" with no map (support report, 28 Sep 2026).
import assert from 'node:assert/strict'
import { CAMBRIDGE_10_SECTION_2_EXAM_SET } from '../src/listeningBuilderCambridge10Section2'
import { CAMBRIDGE_11_SECTION_2_EXAM_SET } from '../src/listeningBuilderCambridge11Section2'
import { CAMBRIDGE_12_SECTION_2_EXAM_SET } from '../src/listeningBuilderCambridge12Section2'
import { CAMBRIDGE_13_SECTION_2_EXAM_SET } from '../src/listeningBuilderCambridge13Section2'
import { CAMBRIDGE_14_SECTION_2_EXAM_SET } from '../src/listeningBuilderCambridge14Section2'
import { CAMBRIDGE_16_SECTION_2_EXAM_SET } from '../src/listeningBuilderCambridge16Section2'
import { CAMBRIDGE_17_SECTION_2_EXAM_SET } from '../src/listeningBuilderCambridge17Section2'
import { CAMBRIDGE_18_SECTION_2_EXAM_SET } from '../src/listeningBuilderCambridge18Section2'
import { builderExamSetToFoundationSets } from '../src/listeningFoundationFromBuilder'
import { isMapLabelQuestion, LISTENING_MAP_IMAGE_BY_TEST } from '../src/listeningMapImages'
import {
  buildListeningSectionExamGroups,
  builderTaskToExamQuestion,
  foundationSetToExamConfig,
  type ListeningSectionExamGroup
} from '../src/listeningSectionExamModel'

const sets = [
  CAMBRIDGE_10_SECTION_2_EXAM_SET,
  CAMBRIDGE_11_SECTION_2_EXAM_SET,
  CAMBRIDGE_12_SECTION_2_EXAM_SET,
  CAMBRIDGE_13_SECTION_2_EXAM_SET,
  CAMBRIDGE_14_SECTION_2_EXAM_SET,
  CAMBRIDGE_16_SECTION_2_EXAM_SET,
  CAMBRIDGE_17_SECTION_2_EXAM_SET,
  CAMBRIDGE_18_SECTION_2_EXAM_SET
]

const mapQuestionNumbers = (groups: ListeningSectionExamGroup[]) =>
  groups.flatMap((group) =>
    group.kind === 'matching-block' && group.imageUrl ? group.questions.map((question) => question.number) : []
  )

let mapQuestions = 0
const usedKeys = new Set<string>()
for (const examSet of sets) {
  const foundationById = new Map(builderExamSetToFoundationSets(examSet, 'essential').map((set) => [set.id, set]))
  for (const test of examSet.tests) {
    const expected = test.tasks.filter((task) => isMapLabelQuestion(task.questionText)).map((task) => task.questionNumber)
    if (!expected.length) continue
    mapQuestions += expected.length
    usedKeys.add(String(test.tasks[0].id).replace(/-q\d+$/, ''))

    const examGroups = buildListeningSectionExamGroups(
      test.tasks.map((task) => builderTaskToExamQuestion(task, test.tasks, test.id))
    )
    assert.deepEqual(mapQuestionNumbers(examGroups), expected, `${test.id}: exam map questions without a picture`)

    const foundation = foundationById.get(`foundation-${examSet.id}-test${test.testNumber}`)
    assert.ok(foundation, `${test.id}: foundation set not found`)
    assert.deepEqual(
      mapQuestionNumbers(foundationSetToExamConfig(foundation).groups),
      expected,
      `${test.id}: foundation map questions without a picture`
    )
  }
}

for (const key of Object.keys(LISTENING_MAP_IMAGE_BY_TEST)) {
  assert.ok(usedKeys.has(key), `${key}: picture listed but no map question uses it`)
}

console.log(`Listening map pictures OK: ${mapQuestions} map questions in ${usedKeys.size} tests all show their map.`)
