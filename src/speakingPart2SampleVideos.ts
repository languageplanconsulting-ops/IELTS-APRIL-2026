export type SpeakingPart2SampleVideo = {
  id: string
  shortLabel: string
  topicLabel: string
  driveFileId?: string
  videoUrl?: string
  sourceLabel?: string
  uploadedAt?: string
  trimStartSeconds?: number
  trimEndSeconds?: number
  transcript?: string
  subtitles?: SpeakingPart2SampleSubtitleCue[]
  subtitleStyle?: SpeakingPart2SampleSubtitleStyle
  videoFlipHorizontal?: boolean
  topicIds: string[]
  matchPatterns: RegExp[]
}

export type SpeakingPart2SampleSubtitleCue = {
  id: string
  startSeconds: number
  endSeconds: number
  text: string
  notes?: SpeakingPart2SampleSubtitleNote[]
}

export type SpeakingPart2SampleSubtitleNote = {
  id: string
  phrase: string
  detail?: string
  kind?: 'vocabulary' | 'grammar'
  partOfSpeech?: string
  thaiMeaning?: string
  grammarRule?: string
  exampleSentence?: string
}

export type SpeakingPart2SampleSubtitleStyle = {
  fontFamily?: string
  textColor?: string
  backgroundColor?: string
  fontSize?: number
  boxWidthPercent?: number
  verticalPositionPercent?: number
  horizontalPositionPercent?: number
  textAlign?: 'left' | 'center' | 'right'
  videoFlipHorizontal?: boolean
}

export const SPEAKING_PART2_SAMPLE_VIDEOS: SpeakingPart2SampleVideo[] = [
  {
    id: 'building',
    shortLabel: 'Building',
    topicLabel: 'Describe a building that you particularly like',
    driveFileId: '1BpAe7PqfE3ZiyvCtFh2vOYs5izQhy9X4',
    topicIds: ['building-like'],
    matchPatterns: [/\bbuilding\b/i, /\barchitecture\b/i]
  },
  {
    id: 'old-person',
    shortLabel: 'Old person',
    topicLabel: 'Describe an old person that you know',
    driveFileId: '1fhhUfVsTWGSvHFethJ9O8ALnr7ETUsuR',
    topicIds: ['person-old'],
    matchPatterns: [/\bold person\b/i, /\belderly\b/i, /\bolder person\b/i]
  },
  {
    id: 'workplace',
    shortLabel: 'Visit workplace',
    topicLabel: 'Describe a time when you visited someone at their workplace',
    driveFileId: '1trPqLOe58PUm6WLQkqBRhb06CftQ0tc3',
    topicIds: ['cam12-t1-p2'],
    matchPatterns: [/\bworkplace\b/i, /visited.*workplace/i, /visit.*workplace/i]
  },
  // Dec 2026 batch (Drive folder "IELTS SPEAKING SAMPLE" › "Part 2 - Cue cards").
  {
    id: 'meal-ate-out',
    shortLabel: 'Meal out',
    topicLabel: 'Describe a meal that you ate out',
    driveFileId: '1ubwKA-gG8fotWhjbdElmWSdNbEzznsxR',
    topicIds: ['food-ate-out'],
    matchPatterns: [/\bmeal (?:that )?you ate out\b/i]
  },
  {
    id: 'sporting-event',
    shortLabel: 'Sporting event',
    topicLabel: 'Describe a sporting event you attended',
    driveFileId: '1qKChkYo1tmhIDU2UpKZt5AOJ0m74fe97',
    topicIds: ['sport-event'],
    matchPatterns: [/\bsporting event (?:that )?you (?:have )?attended\b/i]
  },
  {
    id: 'sport-to-try',
    shortLabel: 'Sport to try',
    topicLabel: 'Describe a sport that you would like to try',
    driveFileId: '1eMjOw7Qk3X6S1qmPLjO9lHnZEz3JfaHU',
    topicIds: ['sport-try'],
    matchPatterns: [/\bsport (?:that )?you would like to try\b/i]
  },
  {
    id: 'comedian',
    shortLabel: 'Comedian',
    topicLabel: 'Describe a comedian that you think is very funny',
    driveFileId: '1yweXSRRFY85zNjF6w6K5vPWgKGXtQYxJ',
    topicIds: ['ent-comedian'],
    matchPatterns: [/\bcomedian\b/i]
  },
  {
    id: 'lake-river-sea',
    shortLabel: 'Lake, river or sea',
    topicLabel: 'Describe a lake, a river or a sea you have visited',
    driveFileId: '1R7FFTiT1tmPCnfi8rHYEe3mnMPRl7dzI',
    topicIds: ['travel-water'],
    matchPatterns: [/\ba lake, a river or a sea\b/i]
  },
  {
    id: 'favourite-part-of-day',
    shortLabel: 'Favourite time of day',
    topicLabel: 'Describe your favourite part of the day',
    driveFileId: '1pVd_GFJ6t4naVdqrg-_H_N-jAkyNowXd',
    topicIds: ['routine-day'],
    matchPatterns: [/\bfavou?rite part of the day\b/i]
  },
  // Dec 2026 set 2 (Drive "Part 2 - Cue cards", "Set 2 - Cue card 1–7").
  {
    id: 'advertisement',
    shortLabel: 'Advertisement',
    topicLabel: 'Describe an advertisement you remember well',
    driveFileId: '1DjNM-eTeboEUYZStwHAOjjwfZ9BiX8Ji',
    topicIds: ['media-advert-remember'],
    matchPatterns: [/\badvertisement (?:that )?you remember\b/i]
  },
  {
    id: 'help-environment',
    shortLabel: 'Helping the environment',
    topicLabel: 'Describe something you did to help the environment',
    driveFileId: '1GIiFZQDdTXIoYf-jKxVihT1AOMfxtc3A',
    topicIds: ['env-helped'],
    matchPatterns: [/\bsomething (?:that )?you did to help the environment\b/i]
  },
  {
    id: 'long-time-friend',
    shortLabel: 'Old friend',
    topicLabel: 'Describe a friend you have known for a long time',
    driveFileId: '1nsx6XPOSCYsq7Aw7WyC5Kdec1nzPwmwS',
    topicIds: ['person-friend-long'],
    matchPatterns: [/\bfriend (?:that |who )?you have known for a long time\b/i]
  },
  {
    id: 'city-to-live-in',
    shortLabel: 'City to live in',
    topicLabel: 'Describe a city you would like to live in',
    driveFileId: '1is3nOY1_LA16e0S_ecdQhoq-w0PJIUhn',
    topicIds: ['place-city-live'],
    matchPatterns: [/\bcity (?:that )?you would like to live in\b/i]
  },
  {
    id: 'helpful-teacher',
    shortLabel: 'Teacher',
    topicLabel: 'Describe a teacher who helped you a lot',
    driveFileId: '175W62c8LwYMU5EM4mB-O_dSCf1x_bkbW',
    topicIds: ['person-teacher-helped'],
    matchPatterns: [/\bteacher (?:who|that) helped you\b/i]
  },
  {
    id: 'older-person-admire',
    shortLabel: 'Older person',
    topicLabel: 'Describe an older person you admire',
    driveFileId: '1o_vr2RVqMr-CwqUfmyOlAHdG7vPmUgwk',
    topicIds: ['person-older-admire'],
    matchPatterns: [/\bolder person (?:that |who )?you admire\b/i]
  },
  {
    id: 'healthy-habit',
    shortLabel: 'Healthy habit',
    topicLabel: 'Describe a healthy habit you have',
    driveFileId: '1pgPNwvYH9JUUxa7xgq0hOJzGO250LFl7',
    topicIds: ['health-habit'],
    matchPatterns: [/\bhealthy habit (?:that )?you have\b/i]
  }
]

