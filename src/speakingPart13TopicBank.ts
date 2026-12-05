import type { CambridgeSpeakingTopic } from './speakingCambridge1213Data'
import {
  SPEAKING_CURATED_FULL_EXAM_TOPICS,
  SPEAKING_CURATED_PART1_TOPICS,
  SPEAKING_CURATED_PART3_TOPICS
} from './speakingCambridge1213Data'
import { LEGACY_FULL_EXAM_TOPICS } from './speakingLegacyFullExamTopics'
import { LEGACY_PART1_TOPICS, LEGACY_PART3_TOPICS } from './speakingLegacyPart13Topics'
import { SPEAKING_PART3_SAMPLE_TOPICS } from './speakingPart3SampleVideos'
import { SPEAKING_DRIVE_PART1_TOPICS, SPEAKING_DRIVE_PART3_TOPICS } from './speakingDriveQuestionSamples'

export type SpeakingTopicRecord = CambridgeSpeakingTopic

export { SPEAKING_CURATED_PART1_TOPICS, SPEAKING_CURATED_PART3_TOPICS, SPEAKING_CURATED_FULL_EXAM_TOPICS }

export const mergeSpeakingTopicsWithRecordedSamples = (
  curated: SpeakingTopicRecord[],
  legacy: SpeakingTopicRecord[],
  hasSample: (topic: SpeakingTopicRecord) => boolean
): SpeakingTopicRecord[] => {
  const curatedIds = new Set(curated.map((topic) => topic.id))
  const extras = legacy.filter((topic) => !curatedIds.has(topic.id) && hasSample(topic))
  return [...curated, ...extras]
}

export const buildSpeakingPart1TopicBank = (hasSample: (topic: SpeakingTopicRecord) => boolean) => {
  // New topics that came with P'Doy's Drive videos always have a sample, so they go in first.
  const withSamples = mergeSpeakingTopicsWithRecordedSamples(SPEAKING_CURATED_PART1_TOPICS, LEGACY_PART1_TOPICS, hasSample)
  const existing = new Set(withSamples.map((topic) => topic.id))
  return [...SPEAKING_DRIVE_PART1_TOPICS.filter((topic) => !existing.has(topic.id)), ...withSamples]
}

export const buildSpeakingPart3TopicBank = (hasSample: (topic: SpeakingTopicRecord) => boolean) => {
  // Topics with Drive-hosted P'Doy videos (the "Band 7.5 - 8.0 example" reels and the
  // one-video-per-question sets) always have a sample, so they go in unconditionally
  // rather than through the hasSample filter, and come first.
  const withSamples = mergeSpeakingTopicsWithRecordedSamples(
    SPEAKING_CURATED_PART3_TOPICS,
    LEGACY_PART3_TOPICS,
    hasSample
  )
  const existing = new Set(withSamples.map((topic) => topic.id))
  const driveTopics = [...SPEAKING_DRIVE_PART3_TOPICS, ...SPEAKING_PART3_SAMPLE_TOPICS].filter(
    (topic) => !existing.has(topic.id)
  )
  return [...driveTopics, ...withSamples]
}

export const buildSpeakingFullExamTopicBank = (hasSample: (topic: SpeakingTopicRecord) => boolean) =>
  mergeSpeakingTopicsWithRecordedSamples(SPEAKING_CURATED_FULL_EXAM_TOPICS, LEGACY_FULL_EXAM_TOPICS, hasSample)
