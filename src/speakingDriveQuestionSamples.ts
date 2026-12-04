import type { CambridgeSpeakingTopic } from './speakingCambridge1213Data'
import type { SpeakingPart2SampleVideo } from './speakingPart2SampleVideos'

/**
 * P'Doy's one-video-per-question model answers for Part 1 and Part 3, hosted on
 * Google Drive (folder "IELTS SPEAKING SAMPLE", Dec 2026 batch). The index docs in
 * that folder list every video with its question.
 *
 * - Part 1 topics are the Cambridge ones already in the bank (cam13-t2-p1 …).
 * - Part 3 topics are new: they go into the Part 3 bank from here.
 *
 * Uploaded admin samples still win; these are the fallback for each question.
 * A video is also found by its question text, so the same question inside a
 * Full Mock Test (cam13-t2-full …) shows the same answer.
 */
export type SpeakingDriveQuestionSample = {
  question: string
  driveFileId: string
}

export type SpeakingDriveQuestionTopic = {
  part: 'part1' | 'part3'
  topicId: string
  title: string
  questions: SpeakingDriveQuestionSample[]
}

export const SPEAKING_DRIVE_QUESTION_TOPICS: SpeakingDriveQuestionTopic[] = [
  // ── Part 1 (questions copied from the app's Cambridge data, same order) ──
  {
    part: 'part1',
    topicId: 'cam13-t2-p1',
    title: 'Age',
    questions: [
      { question: 'Are you happy to be the age you are now?', driveFileId: '1uZ34L5_3X9iNMFeC9mHEQMORSFOkW4IX' },
      { question: 'When you were a child, did you think a lot about your future?', driveFileId: '1HHY64swBS0UzzG-IFccZtPYL1WY5gMvq' },
      { question: 'Do you think you have changed as you have got older?', driveFileId: '1xJMQ7sFd7tGBVGhAGq36TUeHNlob-T7M' },
      { question: 'What will be different about your life in the future?', driveFileId: '1b6Fo_mggOoAx-UYeUcYm3y9TNWh5QPqd' }
    ]
  },
  {
    part: 'part1',
    topicId: 'cam13-t4-p1',
    title: 'Animals',
    questions: [
      { question: 'Are there many animals or birds where you live?', driveFileId: '1-kB5df3e3cqSmEo1g77E5mfS8lsLyqdU' },
      { question: 'How often do you watch programmes or read articles about wild animals?', driveFileId: '1n3Pc3Q0UaW3juHC8HTmfopNvbh9ZzgQY' },
      { question: 'Have you ever been to a zoo or a wildlife park?', driveFileId: '1PrTB8Ls2jEHOM-fsQVhA9bi1dEOd-xnF' },
      { question: 'Would you like to have a job working with animals?', driveFileId: '1moILYDqfB3gLxNoJomlSMhPTutNNCxo-' }
    ]
  },
  {
    part: 'part1',
    topicId: 'cam14-t2-p1',
    title: 'Music',
    questions: [
      { question: "What's your favourite kind of music?", driveFileId: '1YrJUGFs2Eo7DM7dhM6eL8A9YcYLG6Wfp' },
      { question: 'Do you like to listen to live music?', driveFileId: '1P8-7OD4qyv10e_1m1NCM-__UUMp6c_r-' },
      { question: 'Has the music that you listen to changed since you were young?', driveFileId: '10eGMiNPv_DPajDyEBWiTmNatuvDzPqQn' },
      { question: 'Do you think music and musicians influence young people today?', driveFileId: '1iD6sLuVlTi29_co65iCYP2AVWL5csmdM' }
    ]
  },
  {
    part: 'part1',
    topicId: 'cam14-t4-p1',
    title: 'Weather',
    questions: [
      { question: "What's the weather like where you live?", driveFileId: '1iA0GiZas--G1Efy3Y4-Q4X1GSfsbHTTJ' },
      { question: 'Do you prefer hot or cold weather?', driveFileId: '1JkakyGYZo1SP5cTS7U1OwiybJSl3CM6q' },
      { question: 'Do you like the weather in your hometown?', driveFileId: '1ZBHgXNmO2uRPFUhcVWLEGzykyOkT3IS8' },
      { question: 'Are there any weather changes in recent years in your hometown?', driveFileId: '1wJBWdgQmOYl8rrF3Yw-y74dBAlQreqzR' }
    ]
  },
  {
    part: 'part1',
    topicId: 'cam15-t1-p1',
    title: 'Work',
    questions: [
      { question: 'What work do you do?', driveFileId: '1wFHu_X3rIeOfAHQnVYFcIVFiQ2i6h6qF' },
      { question: 'Why did you choose to do that type of work (or that job)?', driveFileId: '19ZOLOtssD_lZ6mBDPDBcfSanO1H9tAue' },
      { question: 'Do you like your job?', driveFileId: '1VnHUbmJA2HL8tKe94SdWU3b4NJIPEGoL' },
      { question: 'Do you miss being a student?', driveFileId: '17pMf_E_aOZCBQrmJvokc4Mj9Gj-yLcON' },
      { question: 'What was your dream job when you were a child?', driveFileId: '12cQ3HaEl45WLSVvGah_B04YqOdLEZMpl' }
    ]
  },

  // ── Part 3 (new topics; questions as P'Doy recorded them) ──
  {
    part: 'part3',
    topicId: 'p3-pdoy-humour',
    title: 'Humour & comedy',
    questions: [
      { question: 'Why do people enjoy watching comedy?', driveFileId: '1pM7RcrbYPHuq9gfA6700kMHfo3ITHX4B' },
      { question: 'What kinds of things make people in your country laugh?', driveFileId: '1ycRxWXTSISu2HcvfqAAsIbFz4BPRxx--' },
      { question: 'Is a sense of humour important at work?', driveFileId: '1gO2XfIREhiRpNL__CD7wt_AbPmg2dsFY' },
      { question: 'Is it harder to make people laugh than to make them cry?', driveFileId: '1DObflkDwG2U_iTV5bzckOzT3Adk8EP25' },
      { question: 'Why do some jokes not work well in other cultures?', driveFileId: '1IgBaR1Fu3BwAX4l9a0tB09EmBo7YknLQ' },
      { question: 'Do children and adults find the same things funny?', driveFileId: '1dD9jgtCBZPM0Asd8iH5Qrnipar6Yf5hK' }
    ]
  },
  {
    part: 'part3',
    topicId: 'p3-pdoy-water',
    title: 'Rivers, lakes & the sea',
    questions: [
      { question: 'Why do many people like to live near water?', driveFileId: '1T9zfY58Hf0US-T1-0S4RPSnSYR2wD5XE' },
      { question: 'What are the advantages and disadvantages of living near the sea?', driveFileId: '1rFkEtmCmwqVlMKf8-_R0Kc2g_bjZTAA4' },
      { question: 'How has pollution affected rivers and seas in your country?', driveFileId: '11Q3RePicBupsvJclkS1KrKKUqw86ZZ9s' },
      { question: 'Who should be responsible for keeping rivers and beaches clean?', driveFileId: '1Rf6i2xVZBAMA-J1GseKibuPY8eCl7j4x' },
      { question: 'Does tourism do more good or harm to coastal areas?', driveFileId: '1HR43KKYAU8_tNDIuDgprOB5N8JNf21-Y' },
      { question: 'Should all children learn to swim at school?', driveFileId: '19VuViIJMB3jHVl0lsJA9_CHBVq10_8RH' }
    ]
  },
  {
    part: 'part3',
    topicId: 'p3-pdoy-events',
    title: 'Public events & competition',
    questions: [
      { question: 'Why do people enjoy watching events live instead of at home?', driveFileId: '1bJNDfWK9PFqikB51c49UZzK7OCPScn-N' },
      { question: 'What are the benefits for a country of hosting a big international event?', driveFileId: '1_JeDWvaNsJnMOE-pV6kpSm2_NNZQOTqs' },
      { question: 'Are there any disadvantages for a city that hosts a major event?', driveFileId: '1jnUD2VO1XKBr_E8eogPjpFyP0cqrVM6g' },
      { question: 'Is competition good for children?', driveFileId: '1nFEb-ExRQJQMEuiwKSiZvCaJY4QoJtR8' },
      { question: 'Why are famous athletes paid so much? Is it fair?', driveFileId: '1X-SAJMF5vO-uNPQ6HpRgURFQX4Ja57Js' },
      { question: 'How has technology changed the way people watch sports?', driveFileId: '1BkOr1_F_7DKlTXGE1tlX9Nlxh8enyftR' }
    ]
  },
  {
    part: 'part3',
    topicId: 'p3-pdoy-advertising',
    title: 'Advertising',
    questions: [
      { question: 'Why are there so many advertisements nowadays?', driveFileId: '19IWuVLlhPls_bnzb9G8RbTCgweyRN72K' },
      { question: 'How has advertising changed in the last 10 to 20 years?', driveFileId: '1KA7VNd6QUHCwabUaLaiUFArQzt0W7TTg' },
      { question: 'Does advertising really influence what people buy?', driveFileId: '15tuRr-iHW_ru0M1XHLdxHNz-OXGtFAMD' },
      { question: 'Should advertising aimed at children be controlled?', driveFileId: '1XsX0268i-x0kdZ6JyGwkpcCW77Mp07cP' },
      { question: 'Do you trust influencers who promote products online?', driveFileId: '1-PIP-yC5xIIP5Ahaczn6iJXmueu_ojkk' },
      { question: 'What makes an advertisement memorable?', driveFileId: '1gC3oSiITomBLSuv6ivma1k5F8WGGHqU_' }
    ]
  },
  {
    part: 'part3',
    topicId: 'p3-pdoy-environment',
    title: 'The environment',
    questions: [
      { question: 'What are the biggest environmental problems in your country?', driveFileId: '11xxYisazLuZqZzA4Rjoq2rcEBcFwmJ7s' },
      { question: 'Who should do more to protect the environment: governments or individuals?', driveFileId: '18XDgjnYHyro5l6nNgWBH3NW0TCuEirq-' },
      { question: "Why don't more people recycle?", driveFileId: '1E8r0fp24hqU-ruPwG6rdL8L5TbtfjtNy' },
      { question: 'Do young people care more about the environment than older people?', driveFileId: '1TEGuF8vV7puhqEF42dm65ES9s5CRPaO2' },
      { question: 'How can cities get people to use less plastic?', driveFileId: '1V-CSLFhBRdX5BW5t2JCWfnuUt1CgWrrf' },
      { question: 'Will people have to change their lifestyles a lot because of climate change?', driveFileId: '1olEAmOnpNBvmxK7OnpnAOqlFENUpofOH' }
    ]
  }
]

