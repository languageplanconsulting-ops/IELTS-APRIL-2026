/**
 * Pictures for Section 2 "Label the map / plan" questions, keyed by the builder test id
 * (`cam<book>-s2-t<test>`). Without one the student only saw "Map label A … H" and had
 * nothing to look at (support report, 28 Sep 2026: "there is no map which shown in question").
 * Same image host as the full-test map questions in listeningFullTestGeneratedSets.ts.
 */
export const LISTENING_MAP_IMAGE_BY_TEST: Record<string, string> = {
  'cam11-s2-t1': 'https://engnovate.com/wp-content/uploads/2023/07/cambridge-ielts-11-academic-listening-test-1-15-20.jpg',
  'cam11-s2-t2': 'https://engnovate.com/wp-content/uploads/2023/07/cambridge-ielts-11-academic-listening-test-2-17-20.jpg',
  'cam11-s2-t4': 'https://engnovate.com/wp-content/uploads/2023/07/cambridge-ielts-11-academic-listening-test-4-17-20.jpg',
  'cam12-s2-t4': 'https://engnovate.com/wp-content/uploads/2023/07/cambridge-ielts-12-academic-listening-test-4-15-20.jpg',
  'cam13-s2-t1': 'https://engnovate.com/wp-content/uploads/2023/07/cambridge-ielts-13-academic-listening-test-1-14-20.jpg',
  'cam14-s2-t2': 'https://engnovate.com/wp-content/uploads/2023/07/cambridge-ielts-14-academic-listening-test-2-16-20.jpg',
  'cam16-s2-t1': 'https://engnovate.com/wp-content/uploads/2023/07/cambridge-ielts-16-academic-listening-test-1-15-20.jpg',
  'cam18-s2-t2': 'https://engnovate.com/wp-content/uploads/2023/08/cambridge-ielts-18-academic-listening-test-2-15-20.jpg'
}

/** "Label the map." / "Label the plan." — not "Label the map / notes." (that one has worded options). */
export const isMapLabelQuestion = (questionText: string) =>
  /^\s*label the (map|plan|diagram)\s*\.?\s*$/im.test(String(questionText || '').split('\n')[0] || '')

export const getListeningMapImageUrl = (taskId: string, questionText: string): string | undefined => {
  if (!isMapLabelQuestion(questionText)) return undefined
  const key = String(taskId || '')
    .toLowerCase()
    .match(/^(cam\d+-s\d-t\d)-q\d+$/)?.[1]
  return key ? LISTENING_MAP_IMAGE_BY_TEST[key] : undefined
}
