#!/usr/bin/env node
// One-off (Nov 2026): evidence quotes (exactPortion) that start in the middle of a word
// ("hicles that fail…", "n adhesive is used…") — the report showed the chopped word.
// Extends each quote back to the start of its word, using the passage text.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const server = join(root, 'server')
let changes = 0
for (const file of readdirSync(server).filter((f) => /^userProvidedReading.*\.mjs$/.test(f))) {
  const path = join(server, file)
  const mod = await import(pathToFileURL(path).href)
  let src = readFileSync(path, 'utf8')
  for (const value of Object.values(mod)) {
    if (!Array.isArray(value)) continue
    for (const exam of value) {
      for (const passage of exam?.parsedPayload?.passages || []) {
        const body = (passage.bodyParagraphs || []).join('\n')
        for (const question of passage.questions || []) {
          const evidence = String(question.exactPortion || '')
          if (evidence.length < 12) continue
          const at = body.indexOf(evidence)
          if (at <= 0 || !/[A-Za-z]/.test(body[at - 1]) || !/[A-Za-z]/.test(evidence[0])) continue
          let start = at
          while (start > 0 && /[A-Za-z'’-]/.test(body[start - 1])) start -= 1
          const fixed = body.slice(start, at) + evidence
          const needle = `"exactPortion": ${JSON.stringify(evidence)}`
          if (!src.includes(needle)) continue
          src = src.split(needle).join(`"exactPortion": ${JSON.stringify(fixed)}`)
          changes += 1
          console.error(`  ${exam.id} Q${question.number}: "${evidence.slice(0, 18)}…" → "${fixed.slice(0, 24)}…"`)
        }
      }
    }
  }
  writeFileSync(path, src)
}
// ด่าน layout copy of Cambridge 18 Test 3 Passage 1, question 7.
for (const file of readdirSync(join(root, 'src')).filter((f) => /^journeyIntensivePassages.*\.ts$/.test(f))) {
  const path = join(root, 'src', file)
  const src = readFileSync(path, 'utf8')
  const next = src.split("'n adhesive is used to stick layers of solid-sawn timber").join("'An adhesive is used to stick layers of solid-sawn timber")
  if (next !== src) {
    writeFileSync(path, next)
    changes += 1
    console.error(`  ${file}: "n adhesive…" → "An adhesive…"`)
  }
}
console.error(`evidence word-start fixes: ${changes}`)
