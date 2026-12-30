import { abbrEntries, abbrTopics } from "../data/abbr.js"
import { fakeExpansionPools } from "./abbrFakes.js"
import { catalog } from "./catalog.js"
import { abbreviationList } from "./guide.js"
import { slug } from "./model.js"

const TOPIC_IDS = new Set(abbrTopics.map((topic) => topic.id))
const NETWORK_TOPIC = "network-hardware"
const SPEC_TOPIC = "everything-else"

function need(condition, message) {
  if (!condition) throw new Error(message)
}

function buildAbbrCards(guideList) {
  const fullByAbbr = new Map(guideList.map((entry) => [entry.abbr, entry.full]))
  const seen = new Set()
  const cards = abbrEntries.map((entry) => {
    need(entry.abbr?.trim(), "Abbreviation quiz: an entry has no abbr.")
    need(!seen.has(entry.abbr), `Abbreviation quiz: "${entry.abbr}" is listed twice.`)
    seen.add(entry.abbr)
    need(TOPIC_IDS.has(entry.topic), `Abbreviation quiz: "${entry.abbr}" has unknown topic "${entry.topic}".`)
    need(entry.meaning?.trim(), `Abbreviation quiz: "${entry.abbr}" needs a meaning.`)
    need(
      fullByAbbr.has(entry.abbr),
      `Abbreviation quiz: "${entry.abbr}" is not in the study guide abbreviation list.`,
    )
    return {
      id: `abbr/${slug(entry.abbr)}`,
      kind: "abbr",
      topicId: entry.topic,
      term: entry.abbr,
      abbr: entry.abbr,
      full: fullByAbbr.get(entry.abbr),
      def: entry.meaning.trim(),
    }
  })
  for (const { abbr } of guideList) {
    need(seen.has(abbr), `Abbreviation quiz: study guide abbreviation "${abbr}" has no meaning entry yet.`)
  }
  return cards
}

function buildPortCards() {
  const topic = catalog.topicById.get("ports")
  need(topic, "Abbreviation quiz: the catalog needs the ports topic.")
  return topic.cards.map((card) => {
    need(card.values.port, `Abbreviation quiz: ${card.id} needs a port number.`)
    return {
      id: `port/${slug(card.term)}`,
      kind: "port",
      topicId: NETWORK_TOPIC,
      term: card.term,
      protocol: card.term,
      port: card.values.port,
      full: card.full ?? card.term,
      def: card.def,
    }
  })
}

function buildSpecCards() {
  const cards = []
  const wifi = catalog.topicById.get("wifi-standards")
  need(wifi, "Abbreviation quiz: the catalog needs the wifi-standards topic.")
  for (const card of wifi.cards) {
    need(card.values.band && card.values.speed, `Abbreviation quiz: ${card.id} needs band and speed.`)
    const values = { band: card.values.band, speed: card.values.speed }
    if (card.values.gen) values.gen = card.values.gen
    cards.push({
      id: `spec/wifi-${slug(card.term)}`,
      kind: "spec",
      group: "wifi",
      topicId: SPEC_TOPIC,
      term: card.term,
      values,
      def: card.def,
    })
  }
  const poe = catalog.topicById.get("poe")
  need(poe, "Abbreviation quiz: the catalog needs the poe topic.")
  for (const card of poe.cards) {
    if (!card.values.power) continue
    cards.push({
      id: `spec/poe-${slug(card.term)}`,
      kind: "spec",
      group: "poe",
      topicId: SPEC_TOPIC,
      term: card.term,
      values: { power: card.values.power },
      def: card.def,
    })
  }
  const cat = catalog.topicById.get("cat-cables")
  need(cat, "Abbreviation quiz: the catalog needs the cat-cables topic.")
  for (const card of cat.cards) {
    need(card.values.speed && card.values.distance, `Abbreviation quiz: ${card.id} needs speed and distance.`)
    cards.push({
      id: `spec/cat-${slug(card.term)}`,
      kind: "spec",
      group: "cat",
      topicId: SPEC_TOPIC,
      term: card.term,
      values: { speed: card.values.speed, distance: card.values.distance },
      def: card.def,
    })
  }
  return cards
}

function buildAbbrBank() {
  const guideList = abbreviationList(catalog)
  const cards = [...buildAbbrCards(guideList), ...buildPortCards(), ...buildSpecCards()]
  // Fake expansions that keep the real expansion's initials, e.g. DNS → "Domain Name Server".
  const realFulls = new Set(
    cards.filter((card) => card.kind === "abbr").map((card) => card.full.toLowerCase()),
  )
  for (const card of cards) {
    if (card.kind !== "abbr") continue
    card.fakes = fakeExpansionPools(card.full, realFulls)
  }
  const cardById = new Map()
  for (const card of cards) {
    need(!cardById.has(card.id), `Abbreviation quiz: card id "${card.id}" is used twice.`)
    cardById.set(card.id, card)
  }
  const topics = abbrTopics.map((topic) => ({
    ...topic,
    cards: cards.filter((card) => card.topicId === topic.id),
  }))
  const topicById = new Map(topics.map((topic) => [topic.id, topic]))
  const groups = new Map()
  for (const card of cards) {
    if (card.kind !== "spec") continue
    if (!groups.has(card.group)) groups.set(card.group, [])
    groups.get(card.group).push(card)
  }
  return { topics, cards, cardById, topicById, groups }
}

let built = null
let failure = null
try {
  built = buildAbbrBank()
} catch (error) {
  failure = error
}

export const abbrBank = built
export const abbrBankError = failure
export const ABBR_TOPIC_IDS = abbrTopics.map((topic) => topic.id)
