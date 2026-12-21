import { byCloseness, displayTerm, fill, pickOne, shuffle, unique } from "./model.js"

export const QUESTION_MAX = 200

export const STYLES = [
  { id: "define", label: "Term → meaning", hint: "See “SSH”, pick what it does." },
  { id: "name", label: "Meaning → term", hint: "See the description, pick the term." },
  { id: "specs", label: "Numbers and specs", hint: "Ports, speeds, pins, sizes. Both directions." },
]

export const STYLE_IDS = STYLES.map((style) => style.id)

export const NONE_ID = "none"
const NONE_LABEL = "None of the above"
const NONE_CHANCE = 0.25
const HARD_WEIGHTS = { name: 3, reverse: 3, field: 2, define: 1 }

let serial = 0
function nextId(card, kind) {
  serial += 1
  return `${card.id}:${kind}:${serial}`
}

function fieldKeys(card, topic) {
  return Object.keys(card.values).filter((key) => topic.fields[key])
}

export function otherValues(topic, key, value) {
  return unique(
    topic.cards.map((card) => card.values[key]).filter((other) => other != null && other !== value),
  )
}

function canAsk(card, topic, key) {
  return otherValues(topic, key, card.values[key]).length > 0
}

function canReverse(card, topic, key) {
  return !topic.fields[key].noReverse && canAsk(card, topic, key)
}

export function kindsFor(card, topic, { difficulty, styles = STYLE_IDS }) {
  const allow = (style) => difficulty === "hard" || styles.includes(style)
  const kinds = []
  if (allow("define") && !topic.skip.includes("define")) kinds.push("define")
  if (allow("name") && !topic.skip.includes("name")) kinds.push("name")
  if (allow("specs")) {
    const keys = fieldKeys(card, topic)
    if (keys.some((key) => canAsk(card, topic, key))) kinds.push("field")
    if (keys.some((key) => canReverse(card, topic, key))) kinds.push("reverse")
  }
  return kinds
}

function pickKind(kinds, difficulty, rng) {
  if (difficulty !== "hard") return pickOne(kinds, rng)
  const total = kinds.reduce((sum, kind) => sum + HARD_WEIGHTS[kind], 0)
  let roll = rng() * total
  for (const kind of kinds) {
    roll -= HARD_WEIGHTS[kind]
    if (roll < 0) return kind
  }
  return kinds.at(-1)
}

function nearCards(card, catalog, rng) {
  return shuffle(card.near.map((id) => catalog.cardById.get(id)), rng)
}

function rivalCards(card, catalog, difficulty, kind, rng) {
  const topic = catalog.topicById.get(card.topicId)
  const objective = catalog.objectiveById.get(card.objectiveId)
  const near = difficulty === "hard" ? nearCards(card, catalog, rng) : []
  const sameTopic = shuffle(topic.cards, rng)
  const sameObjective = shuffle(
    objective.topics
      .filter((other) => other.id !== topic.id && !other.skip.includes(kind))
      .flatMap((other) => other.cards),
    rng,
  )
  const seen = new Set([card.id])
  const ordered = []
  for (const rival of [...near, ...sameTopic, ...sameObjective]) {
    if (seen.has(rival.id)) continue
    seen.add(rival.id)
    ordered.push(rival)
  }
  return ordered
}

function assemble({ correct, wrong, choices, difficulty, allowNone, rng }) {
  const wantNone = allowNone && difficulty === "hard" && choices >= 3 && rng() < NONE_CHANCE
  if (wantNone && wrong.length >= choices - 1) {
    const noneIsAnswer = rng() < 0.5
    const listed = noneIsAnswer ? wrong.slice(0, choices - 1) : [correct, ...wrong.slice(0, choices - 2)]
    return [
      ...shuffle(listed.map((label) => ({ label, correct: !noneIsAnswer && label === correct })), rng),
      { id: NONE_ID, label: NONE_LABEL, correct: noneIsAnswer },
    ]
  }
  const listed = [correct, ...wrong.slice(0, choices - 1)]
  return shuffle(listed.map((label) => ({ label, correct: label === correct })), rng)
}

function withIds(options) {
  return options.map((option, index) => ({ id: option.id ?? `o${index}`, ...option }))
}

function defineQuestion(card, ctx) {
  const { catalog, difficulty, choices, rng } = ctx
  const wrong = unique(
    rivalCards(card, catalog, difficulty, "define", rng)
      .map((rival) => rival.def)
      .filter((def) => def !== card.def),
  )
  return {
    ask: "What is it?",
    prompt: displayTerm(card),
    promptKind: "term",
    multi: false,
    options: withIds(assemble({ correct: card.def, wrong, choices, difficulty, allowNone: true, rng })),
    notes: [card.id],
  }
}

