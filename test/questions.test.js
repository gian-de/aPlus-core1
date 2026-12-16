import test from "node:test"
import assert from "node:assert/strict"
import { catalog } from "../src/game/catalog.js"
import { gradeQuestion, makeQuestion, NONE_ID, STYLE_IDS } from "../src/game/questions.js"
import { makeStatement } from "../src/game/trivia.js"
import { createDealer, playableCards } from "../src/game/round.js"
import { seeded } from "./helpers.js"

const ROUNDS = 12

function everyQuestion(difficulty, styles, choices, rng) {
  const out = []
  for (const card of catalog.cards) {
    for (let round = 0; round < ROUNDS; round += 1) {
      const question = makeQuestion(card, { catalog, difficulty, styles, choices, rng })
      if (question) out.push({ card, question })
    }
  }
  return out
}

function checkShape({ card, question }, { difficulty, choices }) {
  const labels = question.options.map((option) => option.label)
  const ids = question.options.map((option) => option.id)
  const correct = question.options.filter((option) => option.correct)
  const where = `${card.id} ${question.kind}: ${question.prompt}`

  assert.equal(new Set(labels).size, labels.length, `duplicate options for ${where}`)
  assert.equal(new Set(ids).size, ids.length, `duplicate ids for ${where}`)
  assert.ok(question.options.length >= 2, `too few options for ${where}`)
  assert.ok(correct.length >= 1, `no right answer for ${where}`)
  if (!question.multi) assert.equal(correct.length, 1, `single answer has ${correct.length} right for ${where}`)
  assert.ok(question.options.length <= Math.max(choices, correct.length + 1), `too many options for ${where}`)
  if (difficulty === "easy") {
    assert.equal(question.multi, false, `easy question is multi: ${where}`)
    assert.ok(!ids.includes(NONE_ID), `easy question has none of the above: ${where}`)
  }

  const none = question.options.find((option) => option.id === NONE_ID)
  if (question.kind === "define" && !none?.correct) {
    assert.equal(correct[0].label, card.def, where)
  }
  if (question.kind === "name" && !none?.correct) {
    assert.equal(correct[0].label, card.term, where)
  }
  if (none?.correct) {
    const truth = question.kind === "define" ? card.def : question.kind === "name" ? card.term : null
    if (truth) assert.ok(!labels.includes(truth), `none is right but the answer is listed: ${where}`)
  }
}

test("easy multiple choice is single-answer and well formed", () => {
  const rng = seeded(7)
  for (const choices of [2, 4, 6]) {
    for (const item of everyQuestion("easy", STYLE_IDS, choices, rng)) {
      checkShape(item, { difficulty: "easy", choices })
    }
  }
})

test("hard multiple choice is well formed and uses every question kind", () => {
  const rng = seeded(11)
  const kinds = new Set()
  let multi = 0
  let none = 0
  for (const item of everyQuestion("hard", STYLE_IDS, 4, rng)) {
    checkShape(item, { difficulty: "hard", choices: 4 })
    kinds.add(item.question.kind)
    if (item.question.multi) multi += 1
    if (item.question.options.some((option) => option.id === NONE_ID)) none += 1
  }
  assert.deepEqual([...kinds].sort(), ["define", "field", "name", "reverse"])
  assert.ok(multi > 0)
  assert.ok(none > 0)
})

test("hard reverse questions mark every matching card as right", () => {
  const rng = seeded(3)
  const cat6 = catalog.cards.find((card) => card.term === "Cat 6")
  let checked = 0
  for (let round = 0; round < 200; round += 1) {
    const question = makeQuestion(cat6, { catalog, difficulty: "hard", styles: STYLE_IDS, choices: 4, rng })
    if (question.kind !== "reverse" || !question.prompt.includes("10 Gbps")) continue
    const right = question.options.filter((option) => option.correct).map((option) => option.label).sort()
    assert.deepEqual(right, ["Cat 6", "Cat 6a", "Cat 7"])
    checked += 1
  }
  assert.ok(checked > 0)
})

test("easy styles limit the question kinds", () => {
  const rng = seeded(5)
  const onlySpecs = everyQuestion("easy", ["specs"], 4, rng)
  assert.ok(onlySpecs.length > 0)
  assert.ok(onlySpecs.every(({ question }) => question.kind === "field" || question.kind === "reverse"))

  const onlyNames = everyQuestion("easy", ["name"], 4, rng)
  assert.ok(onlyNames.every(({ question }) => question.kind === "name"))
  assert.ok(!onlyNames.some(({ card }) => card.topicId === "t568"))
})

test("true or false statements match their answer", () => {
  const rng = seeded(9)
  for (const difficulty of ["easy", "hard"]) {
    let trues = 0
    let falses = 0
    for (const card of catalog.cards) {
      for (let round = 0; round < ROUNDS; round += 1) {
        const statement = makeStatement(card, { catalog, difficulty, rng })
        assert.ok(statement, `${card.id} has no statement`)
        if (statement.answer) {
          trues += 1
          assert.equal(statement.prompt, statement.truth)
        } else {
          falses += 1
          assert.notEqual(statement.prompt, statement.truth, `${card.id} false statement equals the truth`)
        }
        assert.equal(statement.options.filter((option) => option.correct).length, 1)
      }
    }
    assert.ok(trues > 0 && falses > 0)
  }
})

test("grading needs every right answer and nothing else", () => {
  const question = {
    options: [
      { id: "a", correct: true },
      { id: "b", correct: true },
      { id: "c", correct: false },
    ],
  }
  assert.equal(gradeQuestion(question, ["a", "b"]).outcome, "correct")
  assert.equal(gradeQuestion(question, ["b", "a"]).outcome, "correct")
  assert.equal(gradeQuestion(question, ["a"]).outcome, "wrong")
  assert.equal(gradeQuestion(question, ["a", "b", "c"]).outcome, "wrong")
})

test("the dealer covers every card before repeating and skips known cards", () => {
  const cards = playableCards(catalog, { mode: "mc", difficulty: "easy", styles: STYLE_IDS, topics: ["ports"] })
  assert.equal(cards.length, 16)

  const dealer = createDealer(cards, { rng: seeded(1) })
  const firstPass = Array.from({ length: cards.length }, () => dealer.next().id)
  assert.equal(new Set(firstPass).size, cards.length)

  const known = new Set(cards.slice(0, 10).map((card) => card.id))
  const filtered = createDealer(cards, { rng: seeded(2), isKnown: (id) => known.has(id) })
  const dealt = Array.from({ length: 12 }, () => filtered.next().id)
  assert.ok(dealt.every((id) => !known.has(id)))
  assert.equal(filtered.remaining(), 6)

  const allKnown = createDealer(cards, { isKnown: () => true })
  assert.equal(allKnown.next(), null)
})

test("topic filters limit the playable cards", () => {
  const all = playableCards(catalog, { mode: "tf", difficulty: "easy", topics: "all" })
  assert.equal(all.length, catalog.cards.length)
  const raid = playableCards(catalog, { mode: "tf", difficulty: "hard", topics: ["raid"] })
  assert.deepEqual(
    raid.map((card) => card.term),
    ["RAID 0", "RAID 1", "RAID 5", "RAID 6", "RAID 10 (1+0)", "Hot spare"],
  )
})
