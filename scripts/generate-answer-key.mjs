// Builds docs/answer-key.md (instructor answer key) from the team's content files.
// Run with `npm run answer-key` after any change to src/data/source/*.json.
import { readFileSync, writeFileSync } from 'node:fs'

const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'))
const orders = read('src/data/source/orders.json')
const questions = read('src/data/source/questions.json')

const classLabel = { burger: 'Add to Burger', grill: 'Back to Grill', discard: 'Discard' }
const ratingLabel = {
  not_achieved: 'Not Achieved',
  partially_achieved: 'Partially Achieved',
  largely_achieved: 'Largely Achieved',
  fully_achieved: 'Fully Achieved',
}
const cell = (text) => String(text ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ')

const out = []
out.push('# Test Kitchen: Instructor Answer Key', '')
out.push('_Generated from `src/data/source/orders.json` and `src/data/source/questions.json` by `npm run answer-key`. Do not edit by hand._', '')

out.push('## Game orders', '')
for (const o of orders) {
  out.push(`### Order ${o.orderNumber}: ${o.unit} · ${o.processArea} · ${o.goal}`, '')
  out.push(`- **TMMi basis:** ${o.sourcePage}`)
  out.push(`- **Practices:** ${o.practices.join('; ')}`)
  out.push(`- **Expert rating:** ${ratingLabel[o.rating] ?? o.rating}. ${o.feedback.ratingRationale}`, '')
  out.push('| Evidence | Correct zone | Missing information (if grill) | Why |', '|---|---|---|---|')
  for (const e of o.evidence) {
    const missing = e.missingInfoOptions?.find((m) => m.id === e.correctMissingInfoId)?.text ?? '–'
    out.push(`| ${e.id} ${cell(e.title)} | ${classLabel[e.correctClass] ?? e.correctClass} | ${cell(missing)} | ${cell(e.rationale)} |`)
  }
  const reason = o.objection.reasoningOptions.find((r) => r.id === o.objection.correctReasoningId)?.text
  out.push('')
  out.push(`- **Customer objection:** ${o.objection.prompt}`)
  out.push(`- **Answer:** evidence ${o.objection.correctEvidenceId}; reasoning "${reason}"`)
  out.push(`- **Why:** ${o.feedback.objectionRationale}`)
  out.push(`- **Misconception:** ${o.objection.misconception}`)
  out.push(`- **Hint (Chef's Choice):** ${o.hint}`, '')
}

out.push('## Pre-test and post-test (same 8 questions)', '')
out.push('| # | Unit | Outcome | Level | Correct answer | TMMi basis |', '|---|---|---|---|---|---|')
for (const q of questions) {
  const answer = q.options.find((opt) => opt.id === q.correctOptionId)?.text
  out.push(`| ${q.id} | ${q.unit} | ${q.learningOutcome} | ${q.bloomLevel} | ${q.correctOptionId}: ${cell(answer)} | ${cell(q.sourcePage)} |`)
}
out.push('')
for (const q of questions) out.push(`- **${q.id}:** ${q.explanation}`)
out.push('')

writeFileSync(new URL('../docs/answer-key.md', import.meta.url), out.join('\n'))
console.log(`docs/answer-key.md: ${orders.length} orders, ${questions.length} questions`)
