// Types for the client (src/) import of P'Doy's class technique list in speakingClassTechniques.mjs.

export type SpeakingClassPart = 'part1' | 'part2' | 'part3'

export type SpeakingClassSheetKey = string

export type SpeakingClassTechnique = {
  id: string
  parts: SpeakingClassPart[]
  sheet: SpeakingClassSheetKey
  /** The sheet's own pattern (… marks a gap, / separates choices). */
  phrase: string
  /** One plain Thai line translating the sheet's heading. */
  th: string
  /** One sentence copied from the sheets. */
  example: string
}

export type SpeakingClassTopicVocab = {
  id: string
  parts: SpeakingClassPart[]
  sheet: SpeakingClassSheetKey
  match: RegExp
  /** [phrase from the sheet, Thai meaning] */
  phrases: Array<[string, string]>
}

export declare const SPEAKING_CLASS_SHEETS: Record<SpeakingClassSheetKey, { doc: string; title: string }>
export declare const SPEAKING_CLASS_TECHNIQUES: SpeakingClassTechnique[]
export declare const SPEAKING_CLASS_TOPIC_VOCAB: SpeakingClassTopicVocab[]
export declare const SPEAKING_CLASS_TECHNIQUE_BY_ID: Record<string, SpeakingClassTechnique>
export declare const speakingClassSheetTitle: (sheet: string) => string
export declare const classTechniquesForMode: (testMode?: string) => SpeakingClassTechnique[]
export declare const buildClassTechniquePromptBlock: (testMode?: string) => string
export declare const normalizeClassTechniqueId: (value: unknown) => string
export declare const filterClassRewrites: <T extends { techniqueId?: unknown; requirement?: string }>(
  items: T[]
) => Array<T & { techniqueId: string; requirement: string }>