/** The new Part 3 topics, for the Part 3 bank. */
export const SPEAKING_DRIVE_PART3_TOPICS: CambridgeSpeakingTopic[] = SPEAKING_DRIVE_QUESTION_TOPICS.filter(
  (topic) => topic.part === 'part3' && topic.questions.length > 0
).map((topic) => ({
  id: topic.topicId,
  category: `Part 3 - ${topic.title}`,
  title: topic.title,
  prompt: topic.questions[0].question,
  cues: topic.questions.slice(1).map((item) => item.question)
}))

/** Same question even if quotes, case, spacing or "Part 1 -" prefixes differ. */
export const normalizeSpeakingDriveQuestion = (value: string) =>
  String(value || '')
    .replace(/^(?:Part\s*[13]\s*-\s*|Follow-up\s*-\s*)/i, '')
    .replace(/[‘’]/g, "'")
    .replace(/favorite/gi, 'favourite')
    .replace(/programs\b/gi, 'programmes')
    .toLowerCase()
    .replace(/[^a-z0-9']+/g, ' ')
    .trim()

type FoundSample = { topic: SpeakingDriveQuestionTopic; index: number; item: SpeakingDriveQuestionSample }

const byTopicId = new Map(SPEAKING_DRIVE_QUESTION_TOPICS.map((topic) => [`${topic.part}:${topic.topicId}`, topic]))

const byQuestion = new Map<string, FoundSample>()
for (const topic of SPEAKING_DRIVE_QUESTION_TOPICS) {
  topic.questions.forEach((item, index) => {
    const key = `${topic.part}:${normalizeSpeakingDriveQuestion(item.question)}`
    if (!byQuestion.has(key)) byQuestion.set(key, { topic, index, item })
  })
}

const findSample = (
  part: 'part1' | 'part3',
  topicId: string | null | undefined,
  questionIndex: number,
  question: string
): FoundSample | null => {
  const wanted = normalizeSpeakingDriveQuestion(question)
  const topic = topicId ? byTopicId.get(`${part}:${topicId}`) : undefined
  const item = topic?.questions[questionIndex]
  // Same topic + same slot, as long as the text still agrees (guards against reordered data).
  if (topic && item && (!wanted || normalizeSpeakingDriveQuestion(item.question) === wanted)) {
    return { topic, index: questionIndex, item }
  }
  return wanted ? byQuestion.get(`${part}:${wanted}`) || null : null
}

export const resolveSpeakingDriveQuestionSample = (
  part: 'part1' | 'part3',
  topicId: string | null | undefined,
  questionIndex: number,
  question: string
): SpeakingPart2SampleVideo | null => {
  const found = findSample(part, topicId, questionIndex, question)
  if (!found) return null
  const partLabel = part === 'part1' ? 'Part 1' : 'Part 3'
  return {
    id: `drive-${part}-${found.topic.topicId}-${found.index}`,
    shortLabel: `${partLabel} · ${found.topic.title}`,
    topicLabel: found.item.question,
    driveFileId: found.item.driveFileId,
    transcript: found.item.question,
    topicIds: [found.topic.topicId],
    matchPatterns: []
  }
}

export const hasSpeakingDriveQuestionSample = (
  part: 'part1' | 'part3',
  topicId: string | null | undefined,
  questions: string[]
) => questions.some((question, index) => Boolean(findSample(part, topicId, index, question)))
