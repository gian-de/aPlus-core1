import test from "node:test"
import assert from "node:assert/strict"
import { useDrill } from "../src/game/useDrill.js"

function question(index) {
  return {
    id: `q${index}`,
    kind: index === 2 ? "reverse" : "define",
    cardId: `card-${index}`,
    topicId: "ports",
    domainId: "core1",
    prompt: `Question ${index}`,
    multi: false,
    notes: [`card-${index}`],
    options: [
      { id: "a", label: "Right", correct: true, explanation: "Matches the card." },
      { id: "b", label: "Wrong", correct: false, explanation: "Describes another card." },
    ],
  }
}

test("useDrill logs option snapshots and picked ids for wrong, skipped and correct answers", async () => {
  const summaries = []
  const drawn = []
  let index = 0
  const drill = useDrill({
    draw: () => {
      const q = question(++index)
      drawn.push(q)
      return q
    },
    total: 3,
    celebrateMs: 0,
    onFinish: (summary) => summaries.push(summary),
    onExit: () => {},
    onKnown: () => {},
  })

  // 1) wrong answer
  drill.choose("b")
  assert.equal(drill.result.value.outcome, "wrong")
  drill.next()

  // 2) skipped ("I don't know")
  drill.dontKnow()
  assert.equal(drill.result.value.outcome, "skipped")
  drill.next()

  // 3) correct answer -> auto-advance -> finish after total reached
  const correctQuestion = drawn.at(-1)
  drill.choose("a")
  await new Promise((resolve) => setTimeout(resolve, 10))
  assert.equal(summaries.length, 1)

  // Mutating the source question afterwards must not change the saved snapshot.
  correctQuestion.options[0].label = "Mutated after answer"

  const { log } = summaries[0]
  assert.equal(log.length, 3)

  assert.equal(log[0].outcome, "wrong")
  assert.deepEqual(log[0].picked, ["Wrong"])
  assert.deepEqual(log[0].pickedIds, ["b"])
  assert.deepEqual(log[0].correct, ["Right"])
  assert.deepEqual(log[0].options, question(1).options)
  assert.equal(log[0].topicId, "ports")
  assert.equal(log[0].domainId, "core1")

  assert.equal(log[1].outcome, "skipped")
  assert.deepEqual(log[1].picked, [])
  assert.deepEqual(log[1].pickedIds, [])
  assert.deepEqual(log[1].options, question(2).options)

  assert.equal(log[2].outcome, "correct")
  assert.deepEqual(log[2].pickedIds, ["a"])
  assert.equal(log[2].options.length, 2)
  assert.equal(log[2].options[0].label, "Right", "log keeps its own copy of the options")
  assert.equal(log[2].options[0].explanation, "Matches the card.")

  for (const entry of log) {
    for (const field of ["cardId", "kind", "prompt", "topicId", "domainId"]) {
      assert.ok(field in entry, `log entry keeps ${field}`)
    }
    for (const option of entry.options) {
      assert.equal(typeof option.id, "string")
      assert.equal(typeof option.label, "string")
      assert.equal(typeof option.correct, "boolean")
      assert.equal(typeof option.explanation, "string")
    }
  }
})
