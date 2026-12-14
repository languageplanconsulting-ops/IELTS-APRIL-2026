# Project rules

## Writing Task 1 — SOP (authoritative; do not improvise)

These are the teacher's rules for every Academic Task 1 model essay and guided
builder. They are enforced by `npm run verify:task1`, which runs as part of
`npm run build`. If a rule and the code disagree, the rule wins — fix the code.

Source of truth (Dec 2026): the study sheets of the teacher's Thinkific course
"IELTS ACADEMIC WRITING - INTENSIVE" (`ielts-writing-5`, language-plan.com).
The app uses the course techniques "100% no less no more": no sentence the
course does not teach, and no sentence without real chart data.

### Body paragraphs: sentence-opening transitions

Applies to **timeline**, **no-timeline / snapshot**, and **map** prompts.

1. The **first** sentence of each body paragraph keeps its taught opener:
   - Timeline **Body 1** → `Starting in [year], at [number], …` (course Line Graph
     step 4: `…, followed by … at …, respectively.` for 3+ lines; two lines:
     `the figure for X was higher than that of Y, which stood at …`)
   - Timeline **Body 2** → `From [year] onwards, …` (`continued to grow and
     reached a peak at …` / `reached the lowest point at …`)
   - Pie / bar / table / Map **Body 1** → `Starting with …` (`at [number], X accounted
     for the highest proportion of …, followed by … at … and …, respectively.`)
   - Pie / bar / table / Map **Body 2** → `In terms of …`
2. **Every sentence after the first** must begin with a transition, and only
   from this closed list — nothing else is allowed:

   - `However`
   - `On the other hand`
   - `In contrast`
   - `Likewise`
   - `Similarly`
   - `Interestingly`
   - `Surprisingly`
   - `It is interesting to note that`
   - `It is noticeable that` (on the course Line Graph sheet)

Anything outside the list is a violation, including near-misses that have been
used before: `By contrast`, `By comparison`, `Notably`, `Although …`,
`While …`, `Together, …`, `Meanwhile`, `Moreover`, `Furthermore`, `In addition`,
or simply starting with the subject (`The remaining …`, `This gap …`, `In 2018, …`).

`process` prompts are out of scope for this rule.

Complex structures the course teaches, allowed inside body sentences:
`S + V, while/whereas S + V`, `although …`, `which …`, `that of / the figure for`
(referencing), `after/before + V-ing`, `, respectively`.

**Banned filler** (rejected by the teacher; `forbiddenFillerPhrases` in the
validator): `revealing a substantial initial difference`, `narrowing the gap
between the figures`, `recording its strongest result`, `over the same interval`,
`at its lowest recorded level`, `confirming the marked contrast`, `focusing on key
changes`, `replaced into` (→ `replaced by`), `smallest in share`, `placing it ahead
of every other category`, `the most prominent result`, `illustrates the
considerable gap`, `occupied the middle positions`, `none matched the result`,
`this ranking/pattern remained clear`, `Meanwhile`. Every body sentence must carry
a real number or a real chart fact. Line graphs never use crossing/overtaking.

### Overview

Every Overview — all prompt kinds — is exactly one sentence opening with:

```
Overall, it can be clearly observed that …
```

No-timeline overviews state what is most + what is least (or the main feature
of each chart) and join them with `…, while/whereas …` mid-sentence, using
`accounted for / made up the largest proportion`. No numbers. Never `was the
smallest in share`, `contrasting with` or `leaving other sources`.

Map overviews: `…, various transformations took place, including the addition of
…, the … of …, and the … of ….` (course Map sheet).

Timeline overviews are exactly this, nothing more:

```
Overall, it can be clearly observed that [X] experienced an upward trend, while [Y] showed a downward trend over the given period.
```

No tail after it (never `, highlighting the clear contrast between their directions`).

### Introduction

Every Introduction — all prompt kinds — is exactly **one sentence**, with no
extra clause tacked on (no `presenting …`, `allowing … to be identified`,
`highlighting …`, etc.). The shape differs by kind:

- **Timeline**: `The [chart] compares the number/amount/percentage of [subject]
  over a [N]-year period from [year] to [year], measured in [unit].`
  No filler — never `across the categories included in the data`.
- **No-timeline / snapshot** (pie/bar/table, single or paired charts):
  `The [chart] compares the percentage/number/amount of [subject] in [year].`
  That's it — nothing after the year (no `such as …`, no `measured in …`).
- **Map**: `The maps compare [subject] …` (existing pattern; one sentence).
- **Process**: `This chart shows the process of … from start to completion.`

### Other standing rules

- Essays are **160–190 words** (`countTask1Paragraphs`).
- `respectively` always takes a preceding comma.
- Timeline bodies must state real chart years.
- Blank counts: every Overview has **at least 5** blanks.
- Every word blank (Task 1, Task 2, GT letters — letter-hint, typed, dropdown, drag) shows a
  **คำใบ้** (Thai meaning). A missing meaning goes in `src/writingThaiGlossExtra.ts`, never
  English in the meaning. Enforced by `npm run verify:letter-hint`.
- The "P'Doy แนะนำ" bubble (`STEP_COACH_TH_BY_KIND` / `BLANK_COACH_TH` in
  `src/writingGuidedBuilder.ts`, `WGB2_*_COACH_TH` + `WGB2_ARTICLE_GUIDE` in
  `src/writingTask2Builder.ts`) and its rule cards teach only what the course sheets
  teach: Task 1 = the openers and lists above; Task 2 = Body = Main idea → Explanation →
  Example → Mini conclusion, the phrase bank (To begin with / To explain it simply, this
  is because / For example / From this perspective, it is evident that), Proper noun +
  Year + Number examples, the 5 complex structures, and the article rule (general plural
  / uncountable = no "the"; "the" for noun of noun). Never moreover / furthermore /
  As a result / compared with (the course says "compared to").
- P'Doy's click-to-open rule cards (`src/writingCoachRules.ts`) hold example
  sentences too. Task 1 examples obey every rule above (taught openers, the closed
  transition list, the Overview opener, comma before `respectively`); Task 2 examples
  follow the dictated templates. Enforced by `npm run verify:writing-coach`, which
  runs as part of `npm run build`.

## Speaking — class techniques (authoritative; do not improvise)

Every Speaking recommendation teaches what P'Doy teaches in the Speaking class
("SPEAKING INTENSIVE FOR IELTS" on Thinkific) — 100%, nothing less, nothing more.
The class is the course's 29 study sheets (reference only: `course-reference/`, gitignored,
never served — see "Course sheets (PDFs)" below). The repo is public and the course is
paid, so never commit the sheets' text: the check uses
`scripts/fixtures/speaking-class-allowlist.json`, which holds only the exact
phrases the app quotes. To add a phrase, check it word-for-word on the sheet, then
add it to the allowlist. Enforced by
`npm run verify:speaking-class`, which runs as part of `npm run build`.

- The technique list lives in `server/speakingClassTechniques.mjs`: Part 1
  patterns (`I used to… However, I….`, `Currently… However, in the future, I…`,
  `Many things actually…`, `Yes/no, because, for example…`), the tenses + Grammar
  Self-Check, opinion openers, fluency connectors (`When it comes to`, `In terms of`,
  `As for` …), the 4-part Part 2 (`Generally speaking,` → `To start off,` →
  `Moving on to the` → `In the near future, hopefully`) and Part 3 reason/example
  (`The reason why I said this is because`, `For example,`, `on the one hand …`).
  Every phrase and example there must be word-for-word in the sheets.
- Recommendation cards (`src/speakingClassRecommendations.ts`), P'Doy's
  Recommendation lines (`src/speakingExpectedScoreOptions.ts`), band tips
  (`src/speakingBandTips.ts`), loading tips (`src/speakingLoadingFactData.ts`) and
  the report's next-focus / Part 3 lines (`server/speakingClassCoaching.mjs`) only
  use those techniques. English in quotes must be from the sheets.
