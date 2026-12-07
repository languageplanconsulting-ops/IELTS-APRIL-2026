import { useEffect, useRef } from 'react'
import type { WritingDrillSnapshot } from './studyProgress'

/**
 * Report a Writing drill's progress (step, filled words, finished steps) to the owner,
 * at most every half second and once more when the drill closes, so Home can offer
 * "ทำต่อ" and the drill can reopen where the learner stopped.
 * A drill opened with nothing saved reports once straight away ("started").
 */
export function useWritingDrillProgress(
  snapshot: WritingDrillSnapshot,
  hadSavedProgress: boolean,
  onProgress?: (snapshot: WritingDrillSnapshot) => void
) {
  const key = JSON.stringify(snapshot)
  const sentRef = useRef(hadSavedProgress ? key : '')
  const pendingRef = useRef<WritingDrillSnapshot | null>(null)
  const callbackRef = useRef(onProgress)

  useEffect(() => {
    callbackRef.current = onProgress
  }, [onProgress])

  const listening = Boolean(onProgress)
  useEffect(() => {
    // Nothing is sent (or marked sent) until someone listens, so a drill that only
    // starts reporting later (General Task 1 after the register question) still reports.
    if (!listening || key === sentRef.current) return
    pendingRef.current = JSON.parse(key) as WritingDrillSnapshot
    const timer = window.setTimeout(() => {
      if (!pendingRef.current) return
      sentRef.current = key
      callbackRef.current?.(pendingRef.current)
      pendingRef.current = null
    }, 500)
    return () => window.clearTimeout(timer)
  }, [key, listening])

  useEffect(
    () => () => {
      if (pendingRef.current) callbackRef.current?.(pendingRef.current)
      pendingRef.current = null
    },
    []
  )
}

/** Restore helpers: drop saved step ids that no longer exist in the exercise. */
export const restoredStepIndex = (saved: WritingDrillSnapshot | null | undefined, totalSteps: number) =>
  saved ? Math.max(0, Math.min(totalSteps - 1, saved.stepIndex)) : 0

export const restoredChecked = (saved: WritingDrillSnapshot | null | undefined, validIds: string[]) =>
  new Set((saved?.checked || []).filter((id) => validIds.includes(id)))
