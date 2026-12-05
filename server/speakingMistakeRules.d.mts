// Types for the client (src/) import of the pure rule matcher in speakingMistakeRules.mjs.

export type SpeakingMistakeRule = { id: string; ruleTh: string; example: string }

export declare const SPEAKING_MISTAKE_RULES: Record<string, { ruleTh: string; example: string }>
export declare const SPEAKING_MISTAKE_RULE_KEYS: string[]

/** The rule for an id (including word ids like "pair:famous-for"), or null for an unknown id. */
export declare const speakingMistakeRuleById: (id: string, word?: string) => SpeakingMistakeRule | null

/** The one rule this mistake breaks, or null (word choice, word order, mishearings …). */
export declare const matchSpeakingMistakeRule: (mistake: {
  originalText: string
  correctedText: string
  errorType?: string
  pattern?: string | null
}) => SpeakingMistakeRule | null
