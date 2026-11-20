#!/usr/bin/env node
// One-off (Nov 2026): put rebuilt fill-in-the-blank question blocks (notes / summary / table /
// flow-chart) back into Cambridge 14–16 passages whose scanned blocks were unreadable
// ("FQ vovccmrmnniinnunnnnnnn « Te purified water…"), and give those questions clean prompts.
// Usage: node scripts/applyFillBlockRepairs.mjs <repairs.json> [more.json …]
// Each repair: { examId, blocks: [{ start, end, text }], prompts: { "<n>": "…" } }.
// A block replaces the old "Questions <start>-<end> …" section up to the next "Questions" header.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const server = join(dirname(fileURLToPath(import.meta.url)), '..', 'server')
const repairs = process.argv.slice(2).flatMap((file) => JSON.parse(readFileSync(file, 'utf8')))
const byExam = new Map(repairs.map((repair) => [repair.examId, repair]))
const problems = []
let applied = 0

for (const file of readdirSync(server).filter((f) => /^userProvidedReadingPracticeCambridge1[4-6]\.mjs$/.test(f))) {
  const path = join(server, file)
  const mod = await import(pathToFileURL(path).href)
  let src = readFileSync(path, 'utf8')
  for (const value of Object.values(mod)) {
    if (!Array.isArray(value)) continue
    for (const exam of value) {
      const repair = byExam.get(exam.id)
      if (!repair) continue
      for (const passage of exam.parsedPayload?.passages || []) {
        const fillNumbers = (passage.questions || []).filter((q) => q.answerType === 'text').map((q) => q.number)
        // --- checks: every fill number exactly once as "<n> …", nothing outside the blocks' ranges
        const allText = repair.blocks.map((block) => block.text).join('\n')
        const bad = fillNumbers.filter((n) => (allText.match(new RegExp(`(^|[^0-9])${n} …`, 'g')) || []).length !== 1)
        if (bad.length) { problems.push(`${exam.id}: gap(s) ${bad.join(',')} not exactly once`); continue }
        let section = String(passage.questionSectionText || '')
        let ok = true
        for (const block of repair.blocks) {
          const header = new RegExp(`Questions\\s+${block.start}\\s*[-–]\\s*${block.end}\\b`)
          const at = section.search(header)
          if (at === -1) { problems.push(`${exam.id}: no "Questions ${block.start}-${block.end}" header`); ok = false; break }
          const rest = section.slice(at + 10)
          const next = rest.search(/\n\s*Questions\s+\d+\s*[-–]\s*\d+/)
          const end = next === -1 ? section.length : at + 10 + next
          section = `${section.slice(0, at)}${block.text.trim()}${end < section.length ? '\n\n' : ''}${section.slice(end).replace(/^\s+/, '')}`
        }
        if (!ok) continue
        const oldSection = JSON.stringify(passage.questionSectionText)
        if (!src.includes(oldSection)) { problems.push(`${exam.id}: section text not found in file`); continue }
        src = src.split(oldSection).join(JSON.stringify(section))
        for (const question of passage.questions || []) {
          const clean = repair.prompts?.[String(question.number)]
          if (!clean || question.answerType !== 'text') continue
          const needle = `"prompt": ${JSON.stringify(question.prompt)}`
          if (src.includes(needle)) src = src.split(needle).join(`"prompt": ${JSON.stringify(clean)}`)
        }
        applied += 1
        console.error(`  repaired ${exam.id} (${repair.confidence || '?'}; ${repair.source || ''})`.slice(0, 160))
      }
    }
  }
  writeFileSync(path, src)
}
console.error(`fill blocks repaired: ${applied}`)
if (problems.length) console.error('NOT APPLIED:\n  ' + problems.join('\n  '))
