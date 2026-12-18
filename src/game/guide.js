import { abbreviations, extraAbbreviations, tables } from "../data/guide.js"
import { displayTerm } from "./model.js"

const MISSING = "—"
const CARD_COLUMNS = { full: "Stands for", def: "What it does" }

function need(condition, message) {
  if (!condition) throw new Error(message)
}

function valueOf(card, key) {
  if (key === "full") return card.full
  if (key === "def") return card.def
  return card.values[key]
}

function buildTable(spec, catalog) {
  const topic = catalog.topicById.get(spec.topic)
  need(topic, `Study guide table "${spec.id}" points at missing topic "${spec.topic}".`)
  const keys = spec.columns ?? Object.keys(topic.fields)
  for (const key of [...keys, ...(spec.sub ? [spec.sub] : [])]) {
    need(CARD_COLUMNS[key] || topic.fields[key], `Study guide table "${spec.id}": ${spec.topic} has no ${key} field.`)
  }
  need(!spec.lead || keys.includes(spec.lead), `Study guide table "${spec.id}" leads with a column it doesn't show.`)

  const fieldColumns = keys.map((key) => ({ key, label: CARD_COLUMNS[key] ?? topic.fields[key].label }))
  const term = { key: "term", label: spec.termLabel ?? "Term" }
  const columns = spec.lead
    ? [fieldColumns.find((column) => column.key === spec.lead), term, ...fieldColumns.filter((column) => column.key !== spec.lead)]
    : [term, ...fieldColumns]

  // A spelled-out name alone doesn't earn a card a row; it needs a spec value or its def.
  const rowKeys = [...keys, ...(spec.sub ? [spec.sub] : [])].filter((key) => key !== "full")
  const fullAlreadyShown = columns.some((column) => column.key === "full") || spec.sub === "full"
  const rows = topic.cards
    .filter((card) => rowKeys.some((key) => valueOf(card, key)))
    .map((card) => ({
      id: card.id,
      sub: spec.sub ? valueOf(card, spec.sub) ?? "" : "",
      cells: columns.map((column) => {
        if (column.key === "term") return fullAlreadyShown ? card.term : displayTerm(card)
        return valueOf(card, column.key) ?? MISSING
      }),
    }))
  need(rows.length >= 2, `Study guide table "${spec.id}" has fewer than 2 rows.`)

  return { kind: "table", id: spec.id, label: spec.label, title: spec.title, note: spec.note ?? "", columns, rows }
}

export function abbreviationList(catalog, { pick = abbreviations, extras = extraAbbreviations } = {}) {
  need(new Set(pick).size === pick.length, "The study guide abbreviation list has a duplicate.")
  return pick
    .map((abbr) => {
      const fulls = new Set([
        ...catalog.cards.filter((card) => card.abbr === abbr).map((card) => card.full),
        ...extras.filter((entry) => entry.abbr === abbr).map((entry) => entry.full),
      ])
      need(fulls.size, `Abbreviation "${abbr}" has no full name. Add full to its card or to extraAbbreviations.`)
      need(fulls.size === 1, `Abbreviation "${abbr}" has more than one full name: ${[...fulls].join(" / ")}.`)
      return { abbr, full: [...fulls][0] }
    })
    .sort((a, b) => a.abbr.localeCompare(b.abbr, "en", { sensitivity: "base", numeric: true }))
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

export function buildGuide(catalog, { specs = tables, pick = abbreviations, extras = extraAbbreviations } = {}) {
  const sections = specs.map((spec) => buildTable(spec, catalog))
  const list = abbreviationList(catalog, { pick, extras })
  sections.push({
    kind: "abbr",
    id: "abbr",
    label: "Abbreviations",
    title: "Abbreviations",
    note: `The ${list.length} most common, A to Z.`,
    groups: groupByLetter(list),
  })
  return sections
}
