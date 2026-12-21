import { byCloseness, fill, pickOne, shuffle } from "./model.js"
import { otherValues } from "./questions.js"

let serial = 0

export function statementForms(card, topic) {
  const forms = []
  if (!topic.skip.includes("define")) forms.push({ kind: "def" })
  for (const key of Object.keys(card.values)) {
    if (otherValues(topic, key, card.values[key]).length) forms.push({ kind: "field", key })
  }
  return forms
}

function defLine(term, def) {
  return `${term} — ${def}`
}

function wrongDef(card, topic, catalog, difficulty, rng) {
  const near = difficulty === "hard" ? card.near.map((id) => catalog.cardById.get(id)) : []
  const pool = near.length ? near : topic.cards.filter((other) => other.id !== card.id)
  return pickOne(pool, rng).def
}

function wrongValue(card, topic, key, catalog, difficulty, rng) {
  const value = card.values[key]
  const pool = otherValues(topic, key, value)
  if (difficulty !== "hard") return pickOne(pool, rng)
  const near = card.near
    .map((id) => catalog.cardById.get(id).values[key])
    .filter((other) => other != null && other !== value)
  const close = byCloseness(value, shuffle(pool, rng)).slice(0, 2)
  return pickOne([...new Set([...near, ...close])], rng)
}

export function makeStatement(card, { catalog, difficulty, rng = Math.random }) {
  const topic = catalog.topicById.get(card.topicId)
  const forms = statementForms(card, topic)
  if (!forms.length) return null
  const form = pickOne(forms, rng)
  const truthful = rng() < 0.5

  let truth
  let prompt
  if (form.kind === "def") {
    truth = defLine(card.term, card.def)
    prompt = truthful ? truth : defLine(card.term, wrongDef(card, topic, catalog, difficulty, rng))
  } else {
    const field = topic.fields[form.key]
    truth = fill(field.say, { term: card.term, value: card.values[form.key] })
    const value = truthful ? card.values[form.key] : wrongValue(card, topic, form.key, catalog, difficulty, rng)
    prompt = fill(field.say, { term: card.term, value })
  }

  serial += 1
  return {
    id: `${card.id}:tf:${serial}`,
    kind: "tf",
    cardId: card.id,
    topicId: topic.id,
    domainId: topic.domainId,
    topicTitle: topic.title,
    ask: "True or false?",
    prompt,
    promptKind: "sentence",
    multi: false,
    answer: truthful,
    truth,
    options: [
      { id: "true", label: "True", correct: truthful },
      { id: "false", label: "False", correct: !truthful },
    ],
    notes: [card.id],
  }
}