- Not taught, so never recommended: idioms, "more natural"/native-like wording,
  C1/C2 word swaps, "complex sentence"/"ยกระดับคำศัพท์" upgrades, intonation or
  word-stress drills, and stock phrases that are not in the sheets.
- Every AI coaching prompt in `server/index.mjs` includes
  `buildClassTechniquePromptBlock(…)`; AI rewrites must name a class `techniqueId`
  and are dropped otherwise (`filterClassRewrites`).
- Grammar corrections of real mistakes are still allowed (📌 rules, mistake patterns).
- Passive voice is not a class point: no rubric, checklist, band tip or coaching
  line may require it (Part 3 included). A correct passive is never marked wrong,
  and a wrong one is still corrected.
- P'Doy's own sample-video phrase cards are her teaching and stay.

## Course sheets (PDFs) — reference only

- The teacher's course sheets are **never served, linked or committed**. They live on the
  owner's Mac in `course-reference/` (gitignored) for writing tips and checks. `vercel.json`
  keeps the old `/*-course-docs/` URLs out of the SPA fallback, so they return 404.
- A tip never links to a sheet file. It names where it is taught in the Thinkific course, with
  the real titles from `src/courseLessonSources.json`: `📺 เรียนในบท [chapter] · วิดีโอ [video]`,
  and links to that **lesson page** on language-plan.com
  (`/courses/take/ielts-writing-5/lessons/<id>`). Students who own the course sign in there,
  watch the video and download the sheet. The app may show a sheet's *name*, never its file
  or a `cdn.thinkific.com` URL. Writing: `src/writingCourseSources.ts` (checked by
  `npm run verify:writing-coach`, which also fails if anything in `src/` points at
  `*-course-docs/` or a Thinkific file).

## Writing Task 1 — chart first, then the pattern

- Opening a Task 1 question shows the chart, then asks `กราฟข้อนี้เป็นแบบไหน?` with the 5 course
  groups (Timeline / No timeline / Mixed / Map / Process). After the right pick it shows the
  paragraph plan with the taught openers and this chart's real years (`Starting in 2014, …`,
  `From 2018 onwards, …`), the closed transition list, and links to the chart's lesson + sheet.
  Resuming a half-done essay skips straight to writing. Code: `src/writingTask1Coach.ts`,
  shared screen `src/WritingPatternPicker.tsx`.
- P'Doy แนะนำ on Task 1 adds one line for the chart on screen (its years, pie titles, map years,
  first / last process stage, which part this paragraph covers).
- These lines and the plan never give a blank away: they use only what the chart and the
  question already show, plus the pattern P'Doy's step tip already teaches — never the model
  sentence, never a sentence's transition. Enforced by `npm run verify:writing-coach`.

## Writing Task 2 — question first, then the pattern

- Opening a Task 2 question shows the question, then asks `โจทย์ข้อนี้เป็นแบบไหน?` with the 4
  types (To what extent / Discuss both views / Advantages and disadvantages / Double question).
  After the right pick it shows this question's paragraph plan (the openers from its model
  essay, which follow the dictated Task 2 templates) and a big link to the type's lesson + sheet,
  then `เริ่มเขียนตามแพทเทิร์นนี้ →`. Resuming a half-done essay skips straight to writing.
  Code: `src/Task2PatternPicker.tsx`, `src/writingTask2Coach.ts`.
- P'Doy แนะนำ on Task 2 is made for the question on screen: the paragraph's job for this type,
  the part of *this* question it answers (quoted), and the paragraph's pattern.
- Task 2 rule cards show Task 2 wording, Task 2 examples and Task 2 lessons only — never a
  chart, `Starting with`, the Overview, `respectively`, or any Task 1 example (and Task 1 cards
  show no Task 2 examples). Rules that mix both tasks get Task 2 wording in `TASK2_RULE_TEXT`
  (`src/writingCoachRules.ts`). Enforced by `npm run verify:writing-coach`.
