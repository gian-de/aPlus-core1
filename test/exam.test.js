import test from "node:test"
import assert from "node:assert/strict"
import { catalog } from "../src/game/catalog.js"
import {
  allocateByWeight,
  buildExam,
  EXAM_LENGTHS,
  examDurationSeconds,
  formatDuration,
  gradeExam,
  PASS_SCORE,
  remainingSeconds,
  SCALE_MAX,
  SCALE_MIN,
  scaledScore,
  SECONDS_PER_QUESTION,
} from "../src/game/exam.js"
import { STYLE_IDS } from "../src/game/questions.js"
import { playableCards } from "../src/game/round.js"
import { seeded } from "./helpers.js"

const WEIGHTED = [13, 23, 25, 11, 28].map((weight, index) => ({ id: index + 1, weight }))
const SPLITS = {
  30: { 1: 4, 2: 7, 3: 8, 4: 3, 5: 8 },
  60: { 1: 8, 2: 14, 3: 15, 4: 6, 5: 17 },
  90: { 1: 12, 2: 21, 3: 22, 4: 10, 5: 25 },
}
const EXAM_POOL = playableCards(catalog, {
  mode: "mc",
  difficulty: "hard",
  styles: STYLE_IDS,
  topics: "all",
})

function fakeCatalog(spec) {
  const domains = []
  const topics = []
  const cards = []
  const objectiveById = new Map()
  for (const item of spec) {
    const objective = { id: `obj-${item.id}`, title: `Objective ${item.id}`, domainId: item.id, topics: [] }
    const topic = {
      id: `topic-${item.id}`,
      title: `Topic ${item.id}`,
      nameAsk: "Which one is this?",
      domainId: item.id,
      objectiveId: objective.id,
      fields: {},
      skip: [],
      cards: [],
    }
    item.cards.forEach((label, index) => {
      topic.cards.push({
        id: `${topic.id}/card-${index}`,
        term: label,
        def: `Definition for ${label}`,
        why: "Because it is.",
        abbr: null,
        full: null,
        values: {},
        near: [],
        topicId: topic.id,
        objectiveId: objective.id,
        domainId: item.id,
      })
    })
    objective.topics.push(topic)
    domains.push({ id: item.id, title: `Domain ${item.id}`, weight: item.weight, objectives: [objective] })
    topics.push(topic)
    cards.push(...topic.cards)
    objectiveById.set(objective.id, objective)
  }
  return {
    domains,
    topics,
    cards,
    topicById: new Map(topics.map((topic) => [topic.id, topic])),
    cardById: new Map(cards.map((card) => [card.id, card])),
    objectiveById,
  }
}

function fakeQuestion(id, domainId, options, extra = {}) {
  return {
    id,
    kind: "define",
    cardId: `card-${id}`,
    topicId: "topic-1",
    domainId,
    topicTitle: "Topic",
    ask: "What is it?",
    prompt: `Prompt ${id}`,
    multi: false,
    options,
    ...extra,
  }
}

function correctIds(question) {
  return question.options.filter((option) => option.correct).map((option) => option.id)
}

function wrongId(question) {
  return question.options.find((option) => !option.correct).id
}

function findPartialMulti() {
  for (let seed = 1; seed <= 20; seed += 1) {
    for (const question of buildExam(catalog, { length: 90, rng: seeded(seed) })) {
      if (question.multi && correctIds(question).length >= 2) return question
    }
  }
  return null
}

test("exam constants match the contract", () => {
  assert.deepEqual(EXAM_LENGTHS, [30, 60, 90])
  assert.equal(PASS_SCORE, 675)
  assert.equal(SCALE_MIN, 100)
  assert.equal(SCALE_MAX, 900)
  assert.equal(SECONDS_PER_QUESTION, 60)
})

