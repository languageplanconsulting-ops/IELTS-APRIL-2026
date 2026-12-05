import type { CambridgeSpeakingTopic } from './speakingCambridge1213Data'
import type { SpeakingPart2SampleVideo } from './speakingPart2SampleVideos'

/**
 * P'Doy's one-video-per-question model answers for Part 1 and Part 3, hosted on
 * Google Drive (folder "IELTS SPEAKING SAMPLE", Dec 2026 batch). The index docs in
 * that folder list every video with its question.
 *
 * - Set 1 (3 Dec): Part 1 = Cambridge topics already in the bank (cam13-t2-p1 …);
 *   Part 3 = five new topics.
 * - Set 2 (4 Dec): Part 1 + Part 3 are all new topics.
 * Topics marked newTopic go into the Part 1 / Part 3 bank from here.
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
  /** True when the topic isn't in the app's question data, so it is added to the bank from here. */
  newTopic?: boolean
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
    newTopic: true,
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
    newTopic: true,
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
    newTopic: true,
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
    newTopic: true,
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
    newTopic: true,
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
,

  // ── Set 2 · Part 1 (new topics, 4 Dec) ──
  {
    part: 'part1',
    topicId: 'p1-pdoy-home',
    title: 'Home',
    newTopic: true,
    questions: [
      { question: 'Do you live in a house or an apartment?', driveFileId: '1ekO09_fwQr--BK8viF3Ecb5VpEfboV_4' },
      { question: 'What do you like most about your home?', driveFileId: '1kBCDQ1v-0Zkz_WppG6R5gIdvtqrg6Kvs' },
      { question: 'Is there anything you would like to change about it?', driveFileId: '18oiyXViga1W_47RCkcWsZ5GMNtFK5_Mp' },
      { question: 'Would you like to move to a different home in the future?', driveFileId: '1QpYglYPlHaXf0wdN_eQ4i0KbJt9JEDaB' }
    ]
  },
  {
    part: 'part1',
    topicId: 'p1-pdoy-hometown',
    title: 'Hometown',
    newTopic: true,
    questions: [
      { question: 'Where is your hometown?', driveFileId: '1ytL_o4_oQ4uWLQDlv4Z7WsgLGetbw8TH' },
      { question: 'What do you like about it?', driveFileId: '1iWIgr13pFYwD3NitPhPlPskmM0xDf-sw' },
      { question: 'Has it changed much since you were a child?', driveFileId: '1ulEDF3Z8jOdQs01y1jeYm01eRiWxlelX' },
      { question: 'Is it a good place for young people?', driveFileId: '1YzvL-e8jltihvzr0mSXC8W-1USbr4iJs' }
    ]
  },
  {
    part: 'part1',
    topicId: 'p1-pdoy-work-study',
    title: 'Work or studies',
    newTopic: true,
    questions: [
      { question: 'Do you work or are you a student?', driveFileId: '1j9Yky2ZQF2H6N07ojB7vLWnBpWSZT3kw' },
      { question: 'What do you enjoy most about it?', driveFileId: '1hDdtEVZs0AvgmGv4qmA9FOHUtpXzOP-o' },
      { question: 'Is there anything difficult about it?', driveFileId: '1aD0Ye1naXYBSroa_EXBCfstIXHeHG1Hn' },
      { question: 'What would you like to do in the future?', driveFileId: '1ENfiRTLDC66Hg1GIrsBhFPKkVPVJf5pz' }
    ]
  },
  {
    part: 'part1',
    topicId: 'p1-pdoy-free-time',
    title: 'Free time',
    newTopic: true,
    questions: [
      { question: 'What do you usually do in your free time?', driveFileId: '19c-zGr9tUD9dHvS4WnB7G9CXTrTaxDZG' },
      { question: 'Do you prefer spending free time alone or with others?', driveFileId: '1ExPgkknrblcqoJNH_lHIaP35-TDEJqAK' },
      { question: 'Did you have the same hobbies when you were a child?', driveFileId: '1NCVkfYKGjtGExYS7EpArnAy-ONN7uSTD' },
      { question: "Is there a new hobby you'd like to try?", driveFileId: '1h1gkxrc6A9lo2p1Lor5iULkMmqE-A52O' }
    ]
  },
  {
    part: 'part1',
    topicId: 'p1-pdoy-technology',
    title: 'Technology',
    newTopic: true,
    questions: [
      { question: 'How often do you use your phone?', driveFileId: '1lOVdyz4Wa2WqXf6KiykivbWE9b3Qeb7u' },
      { question: 'What app do you use the most?', driveFileId: '1ewQk2nDa-LuK7cWlDIaWUWXSDuS6_tXH' },
      { question: 'Could you live without your phone for a day?', driveFileId: '1XGH94x74amvkL-FOxJHOPPoVY_hjjdJw' },
      { question: 'Do you think children use technology too much?', driveFileId: '1BjRukviffKPOWELTqV0WBZb56l6zLEhy' }
    ]
  },
  {
    part: 'part1',
    topicId: 'p1-pdoy-shopping',
    title: 'Shopping',
    newTopic: true,
    questions: [
      { question: 'Do you like shopping?', driveFileId: '1g0zSso8ZUXfvFbn0qzxo5zWFRQ5A9gIW' }
    ]
  },

  // ── Set 2 · Part 3 (new topics, 4 Dec) ──
  {
    part: 'part3',
    topicId: 'p3-pdoy-friendship',
    title: 'Friendship',
    newTopic: true,
    questions: [
      { question: 'What qualities make someone a good friend?', driveFileId: '1iw1YLm7TaB-e9IAZB_cbpPOzEDVHt8H7' },
      { question: 'Is it easier to make friends as a child or as an adult?', driveFileId: '1SDmGUZ-m_m4LIEkwkQ6PjjrbF4nvybdo' },
      { question: 'Do you think online friends can be as close as real-life friends?', driveFileId: '1ZfWWBcPblHqkkFhoL9_DAgIgTF0Q2KHS' },
      { question: "Why do some friendships last for a long time while others don't?", driveFileId: '1YiOzUh6nR18FWaLkXnC6NN8F1W_0qENa' },
      { question: "Should parents choose their children's friends?", driveFileId: '1HbwHiTUKqO7RmXi-oyVQcttcwyxr-NiK' },
      { question: 'Are people today lonelier than in the past?', driveFileId: '1KuKfViVEspwjgsAw1njGrzi5KUDx4J8_' }
    ]
  },
  {
    part: 'part3',
    topicId: 'p3-pdoy-cities',
    title: 'Cities & housing',
    newTopic: true,
    questions: [
      { question: 'Why do so many young people move to big cities?', driveFileId: '1AEGOQlTOppHi7N2zHFJwlAb4PDzsAylw' },
      { question: 'What are the main problems of living in a big city?', driveFileId: '1yPMSK1GIelw8D_sy25p4AldZxLXMt__6' },
      { question: 'Is it better to rent or to buy a home?', driveFileId: '12qQFSv4u0bJMzfDAscyRzAq7ChzXLqWW' },
      { question: 'Why is housing becoming so expensive?', driveFileId: '1wPDyX-hzHljBiHdmFAw3gn6bqXvAJ5Lx' },
      { question: 'How could cities be made more pleasant to live in?', driveFileId: '1eLx0XZtQw-SB2_iHmnLf_2rmlkx5gVpA' },
      { question: 'Will more people live in the countryside in the future?', driveFileId: '17J68i3Gd_vG31MdwJBsgKvy8hE5aqF4e' }
    ]
  },
  {
    part: 'part3',
    topicId: 'p3-pdoy-education',
    title: 'Education & schools',
    newTopic: true,
    questions: [
      { question: 'What makes a good teacher?', driveFileId: '1-kDj4ua5Zuj7xNKCScfyK8kx83YnHSAn' },
      { question: 'Should schools focus more on practical skills or academic subjects?', driveFileId: '1iyqrul-Qi89cimaLXXkCHRAp3lAHqylt' },
      { question: 'Is it better to study alone or in a group?', driveFileId: '1Ev6uGAJKWNdnu1ZZxakCHDlp7zMmbFq5' },
      { question: 'How has technology changed the way students learn?', driveFileId: '1jbYMrN0RSYV43ZYhEsNsffmLfnAOQS8y' },
      { question: 'Do students today have too much homework?', driveFileId: '1JjCOciCuFdRKVqM7tpyr36CZINmVnFZb' },
      { question: 'Is a university degree still necessary to get a good job?', driveFileId: '1jRJNx8ucotJ9mlXIU37JmPUyxXSlKem5' }
    ]
  },
  {
    part: 'part3',
    topicId: 'p3-pdoy-family',
    title: 'Family & generations',
    newTopic: true,
    questions: [
      { question: 'How have families in your country changed in recent years?', driveFileId: '1w0hSxarSBvIhEEqm75rxvt5IX-liYMqa' },
      { question: 'Do grandparents play an important role in raising children?', driveFileId: '1LKy1jKVU76DD6srW_3R4Q1H3Y2pNlhW0' },
      { question: 'Why do young and old people sometimes disagree?', driveFileId: '1NGPMhW6xQqY9tWMfBUv66BSVDMlwsFKc' },
      { question: 'Should adult children live with their parents?', driveFileId: '1dk-lA2IFm2JIJMx53fIWDEhDxV73Ol9U' },
      { question: 'What can younger people learn from older people?', driveFileId: '1NXiu0nGQQ5pWwsPInCZ5T1eJqF7zhrQ4' },
      { question: "Is it the government's job or the family's job to look after the elderly?", driveFileId: '18G35AYe8Cews7RptNCopO2n-9jt4dLaM' }
    ]
  },
  {
    part: 'part3',
    topicId: 'p3-pdoy-health',
    title: 'Health & food',
    newTopic: true,
    questions: [
      { question: 'Why do people eat more fast food nowadays?', driveFileId: '1dXPk65_y4sTPKKJh2tgBui_esnQ-mRqw' },
      { question: 'Should junk food be banned in schools?', driveFileId: '17XS5f12zqm6N8VnAj1hZuQbrtM0l8fmN' },
      { question: "Who is more responsible for people's health: individuals or the government?", driveFileId: '1o6Tk7YyM4OVXLT3zgXShGNxoNenr_tNv' },
      { question: "How has people's diet changed compared with the past?", driveFileId: '1LJdLv-gC8dR_cab5gZZjq4VzNewRh5jj' },
      { question: 'Why is it hard for people to keep a healthy lifestyle?', driveFileId: '1XgvSDiL7lN9aj6-Ee86irTDYhM-cly2V' },
      { question: 'Do you think people will be healthier in the future?', driveFileId: '1G-re6u6jR8eAMYAVC7kg9PTVaO_VOf3G' }
    ]
  }
]

