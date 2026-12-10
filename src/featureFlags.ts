// Who can see features that are still being tested.
//
// The owner wants to try new Speaking features on the live site as admin first, and switch
// them on for students only once they are approved, so students never see a feature that
// changes back and forth. To release a feature: change its audience to 'everyone' and deploy.
//
//   'off'      nobody sees it
//   'admin'    admin accounts only (testing on the live site)
//   'everyone' all students

export type FeatureAudience = 'off' | 'admin' | 'everyone'

export type FeatureName = 'speakingCoachedRetry' | 'speakingJourneyV2' | 'speakingMistakeRules' | 'studyHome' | 'brandLook'

export const FEATURE_AUDIENCE: Record<FeatureName, FeatureAudience> = {
  /** ซ้อมแก้: coached second try after a Speaking report (Dec 2026). */
  speakingCoachedRetry: 'admin',
  /** The new Speaking journey: วันนี้ → ดูพี่ดอย → พูด → แก้ → รายงาน, plain look (Dec 2026). */
  speakingJourneyV2: 'admin',
  /** One yellow rule line on each mistake + red "ผิดซ้ำ" warning + rules on the before-test card.
   *  Released to students 5 Dec 2026 (owner approved). */
  speakingMistakeRules: 'everyone',
  /** Logged-in home "วันนี้อยากฝึกอะไรครับ?": ทำต่อจากครั้งที่แล้ว + one drop-down card per skill,
   *  locks for skills outside the student's course. Released 8 Dec 2026 (owner asked to deploy).
   *  Set to 'off' to bring back the old 7-button home. */
  studyHome: 'everyone',
  /** Brand look: Visit Japan Web–style redesign in English Plan colours on Home, Speaking and
   *  Writing (Dec 2026). Admins can flip back to the old look with the switch in the top bar. */
  brandLook: 'admin'
}

export const canUseFeature = (feature: FeatureName, role: string | null | undefined) => {
  const audience: FeatureAudience = FEATURE_AUDIENCE[feature]
  if (audience === 'everyone') return true
  if (audience === 'admin') return role === 'admin'
  return false
}

/** True while only admins can see it: show a small "ทดสอบ" tag so nobody mistakes it for live. */
export const isAdminPreviewFeature = (feature: FeatureName) => FEATURE_AUDIENCE[feature] === 'admin'