test("allocateByWeight matches the official weighted splits", () => {
  for (const length of EXAM_LENGTHS) {
    assert.deepEqual(allocateByWeight(length, WEIGHTED), SPLITS[length])
    assert.deepEqual(allocateByWeight(length, catalog.domains), SPLITS[length])
    const counts = allocateByWeight(length, catalog.domains)
    assert.deepEqual(Object.keys(counts), catalog.domains.map((domain) => domain.id))
    assert.equal(
      Object.values(counts).reduce((sum, count) => sum + count, 0),
      length,
    )
    for (const count of Object.values(counts)) assert.ok(Number.isInteger(count) && count >= 0)
  }
})

test("allocateByWeight breaks ties toward earlier domains", () => {
  const equal = [
    { id: "a", weight: 1 },
    { id: "b", weight: 1 },
    { id: "c", weight: 1 },
  ]
  assert.deepEqual(allocateByWeight(1, equal), { a: 1, b: 0, c: 0 })
  assert.deepEqual(allocateByWeight(2, equal), { a: 1, b: 1, c: 0 })
  assert.deepEqual(allocateByWeight(4, equal), { a: 2, b: 1, c: 1 })

  const weighted = [
    { id: "x", weight: 2 },
    { id: "y", weight: 1 },
    { id: "z", weight: 1 },
  ]
  // Quotas for 2 seats are 1, 0.5, 0.5: y and z tie for the last seat.
  assert.deepEqual(allocateByWeight(2, weighted), { x: 1, y: 1, z: 0 })
})

test("allocateByWeight handles invalid totals and zero weights", () => {
  const domains = [
    { id: "a", weight: 2 },
    { id: "b", weight: 1 },
  ]
  for (const total of [0, -5, NaN, undefined, null, 1.5, Infinity]) {
    assert.deepEqual(allocateByWeight(total, domains), { a: 0, b: 0 })
  }

  const zero = [
    { id: "x", weight: 0 },
    { id: "y", weight: 0 },
    { id: "z", weight: 0 },
  ]
  assert.deepEqual(allocateByWeight(5, zero), { x: 2, y: 2, z: 1 })
  assert.deepEqual(allocateByWeight(3, zero), { x: 1, y: 1, z: 1 })

  const negative = [
    { id: "x", weight: -1 },
    { id: "y", weight: -3 },
  ]
  assert.deepEqual(allocateByWeight(4, negative), { x: 2, y: 2 })
  assert.deepEqual(allocateByWeight(10, []), {})
})

test("buildExam produces hard multiple-choice exams for every length", () => {
  for (const length of EXAM_LENGTHS) {
    const questions = buildExam(catalog, { length, rng: seeded(7) })
    assert.equal(questions.length, length)

    const cardIds = questions.map((question) => question.cardId)
    assert.equal(new Set(cardIds).size, length, `duplicate cards at length ${length}`)
    assert.equal(new Set(questions.map((question) => question.id)).size, length)

    const counts = allocateByWeight(length, catalog.domains)
    for (const domain of catalog.domains) {
      const asked = questions.filter((question) => question.domainId === domain.id).length
      assert.equal(asked, counts[domain.id], `domain ${domain.id} at length ${length}`)
    }

    for (const question of questions) {
      assert.ok(["define", "name", "field", "reverse"].includes(question.kind), question.kind)
      const card = catalog.cardById.get(question.cardId)
      assert.ok(card, `unknown card ${question.cardId}`)
      assert.equal(question.domainId, card.domainId)
      assert.equal(question.topicId, card.topicId)
      assert.ok(question.topicTitle)
      assert.ok(question.ask)
      assert.ok(question.prompt)

      const ids = question.options.map((option) => option.id)
      const labels = question.options.map((option) => option.label)
      const right = question.options.filter((option) => option.correct)
      assert.equal(new Set(ids).size, ids.length, `duplicate option ids for ${question.cardId}`)
      assert.equal(new Set(labels).size, labels.length, `duplicate option labels for ${question.cardId}`)
      assert.ok(question.options.length >= 2, `too few options for ${question.cardId}`)
      assert.ok(question.options.length <= Math.max(4, right.length + 1), `too many options for ${question.cardId}`)
      assert.ok(right.length >= 1, `no right answer for ${question.cardId}`)
      if (!question.multi) assert.equal(right.length, 1, `single answer has ${right.length} right for ${question.cardId}`)
      if (question.kind === "define" || question.kind === "name") {
        assert.equal(question.options.length, 4, `expected 4 options for ${question.cardId}`)
      }
    }
  }
})

