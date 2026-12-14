import type { WritingTask2Prompt, WritingTask2TypeId } from './writingTask2Data'
import { TASK2_TYPE_GUIDES, TASK2_TYPE_ORDER, task2PatternPlan, task2WrongPickTh } from './writingTask2Coach'
import { WRITING_LESSON } from './writingCourseSources'
import { WritingPatternPicker } from './WritingPatternPicker'

/** Task 2: read the question → pick its type → this question's plan + the type's lesson → write. */
export function Task2PatternPicker({
  prompt,
  alreadyPicked,
  onStart
}: {
  prompt: WritingTask2Prompt
  alreadyPicked?: boolean
  onStart: () => void
}) {
  return (
    <WritingPatternPicker
      choices={TASK2_TYPE_ORDER.map((id) => TASK2_TYPE_GUIDES[id])}
      correctId={prompt.typeId}
      wrongPickTh={(picked) => task2WrongPickTh(picked as WritingTask2TypeId, prompt)}
      question={{
        titleTh: 'โจทย์ข้อนี้เป็นแบบไหน?',
        hintTh: 'ดูที่ประโยคสุดท้ายของโจทย์ด้านบน แล้วเลือกแพทเทิร์นที่จะใช้เขียน'
      }}
      planRows={task2PatternPlan(prompt)}
      lessonKeys={[TASK2_TYPE_GUIDES[prompt.typeId].lessonKey, WRITING_LESSON.task2Basics]}
      alreadyPicked={alreadyPicked}
      onStart={onStart}
    />
  )
}
