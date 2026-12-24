import { cases, labels } from "../cases.mjs"
import { score } from "./score.mjs"

export const axes = ["pass", "label", "quote"]
export const languages = ["en", "zh"]

export function summarize(answers) {
  if (!Array.isArray(answers) || answers.length !== cases.length) {
    throw new Error("A report requires exactly 18 answers")
  }
  const checks = score(cases, answers)
  const byID = new Map(answers.map(a => [a.id, a]))
  const rows = cases.map((row, i) => {
    const a = byID.get(row.id)
    if (!labels.includes(a?.label) || typeof a.quote !== "string") {
      throw new Error("Invalid answer for " + row.id)
    }
    return {
      ...row, answer: a, check: checks.results[i],
      verbatim: a.quote.length > 0 && row.source.includes(a.quote)
    }
  })
  const pairs = rows.filter(r => r.lang === "en").map(en => {
    const name = en.id.slice(0, -3)
    const zh = rows.find(r => r.id === name + "-zh")
    if (!zh || en.label !== zh.label) throw new Error("Missing or unmatched pair")
    return { name, en, zh }
  })
  const metrics = {}
  for (const axis of axes) {
    const count = lang => pairs.filter(p => p[lang].check[axis]).length
    const en = count("en"), zh = count("zh")
    const both = pairs.filter(p => p.en.check[axis] && p.zh.check[axis]).length
    metrics[axis] = { en, zh, both, onlyEn: en - both, onlyZh: zh - both,
      neither: pairs.length - en - zh + both }
  }
  const missed = rows.filter(r => !r.check.quote)
  const nonverbatim = missed.filter(r => !r.verbatim).length
  const agreement = pairs.filter(p => p.en.answer.label === p.zh.answer.label).length
  return { metrics, pairs, agreement, missed: missed.length, nonverbatim }
}