test("buildExam caps at the playable pool and covers it without repeats", () => {
  const questions = buildExam(catalog, { length: EXAM_POOL.length + 100, rng: seeded(5) })
  assert.equal(questions.length, EXAM_POOL.length)
  const asked = new Set(questions.map((question) => question.cardId))
  assert.equal(asked.size, EXAM_POOL.length)
  for (const card of EXAM_POOL) assert.ok(asked.has(card.id), `missing ${card.id}`)

  const fallback = buildExam(catalog, { rng: seeded(6) })
  assert.equal(fallback.length, 60)
  assert.equal(new Set(fallback.map((question) => question.cardId)).size, 60)
})

test("buildExam is deterministic per seed and ignores learner state", () => {
  const first = buildExam(catalog, { length: 60, rng: seeded(42) }).map((question) => question.cardId)
  const second = buildExam(catalog, { length: 60, rng: seeded(42) }).map((question) => question.cardId)
  assert.deepEqual(first, second)
  assert.equal(new Set(first).size, 60)

  const other = buildExam(catalog, { length: 60, rng: seeded(43) }).map((question) => question.cardId)
  assert.notDeepEqual(first, other)

  const known = new Set(first)
  const withState = buildExam(catalog, {
    length: 60,
    rng: seeded(42),
    known,
    trouble: known,
    isKnown: () => true,
  }).map((question) => question.cardId)
  assert.deepEqual(withState, first)

  for (const length of [0, -10, NaN, 1.5]) {
    assert.deepEqual(buildExam(catalog, { length, rng: seeded(1) }), [])
  }
})

test("buildExam tops up short domains from the rest of the pool", () => {
  const small = fakeCatalog([
    { id: "a", weight: 9, cards: ["A1"] },
    { id: "b", weight: 1, cards: ["B1", "B2", "B3", "B4", "B5", "B6"] },
  ])
  const counts = allocateByWeight(6, small.domains)
  assert.deepEqual(counts, { a: 5, b: 1 })

  const questions = buildExam(small, { length: 6, rng: seeded(3) })
  assert.equal(questions.length, 6)
  const cardIds = questions.map((question) => question.cardId)
  assert.equal(new Set(cardIds).size, 6)
  for (const cardId of cardIds) assert.ok(small.cardById.has(cardId))
  assert.equal(cardIds.filter((cardId) => cardId.startsWith("topic-a/")).length, 1)
  assert.equal(cardIds.filter((cardId) => cardId.startsWith("topic-b/")).length, 5)

  const empty = fakeCatalog([{ id: "a", weight: 1, cards: [] }])
  assert.deepEqual(buildExam(empty, { length: 30, rng: seeded(1) }), [])
})

