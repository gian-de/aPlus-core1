import test from "node:test"
import assert from "node:assert/strict"
import gapTopics from "../src/data/gapTopics.js"
import gapExplanations from "../src/data/why-gaps.js"
import { catalog } from "../src/game/catalog.js"
import { slug } from "../src/game/model.js"

test("gap fill adds new topics without touching the original catalog", () => {
  assert.equal(gapTopics.length, 24)
  const gapCardIds = []
  for (const entry of gapTopics) {
    assert.ok(entry.topic.id.startsWith("gap-"), entry.topic.id)
    assert.ok(entry.topic.cards.length >= 2, `${entry.topic.id} needs at least 2 cards`)
    for (const card of entry.topic.cards) gapCardIds.push(`${entry.topic.id}/${slug(card.term)}`)
  }
  assert.equal(gapCardIds.length, 118)
  assert.equal(new Set(gapCardIds).size, gapCardIds.length)
  assert.equal(Object.keys(gapExplanations).length, 118)

  const originalCards = catalog.cards.filter((card) => !card.topicId.startsWith("gap-"))
  const originalTopics = catalog.topics.filter((topic) => !topic.id.startsWith("gap-"))
  assert.equal(originalCards.length, 547)
  assert.equal(originalTopics.length, 66)
  assert.equal(catalog.cards.length, 665)
  assert.equal(catalog.topics.length, 90)

  for (const id of gapCardIds) {
    const card = catalog.cardById.get(id)
    assert.ok(card, `missing gap card ${id}`)
    assert.ok(card.why && card.why.split(/\s+/).length >= 25, `${id} needs a full explanation`)
    assert.equal(card.values && Object.keys(card.values).length, 0)
  }
  assert.ok(catalog.cardById.has("ports/ssh"))
  assert.ok(catalog.cardById.has("raid/raid-5"))
})

test("gap fill topics are attached to real objectives and every gap card is playable", () => {
  const objectiveIds = new Set(catalog.domains.flatMap((domain) => domain.objectives.map((o) => o.id)))
  for (const entry of gapTopics) {
    assert.ok(objectiveIds.has(entry.objectiveId), entry.objectiveId)
    const topic = catalog.topicById.get(entry.topic.id)
    assert.ok(topic)
    assert.equal(topic.objectiveId, entry.objectiveId)
    assert.ok(!topic.skip.includes("define") && !topic.skip.includes("name"))
  }
  const gapCards = catalog.cards.filter((card) => card.topicId.startsWith("gap-"))
  assert.equal(gapCards.length, 118)
})