export type SpeakingPart2TopicRef = {
  id: string
  title?: string
  prompt?: string
}

// autoplay=1: the clip starts on the student's click on our cover, so Drive's own poster
// (often the previous question) is never shown.
export const getSpeakingPart2SampleEmbedUrl = (fileId: string) =>
  `https://drive.google.com/file/d/${fileId}/preview?autoplay=1`

export const getSpeakingPart2SampleThumbUrl = (fileId: string) =>
  `https://drive.google.com/thumbnail?id=${fileId}&sz=w960`

export const createUploadedSpeakingPart2SampleVideo = ({
  topicId,
  topicTitle,
  videoUrl,
  uploadedAt,
  trimStartSeconds,
  trimEndSeconds,
  transcript,
  subtitles,
  subtitleStyle,
  videoFlipHorizontal
}: {
  topicId: string
  topicTitle: string
  videoUrl: string
  uploadedAt?: string
  trimStartSeconds?: number
  trimEndSeconds?: number
  transcript?: string
  subtitles?: SpeakingPart2SampleSubtitleCue[]
  subtitleStyle?: SpeakingPart2SampleSubtitleStyle
  videoFlipHorizontal?: boolean
}): SpeakingPart2SampleVideo => ({
  id: `uploaded-${topicId}`,
  shortLabel: 'Admin sample',
  topicLabel: topicTitle,
  videoUrl,
  sourceLabel: 'Uploaded admin sample',
  uploadedAt,
  trimStartSeconds,
  trimEndSeconds,
  transcript,
  subtitles,
  subtitleStyle,
  videoFlipHorizontal: Boolean(videoFlipHorizontal || subtitleStyle?.videoFlipHorizontal),
  topicIds: [topicId],
  matchPatterns: []
})

export const resolveSpeakingPart2SampleVideo = (topic: SpeakingPart2TopicRef): SpeakingPart2SampleVideo | null => {
  const haystack = `${topic.id} ${topic.title || ''} ${topic.prompt || ''}`.trim()
  const byId = SPEAKING_PART2_SAMPLE_VIDEOS.find((sample) => sample.topicIds.includes(topic.id))
  if (byId) return byId
  return (
    SPEAKING_PART2_SAMPLE_VIDEOS.find((sample) => sample.matchPatterns.some((pattern) => pattern.test(haystack))) ||
    null
  )
}

export const topicHasSpeakingPart2Sample = (topic: SpeakingPart2TopicRef) =>
  Boolean(resolveSpeakingPart2SampleVideo(topic))
