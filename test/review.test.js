import test from "node:test"
import assert from "node:assert/strict"
import { catalog } from "../src/game/catalog.js"
import { answerLabels, missedCardIds, missedItems, topicBreakdown } from "../src/game/review.js"
import { makeQuestion, STYLE_IDS } from "../src/game/questions.js"
import { makeStatement } from "../src/game/trivia.js"
import { seeded } from "./helpers.js"

function card(id) {
  return catalog.cardById.get(id)
}

function entry(cardId, outcome, extra = {}) {
  return { cardId, outcome, kind: "define", prompt: cardId, picked: [], ...extra }
}

function expectedRow(topicId, missed, answered) {
  const topic = catalog.topicById.get(topicId)
  const objective = catalog.objectiveById.get(topic.objectiveId)
  const domain = catalog.domains.find((item) => item.id === topic.domainId)
  return {
    domainId: domain.id,
    domainTitle: domain.title,
    topicId: topic.id,
    topicTitle: topic.title,
    objectiveTitle: objective.title,
    missed,
    answered,
    total: topic.cards.length,
  }
}

test("missedItems keeps first-miss order, dedupes, and uses the latest miss entry", () => {
  const log = [
    entry("ports/ssh", "wrong", { prompt: "ssh first" }),
    entry("tcp-ip/ip", "correct"),
    entry("nope/missing", "wrong"),
    entry("ports/ssh", "correct"),
    entry("tcp-ip/ip", "skipped", { prompt: "ip skipped" }),
    entry("laptop-parts/lithium-ion-battery", "wrong", { prompt: "battery wrong" }),
    entry("ports/ftp", "correct"),
    entry("ports/ssh", "skipped", { prompt: "ssh latest" }),
  ]
  const items = missedItems(log, catalog)
  assert.deepEqual(
    items.map(({ card }) => card.id),
    ["ports/ssh", "tcp-ip/ip", "laptop-parts/lithium-ion-battery"],
  )
  assert.equal(items[0].card, card("ports/ssh"))
  assert.equal(items[0].entry.prompt, "ssh latest")
  assert.equal(items[0].entry.outcome, "skipped")
  assert.equal(items[1].entry.prompt, "ip skipped")
  assert.equal(items[2].card, card("laptop-parts/lithium-ion-battery"))
  assert.equal(items[2].entry.prompt, "battery wrong")
  assert.ok(!items.some(({ card }) => card.id === "ports/ftp"))
})

test("missedItems returns nothing for correct-only, empty, or non-array logs", () => {
  assert.deepEqual(missedItems([entry("ports/ssh", "correct")], catalog), [])
  assert.deepEqual(missedItems([entry("nope/missing", "wrong")], catalog), [])
  assert.deepEqual(missedItems([], catalog), [])
  assert.deepEqual(missedItems(null, catalog), [])
  assert.deepEqual(missedItems(undefined, catalog), [])
  assert.deepEqual(missedItems("not a log", catalog), [])
  assert.deepEqual(missedItems({}, catalog), [])
})

test("missedCardIds mirrors missedItems order", () => {
  const log = [
    entry("ports/ftp", "skipped"),
    entry("ports/ssh", "correct"),
    entry("ports/ftp", "correct"),
    entry("tcp-ip/ip", "wrong"),
    entry("ports/ssh", "wrong"),
  ]
  assert.deepEqual(missedCardIds(log, catalog), ["ports/ftp", "tcp-ip/ip", "ports/ssh"])
  assert.deepEqual(missedCardIds(null, catalog), [])
})

test("answerLabels prefers the logged correct labels", () => {
  const ssh = card("ports/ssh")
  assert.deepEqual(answerLabels({ kind: "tf", correct: ["True"], answer: false }, ssh), ["True"])
  assert.deepEqual(answerLabels({ kind: "field", correct: ["22"] }, ssh), ["22"])
  assert.deepEqual(answerLabels({ kind: "reverse", correct: ["A", "B"] }, ssh), ["A", "B"])
})