test("gradeExam scores a known answer key on a real exam", () => {
  const questions = buildExam(catalog, { length: 30, rng: seeded(21) })
  const answers = questions.slice(0, 22).map((question, index) => {
    if (index < 10) return correctIds(question)
    if (index < 17) return [wrongId(question)]
    return []
  })
  const expectedOutcomes = questions.map((question, index) => {
    if (index < 10) return "correct"
    if (index < 17) return "wrong"
    return "skipped"
  })

  const questionsBefore = JSON.parse(JSON.stringify(questions))
  const answersBefore = JSON.parse(JSON.stringify(answers))
  const result = gradeExam(questions, answers, catalog)

  assert.equal(result.total, 30)
  assert.equal(result.correct, 10)
  assert.equal(result.wrong, 7)
  assert.equal(result.skipped, 13)
  assert.equal(result.pct, 33)
  assert.equal(result.scaled, 367)
  assert.equal(result.passed, false)
  assert.deepEqual(questions, questionsBefore)
  assert.deepEqual(answers, answersBefore)

  assert.deepEqual(
    result.byDomain.map((row) => row.id),
    catalog.domains.map((domain) => domain.id),
  )
  for (const domain of catalog.domains) {
    const row = result.byDomain.find((item) => item.id === domain.id)
    const inDomain = expectedOutcomes.filter((_, index) => questions[index].domainId === domain.id)
    const total = inDomain.length
    const correct = inDomain.filter((outcome) => outcome === "correct").length
    const wrong = inDomain.filter((outcome) => outcome === "wrong").length
    const skipped = inDomain.filter((outcome) => outcome === "skipped").length
    assert.deepEqual(row, {
      id: domain.id,
      title: domain.title,
      weight: domain.weight,
      total,
      correct,
      wrong,
      skipped,
      pct: total ? Math.round((correct / total) * 100) : 0,
    })
  }
  assert.equal(
    result.byDomain.reduce((sum, row) => sum + row.total, 0),
    result.total,
  )
  assert.equal(
    result.byDomain.reduce((sum, row) => sum + row.correct, 0),
    result.correct,
  )

  assert.equal(result.items.length, 30)
  result.items.forEach((item, index) => {
    const question = questions[index]
    assert.equal(item.question, question)
    assert.equal(item.outcome, expectedOutcomes[index])
    assert.deepEqual(
      item.correctLabels,
      question.options.filter((option) => option.correct).map((option) => option.label),
    )
    const picked = answers[index] ?? []
    assert.deepEqual(
      item.pickedLabels,
      question.options.filter((option) => picked.includes(option.id)).map((option) => option.label),
    )
  })
})

test("gradeExam passes only at the 675 scaled boundary", () => {
  const domainId = catalog.domains[0].id
  const makeExam = (count) =>
    Array.from({ length: count }, (_, index) =>
      fakeQuestion(`q${index}`, domainId, [
        { id: "o0", label: `Right ${index}`, correct: true },
        { id: "o1", label: `Wrong ${index}`, correct: false },
      ]),
    )
  const answerWith = (questions, correctCount) =>
    questions.map((_, index) => [index < correctCount ? "o0" : "o1"])

  const passing = makeExam(32)
  const passResult = gradeExam(passing, answerWith(passing, 23), catalog)
  assert.equal(passResult.correct, 23)
  assert.equal(passResult.wrong, 9)
  assert.equal(passResult.skipped, 0)
  assert.equal(passResult.pct, 72)
  assert.equal(passResult.scaled, 675)
  assert.equal(passResult.passed, true)

  const failing = makeExam(32)
  const failResult = gradeExam(failing, answerWith(failing, 22), catalog)
  assert.equal(failResult.correct, 22)
  assert.equal(failResult.wrong, 10)
  assert.equal(failResult.pct, 69)
  assert.equal(failResult.scaled, 650)
  assert.equal(failResult.passed, false)

  const withSkip = makeExam(32)
  const skipAnswers = answerWith(withSkip, 24)
  skipAnswers[10] = []
  const skipResult = gradeExam(withSkip, skipAnswers, catalog)
  assert.equal(skipResult.correct, 23)
  assert.equal(skipResult.wrong, 8)
  assert.equal(skipResult.skipped, 1)
  assert.equal(skipResult.scaled, 675)
  assert.equal(skipResult.passed, true)
})

