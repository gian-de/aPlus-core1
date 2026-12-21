export const NONE_ID = "none"
export const NONE_CORRECT = "None of the other choices fit."
export const NONE_WRONG = "The correct answer is listed among the choices."
export const FALLBACK = "Not the best match."

const MAX_LENGTH = 140

function clip(text) {
  const line = String(text).replace(/\s+/g, " ").trim()
  if (line.length <= MAX_LENGTH) return line
  return `${line.slice(0, MAX_LENGTH - 3).trimEnd()}...`
}

function scopeOrder(card, catalog) {
  const topic = catalog.topicById.get(card.topicId)
  const objective = catalog.objectiveById.get(card.objectiveId)
  const sameTopic = topic?.cards ?? []
  const sameObjective = objective?.topics.flatMap((item) => item.cards) ?? []
  return [...sameTopic, ...sameObjective, ...catalog.cards]
}

function findCard(card, catalog, matches) {
  return scopeOrder(card, catalog).find(matches) ?? null
}

export function noneExplanation(correct) {
  return correct ? NONE_CORRECT : NONE_WRONG
}

export function explainDefine(card, option, { catalog }) {
  if (option.correct) return clip(`Matches ${card.term}.`)
  const owner = findCard(card, catalog, (other) => other.def === option.label)
  return owner ? clip(`Describes ${owner.term}.`) : FALLBACK
}

export function explainName(card, option, { catalog }) {
  if (option.correct) return "Matches this description."
  const match = findCard(card, catalog, (other) => other.term === option.label)
  return match ? clip(`${option.label}: ${match.def}`) : FALLBACK
}

export function explainField(card, option, { catalog, fieldKey }) {
  if (option.correct) return clip(`Correct for ${card.term}.`)
  const topic = catalog.topicById.get(card.topicId)
  const holders = (topic?.cards ?? []).filter(
    (other) => other.id !== card.id && other.values[fieldKey] === option.label,
  )
  if (!holders.length) return FALLBACK
  const terms = holders.map((other) => other.term)
  if (terms.length === 1) return clip(`Belongs to ${terms[0]}.`)
  if (terms.length === 2) return clip(`Belongs to ${terms[0]} and ${terms[1]}.`)
  return clip(`Belongs to ${terms[0]}, ${terms[1]} and others.`)
}

export function explainReverse(card, option, { catalog, fieldKey }) {
  const value = card.values[fieldKey]
  if (option.correct) return clip(`Matches ${value}.`)
  const topic = catalog.topicById.get(card.topicId)
  const other = (topic?.cards ?? []).find((item) => item.term === option.label)
  if (!other || other.values[fieldKey] == null) return FALLBACK
  return clip(`${other.term} uses ${other.values[fieldKey]}.`)
}

const EXPLAINERS = {
  define: explainDefine,
  name: explainName,
  field: explainField,
  reverse: explainReverse,
}

export function explainOption({ card, kind, option, catalog, fieldKey }) {
  if (option.id === NONE_ID) return noneExplanation(option.correct)
  const explain = EXPLAINERS[kind]
  if (!explain) return FALLBACK
  return explain(card, option, { catalog, fieldKey })
}
