#!/usr/bin/env python3
"""One-off (Nov 2026) clean-up of scan / OCR damage found by scripts/scanReadingData.mjs.

Every replacement is exact text (or a tight regex) and prints how many places it changed,
so the run is easy to review. Safe to re-run: already-fixed text no longer matches.
Run from the repo root:  python3 scripts/fixReadingScanErrors.py
"""
import glob
import json
import re

SERVER = sorted(glob.glob('server/userProvidedReading*.mjs'))
JOURNEY = sorted(glob.glob('src/journeyIntensivePassages*.ts')) + [
    'src/intensiveJourneyQuestionSolutions1to5.ts',
    'src/intensiveJourneyVocabPairs1to5.ts',
]
ALL = SERVER + JOURNEY

# HTML entities that were stored as text and showed up literally ("Gon&ccedil;alo").
ENTITIES = {
    '&aacute;': 'á', '&agrave;': 'à', '&ccedil;': 'ç', '&egrave;': 'è', '&eacute;': 'é',
    '&deg;': '°', '&euro;': '€', '&pound;': '£',
}

# Glued words and misread letters (verified in context).
WORD_FIXES = [
    ("how'powerful'they", "how 'powerful' they"),
    ("volunteers'eyes", "volunteers' eyes"),
    ('fehirlili?tiremediklerimizdensiniz', 'şehirlileştiremediklerimizdensiniz'),
    ('archtophilist', 'arctophilist'),
    ('stampsby', 'stamps by'),
    ('weatherpatterns', 'weather patterns'),
    ('bymules', 'by mules'),
    ('soundduring', 'sound during'),
    ('tradingeconomy', 'trading economy'),
    ('unforgeablebanknotes', 'unforgeable banknotes'),
    ('bya male bear', 'by a male bear'),
    ('Asian longhomed beetle', 'Asian longhorned beetle'),
    ('in thepast', 'in the past'),
    ('andthey were forgotten', 'and they were forgotten'),
    ('www.starfeisute.ca.uk', 'www.starleisure.co.uk'),
    # broken hyphenated compounds
    ('century- long', 'century-long'),
    ('canyon- hopping', 'canyon-hopping'),
    ('California- based', 'California-based'),
    ('child- initiated', 'child-initiated'),
    # dashes that lost their spacing ("towers- as" was "towers – as")
    ('towers- as', 'towers – as'),
    ('hand- which', 'hand – which'),
    ('trays- is', 'trays – is'),
    ('thing- the', 'thing – the'),
    ('tree- and', 'tree – and'),
    ('with- itself', 'with – itself'),
    ('building- these', 'building – these'),
]

total = 0


def report(label, count):
    global total
    if count:
        total += count
        print(f'  {count:3}  {label}')


for path in ALL:
    src = open(path, encoding='utf-8').read()
    before = src
    print(path)
    for entity, char in ENTITIES.items():
        n = src.count(entity)
        src = src.replace(entity, char)
        report(f'{entity} → {char}', n)
    for old, new in WORD_FIXES:
        n = src.count(old)
        src = src.replace(old, new)
        report(f'{old} → {new}', n)
    # Two sentences stuck together by the scan: "farming.It" → "farming. It".
    src, n = re.subn(r'(?<=[a-z]{2}[.!?])(?=[A-Z][a-z]{2,})(?![A-Z][a-z]*\.(?:com|org|net|uk))', ' ', src)
    report('missing space after full stop', n)
    # A stray ">" at the start of a passage paragraph (all of Cambridge 19).
    src, n = re.subn(r'(?<=")>(?=[A-Z])|(?<=\\n)>(?=[A-Z])', '', src)
    report('leading ">" removed', n)
    # A trailing " |" left on some MCQ stems.
    src, n = re.subn(r'("prompt": "[^"\n]*?) \|"', r'\1"', src)
    report('trailing " |" on a prompt', n)
    if src != before:
        open(path, 'w', encoding='utf-8').write(src)

