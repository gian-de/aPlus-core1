import { extraAbbreviations, tables } from "../data/guide.js"

const MISSING = "—"

function need(condition, message) {
  if (!condition) throw new Error(message)
}

function buildTable(spec, catalog) {
  const topic = catalog.topicById.get(spec.topic)
  need(topic, `Study guide table "${spec.id}" points at missing topic "${spec.topic}".`)
  const keys = spec.columns ?? Object.keys(topic.fields)
  for (const key of keys) {
    need(key === "full" || topic.fields[key], `Study guide table "${spec.id}": ${spec.topic} has no ${key} field.`)
  }
  need(!spec.lead || keys.includes(spec.lead), `Study guide table "${spec.id}" leads with a column it doesn't show.`)
  need(!spec.sub || topic.fields[spec.sub], `Study guide table "${spec.id}": ${spec.topic} has no ${spec.sub} field.`)

  const fieldColumns = keys.map((key) => ({ key, label: key === "full" ? "Stands for" : topic.fields[key].label }))
  const term = { key: "term", label: spec.termLabel ?? "Term" }
  const columns = spec.lead
    ? [fieldColumns.find((column) => column.key === spec.lead), term, ...fieldColumns.filter((column) => column.key !== spec.lead)]
    : [term, ...fieldColumns]

  const specKeys = [...keys.filter((key) => key !== "full"), ...(spec.sub ? [spec.sub] : [])]
  const rows = topic.cards
    .filter((card) => specKeys.some((key) => card.values[key]))
    .map((card) => ({
      id: card.id,
      sub: spec.sub ? card.values[spec.sub] ?? "" : "",
      cells: columns.map((column) => {
        if (column.key === "term") return card.term
        if (column.key === "full") return card.full ?? MISSING
        return card.values[column.key] ?? MISSING
      }),
    }))
  need(rows.length >= 2, `Study guide table "${spec.id}" has fewer than 2 rows.`)

  return { kind: "table", id: spec.id, label: spec.label, title: spec.title, note: spec.note ?? "", columns, rows }
}

export function abbreviationList(catalog, extras = extraAbbreviations) {
  const seen = new Set()
  const list = []
  for (const entry of [...catalog.cards.filter((card) => card.full), ...extras]) {
    const key = `${entry.abbr.toLowerCase()}|${entry.full.toLowerCase()}`
    if (seen.has(key)) continue
    seen.add(key)
    list.push({ abbr: entry.abbr, full: entry.full })
  }
  return list.sort(
    (a, b) => a.abbr.localeCompare(b.abbr, "en", { sensitivity: "base", numeric: true }) || a.full.localeCompare(b.full),
  )
}

function groupByLetter(list) {
  const groups = []
  for (const entry of list) {
    const first = entry.abbr[0].toUpperCase()
    const letter = /[A-Z]/.test(first) ? first : "#"
    const last = groups.at(-1)
    if (last?.letter === letter) last.entries.push(entry)
    else groups.push({ letter, entries: [entry] })
  }
  return groups
}

export function buildGuide(catalog, { specs = tables, extras = extraAbbreviations } = {}) {
  const sections = specs.map((spec) => buildTable(spec, catalog))
  const abbreviations = abbreviationList(catalog, extras)
  sections.push({
    kind: "abbr",
    id: "abbr",
    label: "Abbreviations",
    title: "Abbreviations",
    note: `${abbreviations.length} spelled out, A to Z.`,
    groups: groupByLetter(abbreviations),
  })
  return sections
}