test("gradeExam skips empty answers and marks partial multi picks wrong", () => {
  const domainId = catalog.domains[0].id
  const multi = fakeQuestion(
    "multi",
    domainId,
    [
      { id: "a", label: "Alpha", correct: false },
      { id: "b", label: "Beta", correct: true },
      { id: "c", label: "Gamma", correct: true },
      { id: "d", label: "Delta", correct: false },
    ],
    { multi: true },
  )
  const single = fakeQuestion("single", domainId, [
    { id: "x", label: "Xray", correct: false },
    { id: "y", label: "Yankee", correct: true },
    { id: "z", label: "Zulu", correct: false },
  ])

  const partial = gradeExam([multi], [["d", "b", "d"]], catalog)
  assert.equal(partial.correct, 0)
  assert.equal(partial.wrong, 1)
  assert.equal(partial.skipped, 0)
  assert.equal(partial.items[0].outcome, "wrong")
  assert.deepEqual(partial.items[0].pickedLabels, ["Beta", "Delta"])
  assert.deepEqual(partial.items[0].correctLabels, ["Beta", "Gamma"])

  const extra = gradeExam([multi], [["b", "c", "d"]], catalog)
  assert.equal(extra.items[0].outcome, "wrong")
  assert.deepEqual(extra.items[0].pickedLabels, ["Beta", "Gamma", "Delta"])

  const full = gradeExam([multi], [["c", "b"]], catalog)
  assert.equal(full.items[0].outcome, "correct")
  assert.equal(full.correct, 1)
  assert.equal(full.pct, 100)
  assert.equal(full.scaled, 900)
  assert.equal(full.passed, true)

  const mixed = gradeExam([multi, single, single, single], [["d", "b", "d"], ["z", "y"]], catalog)
  assert.equal(mixed.total, 4)
  assert.equal(mixed.correct, 0)
  assert.equal(mixed.wrong, 2)
  assert.equal(mixed.skipped, 2)
  assert.deepEqual(
    mixed.items.map((item) => item.outcome),
    ["wrong", "wrong", "skipped", "skipped"],
  )
  assert.deepEqual(mixed.items[1].pickedLabels, ["Yankee", "Zulu"])
  assert.deepEqual(mixed.items[1].correctLabels, ["Yankee"])
  assert.deepEqual(mixed.items[2].pickedLabels, [])
  assert.deepEqual(mixed.items[2].correctLabels, ["Yankee"])
  assert.equal(mixed.pct, 0)
  assert.equal(mixed.scaled, 100)
  assert.equal(mixed.passed, false)

  const real = findPartialMulti()
  assert.ok(real, "expected at least one multi question with two or more right answers")
  const right = correctIds(real)
  const partialReal = gradeExam([real], [[right[0]]], catalog)
  assert.equal(partialReal.items[0].outcome, "wrong")
  const fullReal = gradeExam([real], [right], catalog)
  assert.equal(fullReal.items[0].outcome, "correct")
  const extraReal = gradeExam([real], [[...right, wrongId(real)]], catalog)
  assert.equal(extraReal.items[0].outcome, "wrong")
})

test("gradeExam returns sensible zeros for empty exams and empty domains", () => {
  const empty = gradeExam([], [], catalog)
  assert.equal(empty.total, 0)
  assert.equal(empty.correct, 0)
  assert.equal(empty.wrong, 0)
  assert.equal(empty.skipped, 0)
  assert.equal(empty.pct, 0)
  assert.equal(empty.scaled, 100)
  assert.equal(empty.passed, false)
  assert.deepEqual(empty.items, [])
  assert.equal(empty.byDomain.length, catalog.domains.length)
  assert.deepEqual(
    empty.byDomain.map((row) => row.id),
    catalog.domains.map((domain) => domain.id),
  )
  for (const domain of catalog.domains) {
    assert.deepEqual(
      empty.byDomain.find((row) => row.id === domain.id),
      {
        id: domain.id,
        title: domain.title,
        weight: domain.weight,
        total: 0,
        correct: 0,
        wrong: 0,
        skipped: 0,
        pct: 0,
      },
    )
  }

  const missing = gradeExam(undefined, undefined, catalog)
  assert.equal(missing.total, 0)
  assert.equal(missing.scaled, 100)
  assert.deepEqual(missing.items, [])

  const firstDomain = catalog.domains[0]
  const questions = [
    fakeQuestion("one", firstDomain.id, [
      { id: "o0", label: "Yes", correct: true },
      { id: "o1", label: "No", correct: false },
    ]),
    fakeQuestion("two", firstDomain.id, [
      { id: "o0", label: "Yes", correct: true },
      { id: "o1", label: "No", correct: false },
    ]),
  ]
  const result = gradeExam(questions, [["o0"], ["o1"]], catalog)
  assert.equal(result.correct, 1)
  assert.equal(result.wrong, 1)
  assert.equal(result.pct, 50)
  const firstRow = result.byDomain[0]
  assert.equal(firstRow.id, firstDomain.id)
  assert.equal(firstRow.total, 2)
  assert.equal(firstRow.correct, 1)
  assert.equal(firstRow.wrong, 1)
  assert.equal(firstRow.skipped, 0)
  assert.equal(firstRow.pct, 50)
  for (const row of result.byDomain.slice(1)) {
    assert.equal(row.total, 0)
    assert.equal(row.pct, 0)
  }
})

