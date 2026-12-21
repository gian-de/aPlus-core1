import test from "node:test"
import assert from "node:assert/strict"
import { catalog } from "../src/game/catalog.js"
import { makeQuestion, NONE_ID, STYLE_IDS } from "../src/game/questions.js"
import {
  explainDefine,
  explainField,
  explainName,
  explainOption,
  explainReverse,
  FALLBACK,
  NONE_CORRECT,
  NONE_WRONG,
  noneExplanation,
} from "../src/game/optionNotes.js"
import { seeded } from "./helpers.js"

const ROUNDS = 6
const MARKDOWN = /\*\*|`|^#|^\s*[-*]\s|\[[^\]]+\]\(/

const byDef = new Map()
const byTerm = new Map()
for (const card of catalog.cards) {
  byDef.set(card.def, [...(byDef.get(card.def) ?? []), card])
  byTerm.set(card.term, [...(byTerm.get(card.term) ?? []), card])
}
const allTerms = new Set(catalog.cards.map((card) => card.term))

function everyQuestion(difficulty, rng) {
  const out = []
  for (const card of catalog.cards) {
    for (let round = 0; round < ROUNDS; round += 1) {
      const question = makeQuestion(card, { catalog, difficulty, styles: STYLE_IDS, choices: 4, rng })
      if (question) out.push({ card, question })
    }
  }
  return out
}

function checkOptionShape({ card, question }, difficulty) {
  const labels = question.options.map((option) => option.label)
  const ids = question.options.map((option) => option.id)
  const where = `${card.id} ${question.kind}: ${question.prompt}`

  assert.equal(new Set(labels).size, labels.length, `duplicate labels for ${where}`)
  assert.equal(new Set(ids).size, ids.length, `duplicate ids for ${where}`)
  assert.ok(question.options.length >= 2, `too few options for ${where}`)
  assert.ok(question.options.some((option) => option.correct), `no right answer for ${where}`)
  if (!question.multi) {
    const right = question.options.filter((option) => option.correct)
    assert.equal(right.length, 1, `single answer has ${right.length} right for ${where}`)
  }
  if (difficulty === "easy") {
    assert.equal(question.multi, false, `easy question is multi for ${where}`)
    assert.ok(!ids.includes(NONE_ID), `easy question has none of the above for ${where}`)
  }

  for (const option of question.options) {
    assert.deepEqual(
      Object.keys(option).sort(),
      ["correct", "explanation", "id", "label"],
      `option shape for ${where}`,
    )
    assert.equal(typeof option.correct, "boolean", `correct flag for ${where}`)
    assert.equal(typeof option.explanation, "string", `explanation type for ${where}`)
    assert.ok(option.explanation.length > 0, `empty explanation for ${where} / ${option.label}`)
    assert.ok(!option.explanation.includes("\n"), `multiline explanation for ${where}`)
    assert.equal(option.explanation, option.explanation.trim(), `untrimmed explanation for ${where}`)
    assert.ok(
      option.explanation.length <= 140,
      `explanation too long (${option.explanation.length}) for ${where}: ${option.explanation}`,
    )
    assert.ok(!MARKDOWN.test(option.explanation), `markdown in explanation for ${where}: ${option.explanation}`)
    assert.ok(!option.explanation.toLowerCase().includes("professor messer"), `banned name for ${where}`)
  }
}

function checkNone(option, where) {
  assert.equal(option.explanation, option.correct ? NONE_CORRECT : NONE_WRONG, `none explanation for ${where}`)
}

function checkDefine({ card, question }) {
  const where = `${card.id} define: ${question.prompt}`
  const none = question.options.find((option) => option.id === NONE_ID)
  for (const option of question.options) {
    if (option.id === NONE_ID) {
      checkNone(option, where)
    } else if (option.correct) {
      assert.equal(option.label, card.def, where)
      assert.ok(
        option.explanation.includes(card.term),
        `define correct should include ${card.term}: ${option.explanation} (${where})`,
      )
    } else {
      assert.ok(
        option.explanation.startsWith("Describes "),
        `define wrong line: ${option.explanation} (${where})`,
      )
      const owners = byDef.get(option.label) ?? []
      assert.ok(owners.length > 0, `define wrong label has no owner: ${option.label} (${where})`)
      const named = owners.filter(
        (owner) => owner.id !== card.id && option.explanation === `Describes ${owner.term}.`,
      )
      assert.ok(named.length > 0, `define wrong explanation mismatch: ${option.explanation} (${where})`)
      assert.ok(named.every((owner) => allTerms.has(owner.term)), `define wrong names unknown term (${where})`)
      assert.ok(named.every((owner) => owner.term !== card.term), `define wrong names the card itself (${where})`)
    }
  }
  if (none?.correct) {
    assert.ok(!question.options.some((option) => option.label === card.def), `none is right but def listed (${where})`)
  }
}

function checkName({ card, question }) {
  const where = `${card.id} name: ${question.prompt}`
  const none = question.options.find((option) => option.id === NONE_ID)
  for (const option of question.options) {
    if (option.id === NONE_ID) {
      checkNone(option, where)
    } else if (option.correct) {
      assert.equal(option.label, card.term, where)
      assert.equal(option.explanation, "Matches this description.", where)
    } else {
      const matches = byTerm.get(option.label) ?? []
      assert.ok(matches.length > 0, `name wrong option is not a catalog term: ${option.label} (${where})`)
      assert.ok(
        option.explanation.startsWith(`${option.label}: `),
        `name wrong should lead with the term: ${option.explanation} (${where})`,
      )
      assert.ok(
        option.explanation.includes(option.label),
        `name wrong should contain ${option.label}: ${option.explanation} (${where})`,
      )
      assert.ok(
        matches.some((match) => option.explanation.includes(match.def)),
        `name wrong should contain a matching def: ${option.explanation} (${where})`,
      )
    }
  }
  if (none?.correct) {
    assert.ok(!question.options.some((option) => option.label === card.term), `none is right but term listed (${where})`)
  }
}

function checkField({ card, question }) {
  const topic = catalog.topicById.get(card.topicId)
  const where = `${card.id} field: ${question.prompt}`
  assert.equal(typeof question.fieldKey, "string", `field question needs fieldKey (${where})`)
  assert.ok(topic.fields[question.fieldKey], `unknown fieldKey ${question.fieldKey} (${where})`)
  const value = card.values[question.fieldKey]
  assert.ok(value != null, `card has no value for ${question.fieldKey} (${where})`)
  const none = question.options.find((option) => option.id === NONE_ID)
  const labels = question.options.map((option) => option.label)

  for (const option of question.options) {
    if (option.id === NONE_ID) {
      checkNone(option, where)
    } else if (option.correct) {
      assert.equal(option.label, value, where)
      assert.equal(option.explanation, `Correct for ${card.term}.`, where)
    } else {
      assert.ok(option.explanation.startsWith("Belongs to "), `field wrong line: ${option.explanation} (${where})`)
      assert.notEqual(option.label, value, where)
      const holders = topic.cards.filter(
        (other) => other.id !== card.id && other.values[question.fieldKey] === option.label,
      )
      assert.ok(holders.length > 0, `field wrong value has no other holder: ${option.label} (${where})`)
      const terms = holders.map((holder) => holder.term)
      const expected =
        terms.length === 1
          ? `Belongs to ${terms[0]}.`
          : terms.length === 2
            ? `Belongs to ${terms[0]} and ${terms[1]}.`
            : `Belongs to ${terms[0]}, ${terms[1]} and others.`
      assert.equal(option.explanation, expected, `field wrong should name other holders (${where})`)
      assert.ok(
        holders.some((holder) => option.explanation.includes(holder.term)),
        `field wrong should name at least one holder (${where})`,
      )
    }
  }
  if (none?.correct) assert.ok(!labels.includes(value), `none is right but field value listed (${where})`)
}

function checkReverse({ card, question }) {
  const topic = catalog.topicById.get(card.topicId)
  const where = `${card.id} reverse: ${question.prompt}`
  assert.equal(typeof question.fieldKey, "string", `reverse question needs fieldKey (${where})`)
  assert.ok(topic.fields[question.fieldKey], `unknown fieldKey ${question.fieldKey} (${where})`)
  const value = card.values[question.fieldKey]
  assert.ok(value != null, `card has no value for ${question.fieldKey} (${where})`)
  assert.ok(question.prompt.includes(value), `reverse prompt should include ${value} (${where})`)

  for (const option of question.options) {
    assert.notEqual(option.id, NONE_ID, `reverse should not offer NONE (${where})`)
    const match = topic.cards.find((other) => other.term === option.label)
    assert.ok(match, `reverse option is not a topic term: ${option.label} (${where})`)
    if (option.correct) {
      assert.equal(match.values[question.fieldKey], value, where)
      assert.equal(option.explanation, `Matches ${value}.`, where)
    } else {
      const actual = match.values[question.fieldKey]
      assert.ok(actual != null, `wrong reverse option has no value (${where})`)
      assert.notEqual(actual, value, where)
      assert.equal(option.explanation, `${match.term} uses ${actual}.`, where)
      assert.ok(option.explanation.includes(actual), `reverse wrong should mention ${actual} (${where})`)
    }
  }

  if (!question.multi) return false
  const holders = topic.cards.filter((other) => other.values[question.fieldKey] === value)
  const right = question.options.filter((option) => option.correct)
  assert.deepEqual(
    right.map((option) => option.label).sort(),
    holders.map((holder) => holder.term).sort(),
    `multi reverse should mark every holder right (${where})`,
  )
  assert.ok(right.every((option) => option.explanation === `Matches ${value}.`), where)
  return true
}

function checkQuestion(item) {
  const { question } = item
  if (question.kind === "define") checkDefine(item)
  else if (question.kind === "name") checkName(item)
  else if (question.kind === "field") checkField(item)
  else if (question.kind === "reverse") return checkReverse(item)
  else assert.fail(`unexpected kind ${question.kind}`)
  return false
}

function fixture() {
  const make = (id, term, def, spec, topicId = "t", objectiveId = "o") => ({
    id: `${topicId}/${id}`,
    term,
    def,
    values: { spec },
    topicId,
    objectiveId,
  })
  const alpha = make("a", "Alpha", "First letter", "one")
  const beta = make("b", "Beta", "Second letter", "two")
  const gamma = make("c", "Gamma", "Third letter", "two")
  const delta = make("d", "Delta", "Fourth letter", "two")
  const foreignBeta = make("b", "Beta", "Foreign second letter", "two", "other", "o2")
  const topic = { id: "t", cards: [alpha, beta, gamma, delta], fields: { spec: { key: "spec" } } }
  const otherTopic = { id: "other", cards: [foreignBeta], fields: { spec: { key: "spec" } } }
  const objective = { id: "o", topics: [topic] }
  const otherObjective = { id: "o2", topics: [otherTopic] }
  const fake = {
    cards: [foreignBeta, alpha, beta, gamma, delta],
    topicById: new Map([
      [topic.id, topic],
      [otherTopic.id, otherTopic],
    ]),
    objectiveById: new Map([
      [objective.id, objective],
      [otherObjective.id, otherObjective],
    ]),
  }
  return { alpha, beta, gamma, delta, topic, fake }
}

test("easy multiple choice options all carry concise explanations and intact flags", () => {
  const rng = seeded(101)
  const kinds = new Set()
  let total = 0
  for (const item of everyQuestion("easy", rng)) {
    checkOptionShape(item, "easy")
    checkQuestion(item)
    kinds.add(item.question.kind)
    total += 1
  }
  assert.ok(total > 0)
  assert.deepEqual([...kinds].sort(), ["define", "field", "name", "reverse"])
})

test("hard multiple choice options cover every kind, NONE options, and multi-select reverse", () => {
  const rng = seeded(202)
  const kinds = new Set()
  let total = 0
  let noneCorrect = 0
  let noneWrong = 0
  let multiReverse = 0
  for (const item of everyQuestion("hard", rng)) {
    const { card, question } = item
    checkOptionShape(item, "hard")
    if (checkQuestion(item)) multiReverse += 1
    kinds.add(question.kind)
    total += 1
    for (const option of question.options) {
      if (option.id !== NONE_ID) continue
      checkNone(option, `${card.id} ${question.kind}: ${question.prompt}`)
      if (option.correct) noneCorrect += 1
      else noneWrong += 1
    }
  }
  assert.ok(total > 0)
  assert.deepEqual([...kinds].sort(), ["define", "field", "name", "reverse"])
  assert.ok(noneCorrect > 0, "hard questions should sometimes make NONE the answer")
  assert.ok(noneWrong > 0, "hard questions should sometimes list NONE as a wrong option")
  assert.ok(multiReverse > 0, "hard reverse should include multi-select questions")
})

test("define and name helpers explain wrong options and fall back safely", () => {
  const { alpha, beta, fake } = fixture()
  assert.equal(
    explainDefine(alpha, { id: "o0", label: alpha.def, correct: true }, { catalog: fake }),
    "Matches Alpha.",
  )
  assert.equal(
    explainDefine(alpha, { id: "o1", label: beta.def, correct: false }, { catalog: fake }),
    "Describes Beta.",
  )
  assert.equal(
    explainDefine(alpha, { id: "o2", label: "Not a real definition", correct: false }, { catalog: fake }),
    FALLBACK,
  )

  assert.equal(
    explainName(alpha, { id: "o0", label: alpha.term, correct: true }, { catalog: fake }),
    "Matches this description.",
  )
  // The same term exists in a foreign topic; the same-topic card wins.
  assert.equal(
    explainName(alpha, { id: "o1", label: beta.term, correct: false }, { catalog: fake }),
    "Beta: Second letter",
  )
  assert.equal(explainName(alpha, { id: "o2", label: "Zeta", correct: false }, { catalog: fake }), FALLBACK)
})

test("field helper lists up to two other holders from the same topic", () => {
  const { alpha, beta, gamma, delta, topic, fake } = fixture()
  assert.equal(
    explainField(alpha, { id: "o0", label: "one", correct: true }, { catalog: fake, fieldKey: "spec" }),
    "Correct for Alpha.",
  )
  assert.equal(
    explainField(alpha, { id: "o1", label: "two", correct: false }, { catalog: fake, fieldKey: "spec" }),
    "Belongs to Beta, Gamma and others.",
  )
  // A holder's own card is not listed as another owner.
  assert.equal(
    explainField(beta, { id: "o1", label: "two", correct: false }, { catalog: fake, fieldKey: "spec" }),
    "Belongs to Gamma and Delta.",
  )
  assert.equal(
    explainField(alpha, { id: "o2", label: "nine", correct: false }, { catalog: fake, fieldKey: "spec" }),
    FALLBACK,
  )
  assert.equal(
    explainField(gamma, { id: "o1", label: "two", correct: false }, { catalog: fake, fieldKey: "missing" }),
    FALLBACK,
  )

  const pair = {
    ...topic,
    cards: [alpha, beta, { ...gamma, values: { spec: "four" } }, { ...delta, values: { spec: "five" } }],
  }
  const pairCatalog = { ...fake, topicById: new Map([["t", pair]]) }
  assert.equal(
    explainField(alpha, { id: "o1", label: "two", correct: false }, { catalog: pairCatalog, fieldKey: "spec" }),
    "Belongs to Beta.",
  )

  const two = { ...topic, cards: [alpha, beta, gamma, { ...delta, values: { spec: "five" } }] }
  const twoCatalog = { ...fake, topicById: new Map([["t", two]]) }
  assert.equal(
    explainField(alpha, { id: "o1", label: "two", correct: false }, { catalog: twoCatalog, fieldKey: "spec" }),
    "Belongs to Beta and Gamma.",
  )
})

test("reverse helper explains correct and wrong terms with the actual field value", () => {
  const { alpha, beta, fake } = fixture()
  assert.equal(
    explainReverse(alpha, { id: "o0", label: alpha.term, correct: true }, { catalog: fake, fieldKey: "spec" }),
    "Matches one.",
  )
  assert.equal(
    explainReverse(alpha, { id: "o1", label: beta.term, correct: false }, { catalog: fake, fieldKey: "spec" }),
    "Beta uses two.",
  )
  assert.equal(
    explainReverse(alpha, { id: "o2", label: "Zeta", correct: false }, { catalog: fake, fieldKey: "spec" }),
    FALLBACK,
  )
})

test("NONE options use the exact lines whether right or wrong in every kind", () => {
  const { alpha, fake } = fixture()
  assert.equal(noneExplanation(true), "None of the other choices fit.")
  assert.equal(noneExplanation(false), "The correct answer is listed among the choices.")
  for (const kind of ["define", "name", "field", "reverse"]) {
    for (const correct of [true, false]) {
      const option = { id: NONE_ID, label: "None of the above", correct }
      const line = explainOption({ card: alpha, kind, option, catalog: fake, fieldKey: "spec" })
      assert.equal(line, correct ? NONE_CORRECT : NONE_WRONG, `${kind} NONE correct=${correct}`)
    }
  }
})

test("explanations are clipped to the hard length cap", () => {
  const longTerm = "Very Long Term Name ".repeat(8).trim()
  const longDef = "A definition that keeps going and going to force the explanation past the cap. ".repeat(2).trim()
  const anchor = {
    id: "t/anchor",
    term: "Anchor",
    def: "Starting point",
    values: {},
    topicId: "t",
    objectiveId: "o",
  }
  const loud = {
    id: "t/loud",
    term: longTerm,
    def: longDef,
    values: {},
    topicId: "t",
    objectiveId: "o",
  }
  const topic = { id: "t", cards: [anchor, loud], fields: {} }
  const objective = { id: "o", topics: [topic] }
  const fake = {
    cards: [anchor, loud],
    topicById: new Map([[topic.id, topic]]),
    objectiveById: new Map([[objective.id, objective]]),
  }
  const line = explainName(anchor, { id: "o0", label: longTerm, correct: false }, { catalog: fake })
  assert.ok(line.length <= 140, `length ${line.length}`)
  assert.ok(line.endsWith("..."))
})
