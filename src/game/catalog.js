import data from "../data/index.js"
import explanations from "../data/why.js"
import gapExplanations from "../data/why-gaps.js"
import { slug } from "./model.js"

const allExplanations = { ...explanations, ...gapExplanations }

const CARD_KEYS = new Set(["id", "term", "def", "why", "near", "full", "abbr"])
const SKIPPABLE = new Set(["define", "name"])

function need(condition, message) {
  if (!condition) throw new Error(message)
}

function buildFields(topic) {
  const fields = {}
  for (const [key, field] of Object.entries(topic.fields ?? {})) {
    need(field.label?.trim(), `${topic.id} field "${key}" needs a label.`)
    need(field.ask?.trim(), `${topic.id} field "${key}" needs an ask line.`)
    need(field.say?.includes("{value}"), `${topic.id} field "${key}" say line needs {value}.`)
    if (!field.noReverse) {
      need(field.reverse?.includes("{value}"), `${topic.id} field "${key}" reverse line needs {value}.`)
    }
    fields[key] = { key, noReverse: false, ...field }
  }
  return fields
}

function buildTopic(raw, objective, domain, seenTopics, cardById) {
  need(raw.id?.trim(), `A topic in ${objective.id} has no id.`)
  need(!seenTopics.has(raw.id), `Topic id "${raw.id}" is used twice.`)
  seenTopics.add(raw.id)
  need(raw.title?.trim(), `Topic ${raw.id} needs a title.`)
  need(Array.isArray(raw.cards) && raw.cards.length >= 2, `Topic ${raw.id} needs at least 2 cards.`)

  const skip = raw.skip ?? []
  for (const kind of skip) need(SKIPPABLE.has(kind), `Topic ${raw.id} can only skip define or name.`)

  const topic = {
    id: raw.id,
    title: raw.title,
    nameAsk: raw.nameAsk || "Which one is this?",
    domainId: domain.id,
    objectiveId: objective.id,
    fields: buildFields(raw),
    skip,
    cards: [],
  }

  const terms = new Set()
  const defs = new Set()
  for (const rawCard of raw.cards) {
    need(rawCard.term?.trim(), `A card in ${raw.id} has no term.`)
    need(rawCard.def?.trim(), `${raw.id} / ${rawCard.term} needs a def.`)
    need(!terms.has(rawCard.term), `${raw.id} has the term "${rawCard.term}" twice.`)
    need(!defs.has(rawCard.def), `${raw.id} has the same def twice: "${rawCard.def}"`)
    terms.add(rawCard.term)
    defs.add(rawCard.def)

    const id = `${raw.id}/${rawCard.id || slug(rawCard.term)}`
    need(!cardById.has(id), `Card id "${id}" is used twice.`)
    need(allExplanations[id]?.trim(), `${id} needs a longer explanation in src/data/why.js.`)
    need(!rawCard.abbr || rawCard.full, `${id} has an abbr but no full name.`)
    need(!rawCard.abbr || rawCard.term.includes(rawCard.abbr), `${id} abbr "${rawCard.abbr}" isn't part of its term.`)

    const values = {}
    for (const [key, value] of Object.entries(rawCard)) {
      if (CARD_KEYS.has(key)) continue
      need(topic.fields[key], `${id} has "${key}" but ${raw.id} has no ${key} field.`)
      need(String(value).trim(), `${id} has an empty ${key}.`)
      values[key] = String(value)
    }

    const card = {
      id,
      term: rawCard.term,
      def: rawCard.def,
      why: allExplanations[id] || rawCard.why?.trim() || "",
      abbr: rawCard.full ? rawCard.abbr || rawCard.term : null,
      full: rawCard.full || null,
      values,
      nearTerms: rawCard.near ?? [],
      near: [],
      topicId: topic.id,
      objectiveId: objective.id,
      domainId: domain.id,
    }
    cardById.set(id, card)
    topic.cards.push(card)
  }

  for (const card of topic.cards) {
    card.near = card.nearTerms.map((term) => {
      const match = topic.cards.find((other) => other.term === term)
      need(match, `${card.id} lists "${term}" as near, but ${topic.id} has no such term.`)
      need(match !== card, `${card.id} lists itself as near.`)
      return match.id
    })
    delete card.nearTerms
  }

  return topic
}

export function buildCatalog(domainList) {
  need(Array.isArray(domainList) && domainList.length, "The card data needs at least one domain.")
  const seenTopics = new Set()
  const cardById = new Map()
  const topicById = new Map()
  const objectiveById = new Map()
  const domains = []

  for (const rawDomain of domainList) {
    need(rawDomain.id && rawDomain.title, "Every domain needs an id and title.")
    need(rawDomain.objectives?.length, `Domain ${rawDomain.id} needs objectives.`)
    const domain = { id: rawDomain.id, title: rawDomain.title, weight: rawDomain.weight ?? 0, objectives: [] }
    for (const rawObjective of rawDomain.objectives) {
      need(rawObjective.id && rawObjective.title, `An objective in domain ${domain.id} needs an id and title.`)
      need(rawObjective.topics?.length, `Objective ${rawObjective.id} needs topics.`)
      const objective = { id: rawObjective.id, title: rawObjective.title, domainId: domain.id, topics: [] }
      for (const rawTopic of rawObjective.topics) {
        const topic = buildTopic(rawTopic, objective, domain, seenTopics, cardById)
        topicById.set(topic.id, topic)
        objective.topics.push(topic)
      }
      objectiveById.set(objective.id, objective)
      domain.objectives.push(objective)
    }
    domains.push(domain)
  }

  const topics = [...topicById.values()]
  const cards = [...cardById.values()]
  return { domains, topics, cards, topicById, cardById, objectiveById }
}

export function topicIdsFor(node) {
  if (node.cards) return [node.id]
  if (node.topics) return node.topics.map((topic) => topic.id)
  return node.objectives.flatMap((objective) => objective.topics.map((topic) => topic.id))
}

let built = null
let failure = null
try {
  built = buildCatalog(data)
} catch (error) {
  failure = error
}

export const catalog = built
export const catalogError = failure