test("answerLabels falls back by kind for older entries", () => {
  const ssh = card("ports/ssh")
  assert.deepEqual(answerLabels({ kind: "define" }, ssh), [ssh.def])
  assert.deepEqual(answerLabels({ kind: "define", correct: [] }, ssh), [ssh.def])
  assert.deepEqual(answerLabels({ kind: "name" }, ssh), [ssh.term])
  assert.deepEqual(answerLabels({ kind: "name", correct: "SSH" }, ssh), [ssh.term])
  assert.deepEqual(answerLabels({ kind: "tf", answer: true }, ssh), ["True"])
  assert.deepEqual(answerLabels({ kind: "tf", answer: false }, ssh), ["False"])
  assert.deepEqual(answerLabels({ kind: "tf" }, ssh), [])
  assert.deepEqual(answerLabels({ kind: "tf", answer: "true" }, ssh), [])
  assert.deepEqual(answerLabels({ kind: "field" }, ssh), [])
  assert.deepEqual(answerLabels({ kind: "reverse" }, ssh), [])
})

test("topicBreakdown counts unique cards per topic and sorts by misses then catalog order", () => {
  const tcpCards = catalog.topicById.get("tcp-ip").cards
  const portCards = catalog.topicById.get("ports").cards
  const laptopCards = catalog.topicById.get("laptop-parts").cards
  const raidCards = catalog.topicById.get("raid").cards
  const serviceCards = catalog.topicById.get("services").cards

  const log = [
    // tcp-ip: 2 unique missed cards, 3 distinct cards seen in all.
    entry(tcpCards[0].id, "wrong"),
    entry(tcpCards[1].id, "skipped"),
    entry(tcpCards[0].id, "correct"),
    entry(tcpCards[2].id, "correct"),
    // ports: 2 unique missed cards even though the first is missed three times.
    entry(portCards[0].id, "wrong"),
    entry(portCards[0].id, "skipped"),
    entry(portCards[0].id, "wrong"),
    entry(portCards[1].id, "skipped"),
    entry(portCards[2].id, "correct"),
    // laptop-parts (domain 1) earlier in the catalog than raid (domain 3).
    entry(laptopCards[0].id, "skipped"),
    // raid: 1 missed, 2 distinct cards seen.
    entry(raidCards[0].id, "wrong"),
    entry(raidCards[1].id, "correct"),
    // services has no misses, so it gets no row.
    entry(serviceCards[0].id, "correct"),
    // Unknown cards are ignored everywhere.
    entry("nope/missing", "wrong"),
    entry("nope/missing", "skipped"),
  ]

  assert.deepEqual(topicBreakdown(log, catalog), [
    expectedRow("tcp-ip", 2, 3),
    expectedRow("ports", 2, 3),
    expectedRow("laptop-parts", 1, 1),
    expectedRow("raid", 1, 2),
  ])
})

test("topicBreakdown returns an empty list for non-array logs or no misses", () => {
  assert.deepEqual(topicBreakdown(null, catalog), [])
  assert.deepEqual(topicBreakdown(undefined, catalog), [])
  assert.deepEqual(topicBreakdown("not a log", catalog), [])
  assert.deepEqual(topicBreakdown({}, catalog), [])
  assert.deepEqual(topicBreakdown([], catalog), [])
  assert.deepEqual(
    topicBreakdown([entry("ports/ssh", "correct"), entry("nope/missing", "wrong")], catalog),
    [],
  )
})

test("real questions and statements carry topicId and domainId", () => {
  const rng = seeded(9)
  const first = catalog.cards[0]
  const question = makeQuestion(first, { catalog, difficulty: "easy", styles: STYLE_IDS, rng })
  assert.ok(question, "expected a question")
  assert.equal(question.cardId, first.id)
  assert.equal(question.topicId, first.topicId)
  assert.equal(question.domainId, first.domainId)

  const statement = makeStatement(first, { catalog, difficulty: "easy", rng })
  assert.ok(statement, "expected a statement")
  assert.equal(statement.cardId, first.id)
  assert.equal(statement.topicId, first.topicId)
  assert.equal(statement.domainId, first.domainId)
})