test("scaledScore maps percentages onto the 100-900 scale", () => {
  assert.equal(scaledScore(0, 60), 100)
  assert.equal(scaledScore(60, 60), 900)
  assert.equal(scaledScore(23, 32), 675)
  assert.equal(scaledScore(22, 32), 650)
  assert.ok(scaledScore(22, 32) < PASS_SCORE)
  assert.equal(scaledScore(0, 0), 100)
  assert.equal(scaledScore(5, 0), 100)
  assert.equal(scaledScore(0, NaN), 100)
  assert.equal(scaledScore(NaN, 60), 100)
  assert.equal(scaledScore(0, -3), 100)
  assert.equal(scaledScore(-4, 10), 100)
  assert.equal(scaledScore(12, 10), 900)
  for (let correct = -2; correct <= 100; correct += 1) {
    for (const total of [1, 30, 60, 90]) {
      const score = scaledScore(correct, total)
      assert.ok(Number.isInteger(score), `non-integer score for ${correct}/${total}`)
      assert.ok(score >= SCALE_MIN && score <= SCALE_MAX, `out of range for ${correct}/${total}`)
    }
  }
})

test("examDurationSeconds is only set for timed exams", () => {
  assert.equal(examDurationSeconds(30, true), 1800)
  assert.equal(examDurationSeconds(60, true), 3600)
  assert.equal(examDurationSeconds(90, true), 5400)
  assert.equal(examDurationSeconds(60, false), null)
  assert.equal(examDurationSeconds(60), null)
  assert.equal(examDurationSeconds(90, false), null)
})

test("formatDuration renders zero-padded minutes and seconds", () => {
  assert.equal(formatDuration(3600), "60:00")
  assert.equal(formatDuration(59), "00:59")
  assert.equal(formatDuration(0), "00:00")
  assert.equal(formatDuration(61), "01:01")
  assert.equal(formatDuration(600), "10:00")
  assert.equal(formatDuration(3599), "59:59")
  assert.equal(formatDuration(-1), "00:00")
  assert.equal(formatDuration(NaN), "00:00")
  assert.equal(formatDuration(undefined), "00:00")
})

test("remainingSeconds rounds up and never goes negative", () => {
  assert.equal(remainingSeconds(10_000, 1_000), 9)
  assert.equal(remainingSeconds(10_000, 9_000), 1)
  assert.equal(remainingSeconds(10_000, 9_500), 1)
  assert.equal(remainingSeconds(10_000, 9_000.5), 1)
  assert.equal(remainingSeconds(10_000, 8_999), 2)
  assert.equal(remainingSeconds(1_001, 1_000), 1)
  assert.equal(remainingSeconds(10_000, 10_000), 0)
  assert.equal(remainingSeconds(10_000, 10_001), 0)
  assert.equal(remainingSeconds(1_000, 10_000), 0)
  assert.equal(remainingSeconds(0, 0), 0)

  const fakeNow = Date.now
  Date.now = () => 5_000
  try {
    assert.equal(remainingSeconds(6_500), 2)
    assert.equal(remainingSeconds(5_000), 0)
  } finally {
    Date.now = fakeNow
  }
})
