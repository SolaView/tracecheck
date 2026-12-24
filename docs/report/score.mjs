export function score(rows, answers) {
  if (!Array.isArray(answers)) throw new Error("Expected an array of answers")
  const allowed = new Set(rows.map(row => row.id))
  const byId = new Map()
  for (const a of answers) {
    if (!allowed.has(a?.id) || byId.has(a.id)) throw new Error("Unknown or duplicate answer ID")
    byId.set(a.id, a)
  }
  const results = rows.map(row => {
    const a = byId.get(row.id)
    const label = a?.label === row.label
    const quote = typeof a?.quote === "string" && row.source.includes(a.quote)
      && a.quote.includes(row.evidence)
    return { id: row.id, expected: row.label, received: a?.label ?? null, label, quote, pass: label && quote }
  })
  const count = key => results.filter(r => r[key]).length
  return { total: rows.length, labels: count("label"), quotes: count("quote"), passed: count("pass"), results }
}