# ---- GT Full Test 05, Q18: a short-answer question stored as YES/NO with answer "NO" ----
path = 'server/userProvidedReadingPracticeGeneralTraining.mjs'
src = open(path, encoding='utf-8').read()
old_q18 = re.search(
    r'"number": 18,\n\s+"prompt": "Who is responsible for giving out parking fines if you park in the wrong place\?",\n'
    r'\s+"correctAnswer": "NO",\n\s+"acceptedAnswers": \[\n\s+"NO"\n\s+\],\n(\s+)"answerGroup": "GT Full Test 05",\n'
    r'\s+"answerType": "yes-no-not-given",\n\s+"exactPortion": "[^"]*",',
    src,
)
if old_q18:
    pad = old_q18.group(1)
    new_q18 = (
        f'"number": 18,\n{pad}"prompt": "Who is responsible for giving out parking fines if you park in the wrong place?",\n'
        f'{pad}"correctAnswer": "nominated contractor",\n{pad}"acceptedAnswers": [\n{pad}  "nominated contractor",\n'
        f'{pad}  "the nominated contractor",\n{pad}  "the contractor"\n{pad}],\n{pad}"answerGroup": "GT Full Test 05",\n'
        f'{pad}"answerType": "text",\n'
        f'{pad}"exactPortion": "The nominated contractor will issue fixed Penalty Charge Notices (see below) on vehicles that fail to display a valid permit and/or parking ticket",'
    )
    src = src[: old_q18.start()] + new_q18 + src[old_q18.end():]
    src = src.replace(
        'ในข้อให้เติมคำในช่องว่าง: \\"Who is responsible for giving out parking fines if you park in the wrong place?\\" บทความมีถ้อยคำที่ตรงกันคือ \\"hicles that fail',
        'ในข้อให้ตอบคำถาม: \\"Who is responsible for giving out parking fines if you park in the wrong place?\\" บทความบอกว่า \\"The nominated contractor will issue fixed Penalty Charge Notices … on vehicles that fail',
    )
    src = src.replace(
        '"paraphrasedVocabulary": "responsible giving parking = hicles display permit parking = nominated contractor"',
        '"paraphrasedVocabulary": "responsible for giving out parking fines = will issue fixed Penalty Charge Notices = nominated contractor"',
    )
    src = re.sub(
        r'(Question 18: Who is responsible for giving out parking fines if you park in the wrong place\?\\n\\nCorrect Answer: )NO(\\n\\nAccepted Answers: )NO',
        r'\1nominated contractor\2nominated contractor, the nominated contractor, the contractor',
        src,
    )
    open(path, 'w', encoding='utf-8').write(src)
    report('GT05 Q18 → short answer "nominated contractor"', 1)

# ---- ด่าน (Tea and the Industrial Revolution): reworded statement had the wrong answer ----
path = 'src/journeyIntensivePassages1to5.ts'
src = open(path, encoding='utf-8').read()
old = "q('After 1740, there was a burst in population growth.', 'FALSE',"
if old in src:
    start = src.index(old)
    end = src.index('}),', start) + 3
    new = (
        "q('After 1740, there was a reduction in the number of people living in Britain.', 'FALSE', "
        "'Between about 1650 and 1740, the population in Britain was static. But then there was a burst in population growth.', "
        "{ acceptedAnswers: [\"FALSE\"], passageKeyword: 'then there was a burst in population growth', "
        "questionKeyword: 'a reduction in the number of people', "
        "thaiMeaning: 'ข้อความในข้อว่า \"After 1740, there was a reduction in the number of people living in Britain.\" ไม่ตรงกับบทความ เพราะบทความบอกว่าหลังปี 1740 \"there was a burst in population growth\" (ประชากรเพิ่มขึ้นอย่างรวดเร็ว) ไม่ใช่ลดลง จึงตอบ FALSE' }),"
    )
    src = src[:start] + new + src[end:]
    open(path, 'w', encoding='utf-8').write(src)
    report('ด่าน: 1740 statement restored to the Cambridge wording', 1)

path = 'src/intensiveJourneyQuestionSolutions1to5.ts'
src = open(path, encoding='utf-8').read()
src2 = re.sub(
    r"11: s\('population static until 1740, then burst', 'after 1740 there was a burst', '[^\n]*?'\),",
    "11: s('then there was a burst in population growth', 'after 1740, a reduction in the number of people', "
    "'โจทย์บอกว่าหลังปี 1740 \"จำนวนคนลดลง\" แต่บทความบอกว่าก่อนปี 1740 ประชากรคงที่ \"But then there was a burst in population growth\" คือหลังจากนั้นประชากรเพิ่มขึ้นอย่างรวดเร็ว ขัดกับโจทย์ จึงตอบ FALSE'),",
    src,
)
src2 = src2.replace('ข้อความในข้อว่า "The tax on malt indirectly caused" ',
                    'ข้อความในข้อว่า "The tax on malt indirectly caused a rise in the death rate." ')
if src2 != src:
    open(path, 'w', encoding='utf-8').write(src2)
    report('ด่าน solutions: 1740 + malt explanations', 1)

path = 'src/intensiveJourneyVocabPairs1to5.ts'
src = open(path, encoding='utf-8').read()
old_pairs = re.search(r'\{ q: "After 1740", p: "Between about 1650 and 1740, the population in Britain was static"[^\n]*\n\s+\{ q: "burst in population growth", p: "burst in population growth", th: "การพุ่งขึ้นของประชากร" \},', src)
if old_pairs:
    indent = re.search(r'\n(\s+)\{ q: "burst in population growth"', old_pairs.group(0)).group(1)
    new_pairs = (
        '{ q: "After 1740", p: "But then", th: "หลังปี 1740 = หลังจากช่วงที่ประชากรคงที่" },\n'
        f'{indent}{{ q: "a reduction in the number of people", p: "a burst in population growth", th: "จำนวนคนลดลง (แต่จริงคือประชากรเพิ่มขึ้นอย่างรวดเร็ว)", note: "บทความบอกว่าหลังปี 1740 ประชากรพุ่งขึ้น ไม่ใช่ลดลง จึงตอบ FALSE" }},'
    )
    src = src[: old_pairs.start()] + new_pairs + src[old_pairs.end():]
    open(path, 'w', encoding='utf-8').write(src)
    report('ด่าน pairs: 1740 pairs', 1)

print(f'total changes: {total}')
