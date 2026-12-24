import { readFileSync } from "node:fs"
import { cases, promptFor } from "./docs/cases.mjs"
import { askGrok, score } from "./evaluate.mjs"

const [command, value, ...extra] = process.argv.slice(2)
const print = data => console.log(JSON.stringify(data, null, 2))
const usage = "node cli.mjs --list | --score answers.json | --grok <case-id|all>"

try {
  if (extra.length) throw new Error(usage)
  if (command === "--list" && !value) {
    print(cases.map(promptFor))
  } else if (command === "--score" && value) {
    print(score(cases, JSON.parse(readFileSync(value, "utf8"))))
  } else if (command === "--grok" && value) {
    const rows = cases.filter(row => value === "all" || row.id === value)
    if (!rows.length) throw new Error("Unknown ID. Run --list for available cases.")
    const model = process.env.XAI_MODEL || "grok-4.7"
    const answers = []
    for (const row of rows) {
      answers.push(await askGrok(row, { apiKey: process.env.XAI_API_KEY, model }))
    }
    print({ model, answers, ...score(rows, answers) })
  } else if (!command || command === "--help") console.log(usage)
  else throw new Error(usage)
} catch (err) {
  console.error(err.message)
  process.exitCode = 1
}