function nameQuestion(card, ctx) {
  const { catalog, difficulty, choices, rng } = ctx
  const topic = catalog.topicById.get(card.topicId)
  const wrong = unique(
    rivalCards(card, catalog, difficulty, "name", rng)
      .map((rival) => rival.term)
      .filter((term) => term !== card.term),
  )
  return {
    ask: topic.nameAsk,
    prompt: card.def,
    promptKind: "sentence",
    multi: false,
    options: withIds(assemble({ correct: card.term, wrong, choices, difficulty, allowNone: true, rng })),
    notes: [card.id],
  }
}

function wrongValues(card, topic, key, catalog, difficulty, rng) {
  const value = card.values[key]
  const pool = shuffle(otherValues(topic, key, value), rng)
  if (difficulty !== "hard") return pool
  const near = nearCards(card, catalog, rng)
    .map((rival) => rival.values[key])
    .filter((other) => other != null && other !== value)
  return unique([...near, ...byCloseness(value, pool)])
}

function fieldQuestion(card, ctx) {
  const { catalog, difficulty, choices, rng } = ctx
  const topic = catalog.topicById.get(card.topicId)
  const key = pickOne(fieldKeys(card, topic).filter((item) => canAsk(card, topic, item)), rng)
  const field = topic.fields[key]
  const value = card.values[key]
  const wrong = wrongValues(card, topic, key, catalog, difficulty, rng)
  return {
    ask: field.ask,
    prompt: displayTerm(card),
    promptKind: "term",
    multi: false,
    options: withIds(assemble({ correct: value, wrong, choices, difficulty, allowNone: true, rng })),
    notes: [card.id],
  }
}

function reverseQuestion(card, ctx) {
  const { catalog, difficulty, choices, rng } = ctx
  const topic = catalog.topicById.get(card.topicId)
  const key = pickOne(fieldKeys(card, topic).filter((item) => canReverse(card, topic, item)), rng)
  const field = topic.fields[key]
  const value = card.values[key]
  const holders = topic.cards.filter((other) => other.values[key] === value)
  const nearIds = new Set(difficulty === "hard" ? card.near : [])
  const others = shuffle(
    topic.cards.filter((other) => other.values[key] != null && other.values[key] !== value),
    rng,
  ).sort((a, b) => Number(nearIds.has(b.id)) - Number(nearIds.has(a.id)))

  if (difficulty !== "hard") {
    const listed = [card, ...others.slice(0, choices - 1)]
    return {
      ask: "Pick one",
      prompt: fill(field.reverse, { value }),
      promptKind: "sentence",
      multi: false,
      options: withIds(shuffle(listed, rng).map((item) => ({ label: item.term, correct: item === card }))),
      notes: [card.id],
    }
  }

  const target = Math.max(choices, holders.length + 1)
  const listed = [...holders, ...others.slice(0, target - holders.length)]
  return {
    ask: "Select all that apply",
    prompt: fill(field.reverse, { value }),
    promptKind: "sentence",
    multi: true,
    options: withIds(
      shuffle(listed, rng).map((item) => ({ label: item.term, correct: item.values[key] === value })),
    ),
    notes: holders.map((item) => item.id),
  }
}

const BUILDERS = {
  define: defineQuestion,
  name: nameQuestion,
  field: fieldQuestion,
  reverse: reverseQuestion,
}

export function makeQuestion(card, { catalog, difficulty, styles, choices = 4, rng = Math.random }) {
  const topic = catalog.topicById.get(card.topicId)
  const kinds = kindsFor(card, topic, { difficulty, styles })
  if (!kinds.length) return null
  const kind = pickKind(kinds, difficulty, rng)
  const built = BUILDERS[kind](card, { catalog, difficulty, choices, rng })
  return {
    id: nextId(card, kind),
    kind,
    cardId: card.id,
    topicId: topic.id,
    domainId: topic.domainId,
    topicTitle: topic.title,
    ...built,
  }
}

export function gradeQuestion(question, pickedIds) {
  const correctIds = question.options.filter((option) => option.correct).map((option) => option.id)
  const picked = unique(pickedIds)
  const ok = picked.length === correctIds.length && picked.every((id) => correctIds.includes(id))
  return { outcome: ok ? "correct" : "wrong", picked }
}
