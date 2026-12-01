/**
 * Free-trial limits (Dec 2026). A trial account (role "trial", made at /trial) gets a taste of
 * each paid skill, then is sent to the course:
 *
 * - Speaking: 1 graded report. Enforced on the server (the trial starts with 1 feedback credit).
 * - Writing: 1 Task 1 exercise + 1 Task 2 exercise (the first one they open of each).
 * - Reading: ตรวจตอนนี้ 3 times + 1 full report.
 *
 * Writing and Reading run in the browser, so their counts live here, per account, like the
 * per-skill locks in moduleAccess.ts. Reading reports are also counted from the synced attempt
 * history, so a second device does not reset that limit.
 */

// The Speaking Intensive course. Its web address still says "0-day-speaking-challenge" (renamed course);
// /courses/speaking-intensive-for-ielts is a 404.
export const TRIAL_SPEAKING_COURSE_URL = 'https://www.language-plan.com/courses/0-day-speaking-challenge-for-ielts'
export const TRIAL_COURSES_URL = 'https://www.language-plan.com/collections/ielts'

export const TRIAL_READING_CHECKS = 3
export const TRIAL_READING_REPORTS = 1

export type TrialWritingTask = 'task1' | 'task2'

export type TrialUsage = {
  readingChecks: number
  writing: Record<TrialWritingTask, string>
}

export type TrialUpsell = {
  skill: 'speaking' | 'writing' | 'reading'
  title: string
  message: string
  linkLabel: string
  linkUrl: string
}

const EMPTY_USAGE: TrialUsage = { readingChecks: 0, writing: { task1: '', task2: '' } }

const storageKey = (accountKey: string) => `ep-trial-usage:v1:${accountKey || 'anonymous'}`

export const loadTrialUsage = (accountKey: string): TrialUsage => {
  if (typeof window === 'undefined') return { ...EMPTY_USAGE, writing: { ...EMPTY_USAGE.writing } }
  try {
    const raw = JSON.parse(window.localStorage.getItem(storageKey(accountKey)) || 'null') as Partial<TrialUsage> | null
    return {
      readingChecks: Math.max(0, Math.floor(Number(raw?.readingChecks) || 0)),
      writing: {
        task1: String(raw?.writing?.task1 || ''),
        task2: String(raw?.writing?.task2 || '')
      }
    }
  } catch {
    return { ...EMPTY_USAGE, writing: { ...EMPTY_USAGE.writing } }
  }
}

export const saveTrialUsage = (accountKey: string, usage: TrialUsage) => {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(storageKey(accountKey), JSON.stringify(usage))
  } catch {
    // Storage full or blocked: the limit simply is not remembered on this device.
  }
}

export const trialReadingChecksLeft = (usage: TrialUsage) => Math.max(0, TRIAL_READING_CHECKS - usage.readingChecks)

/** Full Reading reports the trial already has (one per exam with a finished attempt). */
export const trialReadingReportsUsed = (history: Record<string, { attemptCount?: number } | undefined>) =>
  Object.values(history || {}).filter((item) => (item?.attemptCount ?? 1) > 0).length

/** The first exercise of each Writing task is theirs; any other one is locked. */
export const canOpenTrialWriting = (usage: TrialUsage, task: TrialWritingTask, exerciseId: string) =>
  !usage.writing[task] || usage.writing[task] === exerciseId

export const withTrialWriting = (usage: TrialUsage, task: TrialWritingTask, exerciseId: string): TrialUsage =>
  usage.writing[task] ? usage : { ...usage, writing: { ...usage.writing, [task]: exerciseId } }

export const TRIAL_UPSELL: Record<'speaking' | 'readingChecks' | 'readingReport' | 'writingTask1' | 'writingTask2', TrialUpsell> = {
  speaking: {
    skill: 'speaking',
    title: 'ใช้สิทธิ์ทดลอง Speaking ครบแล้ว',
    message:
      'บัญชีทดลองตรวจ Speaking ได้ 1 ครั้งครับ อยากฝึกต่อพร้อม report แบบนี้ทุกครั้ง สมัครคอร์ส Speaking ของ English Plan ได้เลย',
    linkLabel: 'สมัครคอร์ส Speaking',
    linkUrl: TRIAL_SPEAKING_COURSE_URL
  },
  readingChecks: {
    skill: 'reading',
    title: `ใช้ "ตรวจตอนนี้" ครบ ${TRIAL_READING_CHECKS} ครั้งแล้ว`,
    message:
      'บัญชีทดลองกดตรวจทีละข้อได้ 3 ครั้งครับ ทำข้อสอบต่อให้จบแล้วส่งเพื่อดู report ได้ หรือสมัครคอร์สเพื่อใช้ได้ไม่จำกัด',
    linkLabel: 'ดูคอร์ส IELTS ของ English Plan',
    linkUrl: TRIAL_COURSES_URL
  },
  readingReport: {
    skill: 'reading',
    title: 'ใช้สิทธิ์ทดลอง Reading ครบแล้ว',
    message:
      'บัญชีทดลองทำข้อสอบ Reading พร้อม report ได้ 1 ชุดครับ อยากฝึกครบทุกด่านพร้อมคำอธิบายจากพี่ดอย สมัครคอร์สได้เลย',
    linkLabel: 'ดูคอร์ส IELTS ของ English Plan',
    linkUrl: TRIAL_COURSES_URL
  },
  writingTask1: {
    skill: 'writing',
    title: 'บัญชีทดลองทำ Writing Task 1 ได้ 1 แบบฝึก',
    message: 'คุณใช้แบบฝึก Task 1 ของบัญชีทดลองไปแล้วครับ แบบฝึกที่ทำไปแล้วยังเปิดดูได้ อยากฝึกครบทุกแบบ สมัครคอร์สได้เลย',
    linkLabel: 'ดูคอร์ส IELTS ของ English Plan',
    linkUrl: TRIAL_COURSES_URL
  },
  writingTask2: {
    skill: 'writing',
    title: 'บัญชีทดลองทำ Writing Task 2 ได้ 1 แบบฝึก',
    message: 'คุณใช้แบบฝึก Task 2 ของบัญชีทดลองไปแล้วครับ แบบฝึกที่ทำไปแล้วยังเปิดดูได้ อยากฝึกครบทุกแบบ สมัครคอร์สได้เลย',
    linkLabel: 'ดูคอร์ส IELTS ของ English Plan',
    linkUrl: TRIAL_COURSES_URL
  }
}
