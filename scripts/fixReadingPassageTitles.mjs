#!/usr/bin/env node
// One-off (Nov 2026): passage titles scraped with web-page markup
// ('Passage 1 id="ielts-reading-transcript-1" class=… data-part-number="1">How tenni') and
// passages whose first paragraph begins with the title again ("Crop-growing skyscrapers By the
// year 2050…"). Sets the real title from the exam title and strips the repeated title — only when
// the next word starts a new sentence (capital letter), so "Cork – the thick bark…" and
// "Oxytocin is a chemical…" are left alone. Evidence quotes that started with the title are trimmed too.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const server = join(dirname(fileURLToPath(import.meta.url)), '..', 'server')
const enc = (value) => JSON.stringify(value)
let changes = 0
for (const file of readdirSync(server).filter((f) => /^userProvidedReading.*\.mjs$/.test(f))) {
  const path = join(server, file)
  const mod = await import(pathToFileURL(path).href)
  let src = readFileSync(path, 'utf8')
  const replaceOnce = (from, to, label) => {
    const needle = enc(from)
    if (!src.includes(needle)) return console.error(`  NOT FOUND (${label}) in ${file}`)
    src = src.split(needle).join(enc(to))
    changes += 1
  }
  for (const value of Object.values(mod)) {
    if (!Array.isArray(value)) continue
    for (const exam of value) {
      const realTitle = String(exam.title || '').split(' - ').slice(1).join(' - ').trim()
      if (!realTitle) continue
      for (const passage of exam?.parsedPayload?.passages || []) {
        const title = String(passage.title || '')
        if (/id=|class=|data-part-number|[<>]/.test(title)) replaceOnce(title, realTitle, `title ${exam.id}`)
        const first = String(passage.bodyParagraphs?.[0] || '')
        const prefix = `${realTitle} `
        if (first.startsWith(prefix) && /^[A-Z]/.test(first.slice(prefix.length))) {
          replaceOnce(first, first.slice(prefix.length), `paragraph 1 ${exam.id}`)
          for (const question of passage.questions || []) {
            const evidence = String(question.exactPortion || '')
            if (evidence.startsWith(prefix)) replaceOnce(evidence, evidence.slice(prefix.length), `evidence ${exam.id} Q${question.number}`)
          }
        }
      }
    }
  }
  writeFileSync(path, src)
}
console.error(`passage title fixes: ${changes}`)
