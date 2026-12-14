import { writingLessonUrl, writingSourceLine } from './writingCourseSources'

/** "📺 เรียนในบท … · วิดีโอ …" as one tap to the Thinkific lesson (video + sheet download). */
export function WritingCourseSourceLink({ lessonKey, className = 'wgbCoachSource' }: { lessonKey: string | null | undefined; className?: string }) {
  const text = writingSourceLine(lessonKey)
  if (!text) return null
  const url = writingLessonUrl(lessonKey)
  if (!url) return <p className={className}>{text}</p>
  return (
    <a
      className={`${className} is-link`}
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onMouseDown={(event) => event.preventDefault()}
    >
      {text} <span className="wgbCoachSourceGo">เปิดบทเรียน ↗</span>
    </a>
  )
}
