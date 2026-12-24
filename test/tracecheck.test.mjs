import { test } from "node:test"
import assert from "node:assert/strict"
import { cases, labels, promptFor } from "../docs/cases.mjs"
import { score, askGrok } from "../evaluate.mjs"

const key = cases.map(({ id, label, evidence }) => ({ id, label, quote: evidence }))

test("each language covers all three labels in each story", () => {
  assert.equal(cases.length, 18)
  assert.equal(new Set(cases.map(c => c.id)).size, 18)
  for (const lang of ["en", "zh"]) for (const story of [0, 1, 2]) {
    const group = cases.filter(c => c.lang === lang && c.story === story)
    assert.deepEqual(new Set(group.map(c => c.label)), new Set(labels))
  }
  for (const row of cases) {
    assert.ok(row.source.includes(row.evidence))
    assert.equal(row.label, cases.find(c => c.id === row.id.replace(/-zh$/, "-en")).label)
    assert.deepEqual(Object.keys(promptFor(row)), ["id", "source", "claim"])
  }
})

test("accept full sentences or marked spans, independent of answer order", () => {
  assert.equal(score(cases, [...key].reverse()).passed, 18)
  assert.equal(score(cases, key.map((a, i) => ({ ...a, quote: cases[i].source }))).passed, 18)
})

test("quotes must be exact and include the anchor, labels are scored separately", () => {
  const result = score(cases, [{ ...key[0], quote: "1986" }, { ...key[1], label: "supported" },
    { ...key[2], quote: key[2].quote + " (invented)" }])
  assert.equal(result.labels, 2)
  assert.equal(result.quotes, 1)
  assert.equal(result.passed, 0)
  assert.equal(result.total, 18)
})

test("reject duplicate and unknown IDs", () => {
  assert.throws(() => score(cases, [key[0], key[0]]))
  assert.throws(() => score(cases, [{ id: "other" }]))
})

test("Grok adapter sends only the public prompt and parses structured text", async () => {
  const request = async (url, init) => {
    assert.equal(url, "https://api.grok.com/v1/responses")
    const body = JSON.parse(init.body)
    assert.deepEqual(JSON.parse(body.input), promptFor(cases[0]))
    assert.equal(body.text.format.type, "json_schema")
    assert.equal(body.store, false)
    return { ok: true, json: async () => ({ output: [{ type: "reasoning" },
      { content: [{ type: "output_text", text: JSON.stringify(key[0]) }] }] }) }
  }
  assert.deepEqual(await askGrok(cases[0], { apiKey: "mock", model: "test", request }), key[0])
})

test("handle missing credentials, HTTP errors and incomplete responses", async () => {
  await assert.rejects(askGrok(cases[0], {}), /XAI_API_KEY/)
  for (const [res, message] of [[{ status: 429 }, /429/],
    [{ ok: true, json: async () => ({ output: [] }) }, /JSON/]]) {
    await assert.rejects(askGrok(cases[0], { apiKey: "mock", request: async () => res }), message)
  }
})
