import test from "node:test"
import assert from "node:assert/strict"
import data from "../src/data/index.js"
import { buildCatalog, catalog, catalogError } from "../src/game/catalog.js"
import { wordCount } from "../src/game/model.js"

const MAX_WORDS = 14

function escape(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

test("the card data builds", () => {
  assert.equal(catalogError, null, catalogError?.message)
  assert.ok(catalog.cards.length > 300)
})

test("every miss note explains the idea without repeating the quiz line", () => {
  const missing = []
  const echoes = []
  const thin = []
  for (const card of catalog.cards) {
    if (!card.why) missing.push(card.id)
    else {
      if (card.why.includes(card.def.replace(/\.$/, ""))) echoes.push(card.id)
      if (wordCount(card.why) < 25) thin.push(`${card.id} (${wordCount(card.why)})`)
    }
  }
  assert.deepEqual(missing, [])
  assert.deepEqual(echoes, [])
  assert.deepEqual(thin, [])

  const dynamic = catalog.cardById.get("ip-basics/dynamic-ip").why
  assert.match(dynamic, /DHCP \(Dynamic Host Configuration Protocol\)/)
  assert.match(dynamic, /NAT \(Network Address Translation\)/)
  assert.doesNotMatch(dynamic, /Leased automatically by DHCP/)

  const linkLocal = catalog.cardById.get("ip-ranges/ipv6-link-local").why
  assert.match(linkLocal, /fe80::\/10/)
  assert.match(linkLocal, /::1/)
  assert.match(linkLocal, /169\.254\.0\.0\/16/)
  assert.match(linkLocal, /APIPA \(Automatic Private IP Addressing\)/)
})

test("every def stays short", () => {
  const long = catalog.cards
    .filter((card) => wordCount(card.def) > MAX_WORDS)
    .map((card) => `${card.id} (${wordCount(card.def)}): ${card.def}`)
  assert.deepEqual(long, [])
})

test("no def gives away its own term", () => {
  const leaks = catalog.cards
    .filter((card) => {
      const topic = catalog.topicById.get(card.topicId)
      if (topic.skip.includes("name")) return false
      return new RegExp(`(^|[^\\w-])${escape(card.term)}([^\\w-]|$)`, "i").test(card.def)
    })
    .map((card) => `${card.id}: ${card.def}`)
  assert.deepEqual(leaks, [])
})

test("no def repeats its spelled-out name", () => {
  const repeats = catalog.cards
    .filter((card) => card.full && card.def.toLowerCase().includes(card.full.toLowerCase()))
    .map((card) => `${card.id}: ${card.def}`)
  assert.deepEqual(repeats, [])
})

test("every spec field has at least two different values", () => {
  for (const topic of catalog.topics) {
    for (const key of Object.keys(topic.fields)) {
      const values = new Set(topic.cards.map((card) => card.values[key]).filter(Boolean))
      assert.ok(values.size >= 2, `${topic.id}.${key} has only ${values.size} value`)
    }
  }
})

test("bad data is reported with a readable message", () => {
  const broken = structuredClone(data)
  broken[0].objectives[0].topics[0].cards[0].near = ["Nope"]
  assert.throws(() => buildCatalog(broken), /lists "Nope" as near/)

  const unknownField = structuredClone(data)
  unknownField[0].objectives[0].topics[0].cards[0].port = "22"
  assert.throws(() => buildCatalog(unknownField), /has no port field/)

  const strayAbbr = structuredClone(data)
  Object.assign(strayAbbr[0].objectives[0].topics[0].cards[0], { abbr: "XYZ", full: "Nope" })
  assert.throws(() => buildCatalog(strayAbbr), /abbr "XYZ" isn't part of its term/)
})

test("topic and card counts by domain", () => {
  for (const domain of catalog.domains) {
    const topics = domain.objectives.flatMap((objective) => objective.topics)
    const cards = topics.flatMap((topic) => topic.cards)
    assert.ok(cards.length > 0)
    console.log(`  ${domain.id}. ${domain.title}: ${topics.length} topics, ${cards.length} cards`)
  }
})
