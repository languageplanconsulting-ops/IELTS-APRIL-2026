import assert from 'node:assert/strict'
import { hasModuleAccess } from '../src/moduleAccess'
import { getSpeakingCreditState } from '../src/speakingCredits'
import {
  TRIAL_READING_CHECKS,
  TRIAL_SPEAKING_COURSE_URL,
  canOpenTrialWriting,
  loadTrialUsage,
  trialReadingChecksLeft,
  trialReadingReportsUsed,
  withTrialWriting
} from '../src/trialLimits'

// Which skills a trial opens.
const trial = { role: 'trial', enabledModules: [] }
assert.ok(hasModuleAccess(trial, 'speaking'))
assert.ok(hasModuleAccess(trial, 'writing'), 'Trial can open Writing (1 Task 1 + 1 Task 2).')
assert.ok(hasModuleAccess(trial, 'reading'))
assert.ok(!hasModuleAccess(trial, 'listening'), 'Listening stays locked for the trial.')

// Speaking: 1 report, then the course link.
const fresh = getSpeakingCreditState({ role: 'trial', feedbackRemaining: 1, fullMockRemaining: 1, testMode: 'full' })
assert.equal(fresh?.kind, 'ok')
const used = getSpeakingCreditState({ role: 'trial', feedbackRemaining: 0, fullMockRemaining: 1, testMode: 'part2' })
assert.equal(used?.kind, 'out', 'After one report the trial cannot start another test.')
assert.equal(used?.upsellUrl, TRIAL_SPEAKING_COURSE_URL, 'It points to the Speaking course.')
assert.equal(getSpeakingCreditState({ role: 'student', feedbackRemaining: 0, fullMockRemaining: 0, testMode: 'part2' })?.upsellUrl, undefined)
assert.equal(getSpeakingCreditState({ role: 'admin', feedbackRemaining: 0, fullMockRemaining: 0, testMode: 'part2' }), null)

// Writing: the first exercise of each task is theirs.
let usage = loadTrialUsage('nobody') // no window in Node → empty usage
assert.ok(canOpenTrialWriting(usage, 'task1', 'timeline-online-learning'))
usage = withTrialWriting(usage, 'task1', 'timeline-online-learning')
assert.ok(canOpenTrialWriting(usage, 'task1', 'timeline-online-learning'), 'The one they used can be reopened.')
assert.ok(!canOpenTrialWriting(usage, 'task1', 'pie-energy'), 'A second Task 1 exercise is locked.')
assert.ok(canOpenTrialWriting(usage, 'task2', 't2-twe-1'), 'Task 2 has its own allowance.')
usage = withTrialWriting(usage, 'task2', 't2-twe-1')
assert.ok(!canOpenTrialWriting(usage, 'task2', 't2-twe-2'))
assert.equal(withTrialWriting(usage, 'task2', 't2-twe-9').writing.task2, 't2-twe-1', 'The first choice sticks.')

// Reading: 3 checks, 1 report.
assert.equal(trialReadingChecksLeft({ ...usage, readingChecks: 0 }), TRIAL_READING_CHECKS)
assert.equal(trialReadingChecksLeft({ ...usage, readingChecks: 5 }), 0)
assert.equal(trialReadingReportsUsed({}), 0)
assert.equal(trialReadingReportsUsed({ 'journey-normal-stage-1': { attemptCount: 1 } }), 1)

console.log('Trial limits validation passed.')
