import { test } from "node:test"
import assert from "node:assert/strict"
import { cases } from "../docs/cases.mjs"
import { summarize } from "../docs/report/summary.mjs"
import { score } from "../evaluate.mjs"

const baseline = () => cases.map(({ id, label, source }) => ({ id, label, quote: source }))

test("the paired view joins by ID and matches the CLI", () => {
  const answers = baseline().reverse()
  const { pairs, metrics, agreement } = summarize(answers)
  assert.equal(pairs.length, 9)
  assert.equal(agreement, 9)
  assert.equal(pairs[0].zh.id, "summer-zh")
  assert.equal(metrics.pass.en + metrics.pass.zh, score(cases, answers).passed)
  assert.equal(metrics.pass.both, 9)
})

test("equal totals can hide different failures", () => {
  const a = baseline()
  a[0].quote = "1986"
  a[3].label = "supported"
  a[4].quote = "invented"
  a[5].quote = ""
  const { metrics, agreement, missed, nonverbatim } = summarize(a)
  assert.deepEqual(metrics.pass, { en: 7, zh: 7, both: 6, onlyEn: 1, onlyZh: 1, neither: 1 })
  assert.equal(metrics.quote.zh, 8)
  assert.equal(metrics.label.en, 9)
  assert.equal(agreement, 8)
  assert.equal(missed, 3)
  assert.equal(nonverbatim, 2)
})

test("missing, duplicate or invalid answers cannot produce a report", () => {
  const a = baseline()
  assert.throws(() => summarize(a.slice(1)))
  assert.throws(() => summarize([a[0], ...a.slice(0, -1)]))
  assert.throws(() => summarize([{ ...a[0], label: "yes" }, ...a.slice(1)]))
  assert.throws(() => summarize([{ ...a[0], quote: 1986 }, ...a.slice(1)]))
})

test("archived Grok 4.7 responses reproduce the published scorecard", async () => {
  const { readFileSync } = await import("node:fs")
  const run = JSON.parse(readFileSync(new URL("../docs/report/run.json", import.meta.url), "utf8"))
  const { metrics, agreement, missed, nonverbatim, pairs } = summarize(run.answers)
  assert.equal(run.model, "grok-4.7")
  assert.equal(agreement, 8)
  assert.equal(missed, 2)
  assert.equal(nonverbatim, 0)
  assert.deepEqual(metrics.pass, { en: 6, zh: 7, both: 6, onlyEn: 0, onlyZh: 1, neither: 2 })
  assert.deepEqual([metrics.label.en, metrics.label.zh, metrics.quote.en, metrics.quote.zh], [7, 8, 8, 8])
  assert.deepEqual(pairs.filter(p => p.en.answer.label !== p.zh.answer.label).map(p => p.name), ["doubles"])
  assert.deepEqual(pairs.filter(p => !p.en.check.quote || !p.zh.check.quote).map(p => p.name), ["camera"])
})