const newBankTopics = (part: 'part1' | 'part3'): CambridgeSpeakingTopic[] =>
  SPEAKING_DRIVE_QUESTION_TOPICS.filter(
    (topic) => topic.part === part && topic.newTopic && topic.questions.length > 0
  ).map((topic) => ({
    id: topic.topicId,
    category: `${part === 'part1' ? 'Part 1' : 'Part 3'} - ${topic.title}`,
    title: topic.title,
    prompt: topic.questions[0].question,
    cues: topic.questions.slice(1).map((item) => item.question)
  }))

/** The new topics, for the Part 1 / Part 3 banks. */
export const SPEAKING_DRIVE_PART1_TOPICS = newBankTopics('part1')
export const SPEAKING_DRIVE_PART3_TOPICS = newBankTopics('part3')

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

// Questions with "it" ("What do you like about it?") only make sense inside their own
// topic, so they are never matched by text in another topic.
const leansOnItsTopic = (normalized: string) => /\bit\b/.test(normalized)

const byQuestion = new Map<string, FoundSample>()
for (const topic of SPEAKING_DRIVE_QUESTION_TOPICS) {
  topic.questions.forEach((item, index) => {
    const normalized = normalizeSpeakingDriveQuestion(item.question)
    if (leansOnItsTopic(normalized)) return
    const key = `${topic.part}:${normalized}`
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
  return wanted && !leansOnItsTopic(wanted) ? byQuestion.get(`${part}:${wanted}`) || null : null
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

/**
 * True only when EVERY question has a P'Doy video. This decides bank badges, the
 * "today" pick and whether a hidden legacy topic shows up, so a topic that merely
 * shares one question with a recorded set doesn't surface with a single video
 * (that one video still shows inside it, via resolveSpeakingDriveQuestionSample).
 */
export const hasSpeakingDriveQuestionSample = (
  part: 'part1' | 'part3',
  topicId: string | null | undefined,
  questions: string[]
) =>
  questions.length > 0 && questions.every((question, index) => Boolean(findSample(part, topicId, index, question)))
