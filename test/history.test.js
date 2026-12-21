import test from "node:test"
import assert from "node:assert/strict"
import {
  MAX_ENTRIES,
  drillEntry,
  examEntry,
  normalizeEntry,
  overallStats,
  topicStats,
  useHistory,
} from "../src/game/history.js"
import { catalog } from "../src/game/catalog.js"

const ENTRY_KEYS = [
  "answered",
  "correct",
  "date",
  "difficulty",
  "endedEarly",
  "id",
  "kind",
  "mode",
  "pct",
  "results",
  "skipped",
  "total",
  "wrong",
]

function fakeStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  }
}

test("drillEntry builds a compact entry from a finished drill", () => {
  const now = new Date("2026-12-20T15:04:05.000Z")
  const summary = {
    correct: 2,
    wrong: 1,
    skipped: 1,
    answered: 4,
    total: 5,
    endedEarly: true,
    bestCombo: 3,
    log: [
      { cardId: "ports/ftp", outcome: "correct", prompt: "x", picked: ["A"], correct: ["A"] },
      { cardId: "ports/ssh", outcome: "wrong", prompt: "y", picked: ["B"], correct: ["A"] },
      { cardId: "ports/telnet", outcome: "correct", picked: ["C"], correct: ["C"] },
      { cardId: "ports/dns", outcome: "skipped", picked: [], correct: ["D"] },
    ],
  }
  const entry = drillEntry(summary, { mode: "mc", difficulty: "easy", total: 10 }, now)

  assert.deepEqual(Object.keys(entry).sort(), ENTRY_KEYS)
  assert.equal(typeof entry.id, "string")
  assert.ok(entry.id.length > 0)
  assert.equal(entry.date, "2026-12-20T15:04:05.000Z")
  assert.equal(entry.kind, "drill")
  assert.equal(entry.mode, "mc")
  assert.equal(entry.difficulty, "easy")
  assert.equal(entry.correct, 2)
  assert.equal(entry.wrong, 1)
  assert.equal(entry.skipped, 1)
  assert.equal(entry.answered, 4)
  assert.equal(entry.total, 5)
  assert.equal(entry.pct, 50)
  assert.equal(entry.endedEarly, true)
  assert.deepEqual(entry.results, [
    { cardId: "ports/ftp", outcome: "correct" },
    { cardId: "ports/ssh", outcome: "wrong" },
    { cardId: "ports/telnet", outcome: "correct" },
    { cardId: "ports/dns", outcome: "skipped" },
  ])
})

test("drillEntry falls back to summed answered, keeps endless total null, and rounds pct", () => {
  const now = new Date("2026-12-20T15:04:05.000Z")
  const entry = drillEntry({ correct: 1, wrong: 2, skipped: 1, total: null, log: [] }, { total: null }, now)

  assert.equal(entry.answered, 4)
  assert.equal(entry.pct, 25)
  assert.equal(entry.total, null)
  assert.equal(entry.endedEarly, false)
  assert.deepEqual(entry.results, [])

  const fromRound = drillEntry(
    { correct: 3, wrong: 0, skipped: 0 },
    { mode: "mc", difficulty: "hard", total: 10 },
    now,
  )
  assert.equal(fromRound.answered, 3)
  assert.equal(fromRound.total, 10)
  assert.equal(fromRound.pct, 100)
  assert.equal(fromRound.difficulty, "hard")

  for (const answered of [undefined, null, "nope", -5, Number.NaN, "", true, {}]) {
    const fallback = drillEntry({ correct: 1, wrong: 1, skipped: 1, answered, log: [] }, {}, now)
    assert.equal(fallback.answered, 3, `answered ${String(answered)}`)
  }

  const badTotal = drillEntry({ correct: 1, wrong: 0, skipped: 0, total: -3 }, { total: 2.5 }, now)
  assert.equal(badTotal.total, null)
  assert.equal(badTotal.pct, 100)
})

test("drillEntry preserves tf mode, sanitizes counts, and assigns unique ids", () => {
  const now = new Date("2026-12-20T15:04:05.000Z")
  const entry = drillEntry(
    { correct: -2, wrong: 1.9, skipped: 2.7, log: [] },
    { mode: "tf", difficulty: "hard" },
    now,
  )

  assert.equal(entry.mode, "tf")
  assert.equal(entry.difficulty, "hard")
  assert.equal(entry.correct, 0)
  assert.equal(entry.wrong, 1)
  assert.equal(entry.skipped, 2)
  assert.equal(entry.answered, 3)
  assert.equal(entry.pct, 0)

  const fallback = drillEntry(
    { correct: 1, wrong: 2, skipped: 0 },
    { mode: "weird", difficulty: "insane" },
    now,
  )
  assert.equal(fallback.mode, "mc")
  assert.equal(fallback.difficulty, "easy")
  assert.equal(fallback.pct, 33)

  const first = drillEntry({}, {}, now)
  const second = drillEntry({}, {}, now)
  assert.notEqual(first.id, second.id)
})

test("drillEntry handles missing summaries and filters junk log rows", () => {
  const now = new Date("2026-12-20T15:04:05.000Z")
  for (const summary of [undefined, null, {}, "nope"]) {
    const entry = drillEntry(summary, undefined, now)
    assert.deepEqual(Object.keys(entry).sort(), ENTRY_KEYS)
    assert.equal(entry.kind, "drill")
    assert.equal(entry.mode, "mc")
    assert.equal(entry.difficulty, "easy")
    assert.equal(entry.correct, 0)
    assert.equal(entry.wrong, 0)
    assert.equal(entry.skipped, 0)
    assert.equal(entry.answered, 0)
    assert.equal(entry.total, null)
    assert.equal(entry.pct, 0)
    assert.equal(entry.endedEarly, false)
    assert.deepEqual(entry.results, [])
    assert.equal(entry.date, "2026-12-20T15:04:05.000Z")
  }

  const old = drillEntry({ correct: 3, total: 4 }, {}, now)
  assert.equal(old.correct, 3)
  assert.equal(old.wrong, 0)
  assert.equal(old.skipped, 0)
  assert.equal(old.answered, 3)
  assert.equal(old.total, 4)
  assert.equal(old.pct, 100)
  assert.deepEqual(old.results, [])

  const filtered = drillEntry(
    {
      correct: 1,
      log: [
        null,
        42,
        { cardId: "a", outcome: "bogus" },
        { cardId: 7, outcome: "correct" },
        { cardId: "", outcome: "correct" },
        { outcome: "correct" },
        { cardId: "a", outcome: "correct", prompt: "drop me" },
        { cardId: "b", outcome: "skipped" },
      ],
    },
    {},
    now,
  )
  assert.deepEqual(filtered.results, [
    { cardId: "a", outcome: "correct" },
    { cardId: "b", outcome: "skipped" },
  ])

  const badLog = drillEntry({ correct: 1, log: "nope" }, {}, now)
  assert.deepEqual(badLog.results, [])
})

test("examEntry builds an entry from a graded exam result", () => {
  const now = new Date("2026-12-21T09:30:00.000Z")
  const result = {
    total: 4,
    correct: 2,
    wrong: 1,
    skipped: 1,
    pct: 50,
    scaled: 500,
    passed: false,
    byDomain: [{ id: "1", title: "Mobile Devices", total: 4, correct: 2 }],
    items: [
      {
        question: { cardId: "laptop-parts/keycap", prompt: "q" },
        outcome: "correct",
        pickedLabels: ["A"],
        correctLabels: ["A"],
      },
      {
        question: { cardId: "ports/ssh", prompt: "q" },
        outcome: "wrong",
        pickedLabels: ["B"],
        correctLabels: ["A"],
      },
      {
        question: { cardId: "tcp-ip/ip", prompt: "q" },
        outcome: "skipped",
        pickedLabels: [],
        correctLabels: ["A"],
      },
      {
        question: { cardId: "display-types/lcd", prompt: "q" },
        outcome: "correct",
        pickedLabels: ["C"],
        correctLabels: ["C"],
      },
    ],
  }
  const entry = examEntry(result, now)

  assert.deepEqual(Object.keys(entry).sort(), ENTRY_KEYS)
  assert.equal(typeof entry.id, "string")
  assert.ok(entry.id.length > 0)
  assert.equal(entry.date, "2026-12-21T09:30:00.000Z")
  assert.equal(entry.kind, "exam")
  assert.equal(entry.mode, "exam")
  assert.equal(entry.difficulty, "hard")
  assert.equal(entry.correct, 2)
  assert.equal(entry.wrong, 1)
  assert.equal(entry.skipped, 1)
  assert.equal(entry.answered, 3)
  assert.equal(entry.total, 4)
  assert.equal(entry.pct, 50)
  assert.equal(entry.endedEarly, false)
  assert.deepEqual(entry.results, [
    { cardId: "laptop-parts/keycap", outcome: "correct" },
    { cardId: "ports/ssh", outcome: "wrong" },
    { cardId: "tcp-ip/ip", outcome: "skipped" },
    { cardId: "display-types/lcd", outcome: "correct" },
  ])
})

test("examEntry computes pct when missing and tolerates malformed results and items", () => {
  const now = new Date("2026-12-21T09:30:00.000Z")

  const computed = examEntry({ total: 4, correct: 3, wrong: 1, skipped: 0, items: [] }, now)
  assert.equal(computed.pct, 75)
  assert.equal(computed.answered, 4)
  assert.equal(computed.total, 4)

  for (const pct of [undefined, null, "80", Number.NaN, Number.POSITIVE_INFINITY]) {
    const entry = examEntry({ total: 5, correct: 1, wrong: 2, skipped: 2, pct, items: [] }, now)
    assert.equal(entry.pct, 20, `pct ${String(pct)}`)
    assert.equal(entry.answered, 3)
  }

  const zero = examEntry({ total: 2, correct: 0, wrong: 0, skipped: 2, pct: 0, items: [] }, now)
  assert.equal(zero.pct, 0)
  assert.equal(zero.answered, 0)

  for (const result of [undefined, null, {}, "nope"]) {
    const entry = examEntry(result, now)
    assert.deepEqual(Object.keys(entry).sort(), ENTRY_KEYS)
    assert.equal(entry.kind, "exam")
    assert.equal(entry.mode, "exam")
    assert.equal(entry.difficulty, "hard")
    assert.equal(entry.correct, 0)
    assert.equal(entry.wrong, 0)
    assert.equal(entry.skipped, 0)
    assert.equal(entry.answered, 0)
    assert.equal(entry.total, 0)
    assert.equal(entry.pct, 0)
    assert.equal(entry.endedEarly, false)
    assert.deepEqual(entry.results, [])
    assert.equal(entry.date, "2026-12-21T09:30:00.000Z")
  }

  const sanitized = examEntry({ total: 10, correct: -1, wrong: 2.8, skipped: 3.2, pct: 20, items: [] }, now)
  assert.equal(sanitized.correct, 0)
  assert.equal(sanitized.wrong, 2)
  assert.equal(sanitized.skipped, 3)
  assert.equal(sanitized.answered, 2)
  assert.equal(sanitized.total, 10)

  const noTotal = examEntry({ total: "oops", correct: 3, wrong: 1, skipped: 0, pct: "high", items: [] }, now)
  assert.equal(noTotal.total, 4)
  assert.equal(noTotal.pct, 75)

  const filtered = examEntry(
    {
      total: 8,
      correct: 2,
      wrong: 1,
      pct: 25,
      items: [
        null,
        "nope",
        { outcome: "correct" },
        { question: {}, outcome: "correct" },
        { question: { cardId: 5 }, outcome: "wrong" },
        { question: { cardId: "a" }, outcome: "bogus" },
        { question: { cardId: "a" }, outcome: "correct", pickedLabels: ["drop"] },
        { question: { cardId: "b" }, outcome: "wrong" },
      ],
    },
    now,
  )
  assert.deepEqual(filtered.results, [
    { cardId: "a", outcome: "correct" },
    { cardId: "b", outcome: "wrong" },
  ])

  const badItems = examEntry({ total: 1, correct: 1, items: "nope" }, now)
  assert.deepEqual(badItems.results, [])
})

test("normalizeEntry drops non-entries and keeps objects with a date or numeric correct", () => {
  for (const value of [
    null,
    undefined,
    "text",
    42,
    [],
    {},
    { correct: "3" },
    { date: 12345 },
    { date: 12345, correct: "5" },
  ]) {
    assert.equal(normalizeEntry(value), null, JSON.stringify(value) ?? String(value))
  }

  const dateOnly = normalizeEntry({ date: "2026-12-20T00:00:00.000Z" })
  assert.deepEqual(Object.keys(dateOnly).sort(), ENTRY_KEYS)
  assert.equal(typeof dateOnly.id, "string")
  assert.equal(dateOnly.date, "2026-12-20T00:00:00.000Z")
  assert.equal(dateOnly.kind, "drill")
  assert.equal(dateOnly.mode, "mc")
  assert.equal(dateOnly.difficulty, "easy")
  assert.equal(dateOnly.correct, 0)
  assert.equal(dateOnly.answered, 0)
  assert.equal(dateOnly.total, null)
  assert.equal(dateOnly.pct, 0)
  assert.deepEqual(dateOnly.results, [])

  const countOnly = normalizeEntry({ correct: 2 })
  assert.equal(countOnly.date, "")
  assert.equal(countOnly.kind, "drill")
  assert.equal(countOnly.correct, 2)
  assert.equal(countOnly.answered, 2)
  assert.equal(countOnly.pct, 100)

  const exam = normalizeEntry({
    id: "kept",
    date: "2026-12-21T09:30:00.000Z",
    kind: "exam",
    mode: "mc",
    correct: 1,
    wrong: 1,
    skipped: 0,
    answered: 7,
    total: 2,
    pct: 50,
    endedEarly: 0,
    results: [
      { cardId: "a", outcome: "correct" },
      { cardId: "b", outcome: "wrong" },
    ],
  })
  assert.equal(exam.id, "kept")
  assert.equal(exam.kind, "exam")
  assert.equal(exam.mode, "exam")
  assert.equal(exam.difficulty, "hard")
  assert.equal(exam.answered, 7)
  assert.equal(exam.endedEarly, false)
  assert.equal(exam.pct, 50)
})

test("overallStats returns zeros for empty or non-array history", () => {
  const zeros = {
    sessions: 0,
    questions: 0,
    correct: 0,
    accuracy: 0,
    examCount: 0,
    drillCount: 0,
    bestExamPct: null,
  }
  assert.deepEqual(overallStats([]), zeros)
  for (const value of [null, undefined, "nope", 42, {}, { length: 2 }]) {
    assert.deepEqual(overallStats(value), zeros, String(value))
  }
})

test("overallStats sums questions, accuracy, counts, and best exam percentage", () => {
  const entries = [
    { kind: "drill", correct: 3, wrong: 1, skipped: 0 },
    { kind: "exam", correct: 2, wrong: 1, skipped: 1, pct: 50 },
    { kind: "drill", correct: 1, wrong: 2, skipped: 1 },
    { kind: "exam", correct: 4, wrong: 0, skipped: 1, pct: 80 },
  ]
  const expected = {
    sessions: 4,
    questions: 17,
    correct: 10,
    accuracy: 59,
    examCount: 2,
    drillCount: 2,
    bestExamPct: 80,
  }
  assert.deepEqual(overallStats(entries), expected)
  assert.deepEqual(overallStats([...entries].reverse()), expected)

  const drillsOnly = overallStats(entries.filter((entry) => entry.kind === "drill"))
  assert.deepEqual(drillsOnly, {
    sessions: 2,
    questions: 8,
    correct: 4,
    accuracy: 50,
    examCount: 0,
    drillCount: 2,
    bestExamPct: null,
  })

  const zeroExam = overallStats([{ kind: "exam", correct: 0, wrong: 4, skipped: 0, pct: 0 }])
  assert.equal(zeroExam.bestExamPct, 0)

  const missingPct = overallStats([
    { kind: "exam", correct: 1, wrong: 3, skipped: 0 },
    { kind: "exam", correct: 2, wrong: 2, skipped: 0, pct: 40 },
  ])
  assert.equal(missingPct.bestExamPct, 40)
  assert.equal(missingPct.accuracy, 38)
})

test("topicStats aggregates outcomes per topic across entries and ignores unknown cards", () => {
  const entries = [
    {
      kind: "drill",
      results: [
        { cardId: "ports/ftp", outcome: "correct" },
        { cardId: "ports/ssh", outcome: "wrong" },
        { cardId: "ports/telnet", outcome: "skipped" },
        { cardId: "tcp-ip/ip", outcome: "correct" },
        { cardId: "tcp-ip/tcp", outcome: "correct" },
        { cardId: "laptop-parts/lithium-ion-battery", outcome: "wrong" },
      ],
    },
    {
      kind: "exam",
      results: [
        { cardId: "ports/ftp", outcome: "wrong" },
        { cardId: "ports/ssh", outcome: "correct" },
        { cardId: "tcp-ip/ip", outcome: "wrong" },
        { cardId: "does-not-exist/card", outcome: "correct" },
        { cardId: "display-types/lcd", outcome: "correct" },
        { cardId: "display-types/ips", outcome: "correct" },
      ],
    },
    {
      kind: "drill",
      results: [
        { cardId: "ports/ftp", outcome: "correct" },
        { cardId: "ports/ssh", outcome: "correct" },
        { cardId: "laptop-parts/keycap", outcome: "wrong" },
        { cardId: "laptop-parts/lithium-ion-battery", outcome: "wrong" },
      ],
    },
    { kind: "drill" },
    null,
    { kind: "drill", results: "nope" },
    {
      kind: "drill",
      results: [null, { cardId: 5, outcome: "correct" }, { cardId: "ports/ftp", outcome: "bogus" }],
    },
  ]

  assert.deepEqual(topicStats(entries, catalog), [
    {
      topicId: "laptop-parts",
      topicTitle: "Laptop hardware",
      domainId: "1",
      domainTitle: "Mobile Devices",
      attempts: 3,
      correct: 0,
      skipped: 0,
      pct: 0,
    },
    {
      topicId: "ports",
      topicTitle: "Common ports",
      domainId: "2",
      domainTitle: "Networking",
      attempts: 7,
      correct: 4,
      skipped: 1,
      pct: 57,
    },
    {
      topicId: "tcp-ip",
      topicTitle: "TCP/IP basics",
      domainId: "2",
      domainTitle: "Networking",
      attempts: 3,
      correct: 2,
      skipped: 0,
      pct: 67,
    },
    {
      topicId: "display-types",
      topicTitle: "Display types",
      domainId: "3",
      domainTitle: "Hardware",
      attempts: 2,
      correct: 2,
      skipped: 0,
      pct: 100,
    },
  ])
})

test("topicStats sorts weakest first, then more attempts, then catalog order", () => {
  const entries = [
    {
      kind: "drill",
      results: [
        { cardId: "wifi-standards/802-11a", outcome: "correct" },
        { cardId: "wifi-standards/802-11b", outcome: "wrong" },
        { cardId: "tcp-ip/ip", outcome: "correct" },
        { cardId: "tcp-ip/tcp", outcome: "wrong" },
        { cardId: "laptop-parts/keycap", outcome: "correct" },
        { cardId: "laptop-parts/dc-jack", outcome: "wrong" },
        { cardId: "display-types/lcd", outcome: "correct" },
        { cardId: "display-types/ips", outcome: "correct" },
        { cardId: "display-types/tn", outcome: "wrong" },
        { cardId: "display-types/va", outcome: "wrong" },
      ],
    },
  ]
  const stats = topicStats(entries, catalog)
  assert.deepEqual(
    stats.map((row) => [row.topicId, row.pct, row.attempts]),
    [
      ["display-types", 50, 4],
      ["laptop-parts", 50, 2],
      ["tcp-ip", 50, 2],
      ["wifi-standards", 50, 2],
    ],
  )
  assert.equal(stats[0].domainTitle, "Hardware")
  assert.equal(stats[3].topicTitle, "802.11 standards")
  assert.equal(stats[3].domainTitle, "Networking")
})

test("topicStats works with entries built by drillEntry and examEntry", () => {
  const now = new Date("2026-12-21T09:30:00.000Z")
  const entries = [
    drillEntry(
      {
        correct: 1,
        wrong: 1,
        skipped: 1,
        log: [
          { cardId: "ports/ftp", outcome: "correct", prompt: "q1" },
          { cardId: "ports/ssh", outcome: "wrong", prompt: "q2" },
          { cardId: "ports/telnet", outcome: "skipped", prompt: "q3" },
        ],
      },
      { mode: "mc", difficulty: "easy" },
      now,
    ),
    examEntry(
      {
        total: 2,
        correct: 1,
        wrong: 1,
        skipped: 0,
        pct: 50,
        items: [
          { question: { cardId: "ports/ftp" }, outcome: "correct" },
          { question: { cardId: "ports/ssh" }, outcome: "wrong" },
        ],
      },
      now,
    ),
  ]
  assert.deepEqual(topicStats(entries, catalog), [
    {
      topicId: "ports",
      topicTitle: "Common ports",
      domainId: "2",
      domainTitle: "Networking",
      attempts: 5,
      correct: 2,
      skipped: 1,
      pct: 40,
    },
  ])
})

test("topicStats returns an empty list for missing inputs or no known cards", () => {
  assert.deepEqual(topicStats(null, catalog), [])
  assert.deepEqual(topicStats("nope", catalog), [])
  assert.deepEqual(topicStats([], catalog), [])
  assert.deepEqual(topicStats([{ results: [{ cardId: "ports/ftp", outcome: "correct" }] }], null), [])
  assert.deepEqual(topicStats([{ results: [{ cardId: "ports/ftp", outcome: "correct" }] }]), [])
  assert.deepEqual(topicStats([{ results: [{ cardId: "unknown/card", outcome: "correct" }] }], catalog), [])
  assert.deepEqual(topicStats([{ results: [{ cardId: "ports/ftp", outcome: "bogus" }] }], catalog), [])
  assert.deepEqual(topicStats([{ results: [{ outcome: "correct" }] }], catalog), [])
})

test("useHistory starts empty, prepends newest first, and clear empties the store", () => {
  const { history, addDrill, addExam, clear } = useHistory()
  clear()
  assert.deepEqual(history.value, [])

  const first = addDrill(
    {
      correct: 2,
      wrong: 1,
      skipped: 0,
      answered: 3,
      total: 3,
      endedEarly: false,
      log: [
        { cardId: "ports/ftp", outcome: "correct" },
        { cardId: "ports/ssh", outcome: "correct" },
        { cardId: "ports/telnet", outcome: "wrong" },
      ],
    },
    { mode: "mc", difficulty: "easy", total: 3 },
  )
  assert.equal(history.value.length, 1)
  assert.equal(history.value[0], first)
  assert.equal(first.total, 3)
  assert.equal(first.pct, 67)

  const second = addDrill(
    { correct: 1, wrong: 0, skipped: 1, log: [] },
    { mode: "tf", difficulty: "hard", total: 2 },
  )
  const third = addExam({
    total: 2,
    correct: 1,
    wrong: 1,
    skipped: 0,
    pct: 50,
    items: [
      { question: { cardId: "display-types/lcd" }, outcome: "correct" },
      { question: { cardId: "display-types/ips" }, outcome: "wrong" },
    ],
  })

  assert.equal(history.value.length, 3)
  assert.deepEqual(
    history.value.map((entry) => entry.kind),
    ["exam", "drill", "drill"],
  )
  assert.deepEqual(
    history.value.map((entry) => entry.mode),
    ["exam", "tf", "mc"],
  )
  assert.equal(history.value[0], third)
  assert.equal(history.value[1], second)
  assert.equal(history.value[2], first)
  assert.equal(new Set(history.value.map((entry) => entry.id)).size, 3)
  assert.equal(second.total, 2)
  assert.equal(third.pct, 50)
  assert.ok(!Number.isNaN(Date.parse(third.date)))

  const snapshot = history.value
  addDrill({ correct: 1, wrong: 0, skipped: 0 }, {})
  assert.notEqual(history.value, snapshot)
  assert.equal(history.value.length, 4)

  clear()
  assert.deepEqual(history.value, [])
})

test("useHistory caps the history at MAX_ENTRIES", () => {
  const { history, addDrill, clear } = useHistory()
  clear()
  assert.equal(MAX_ENTRIES, 40)

  for (let index = 0; index < MAX_ENTRIES + 5; index += 1) {
    addDrill({ correct: index, wrong: 0, skipped: 0 }, { mode: "mc", difficulty: "easy" })
  }

  assert.equal(history.value.length, MAX_ENTRIES)
  history.value.forEach((entry, index) => {
    assert.equal(entry.correct, MAX_ENTRIES + 4 - index)
  })
  assert.equal(history.value[0].correct, MAX_ENTRIES + 4)
  assert.equal(history.value[MAX_ENTRIES - 1].correct, 5)

  clear()
  assert.deepEqual(history.value, [])
})

test("useHistory loads, normalizes, and persists through localStorage", async () => {
  const saved = [
    {
      id: "exam-1",
      date: "2026-12-21T09:30:00.000Z",
      kind: "exam",
      mode: "exam",
      difficulty: "hard",
      correct: 2,
      wrong: 1,
      skipped: 1,
      answered: 3,
      total: 4,
      pct: 50,
      endedEarly: false,
      results: [
        { cardId: "display-types/lcd", outcome: "correct" },
        { cardId: "display-types/ips", outcome: "wrong" },
        { cardId: "display-types/tn", outcome: "skipped" },
      ],
    },
    {
      id: "drill-1",
      date: "2026-12-20T10:00:00.000Z",
      kind: "drill",
      mode: "mc",
      difficulty: "easy",
      correct: 2,
      wrong: 0,
      skipped: 1,
      answered: 3,
      total: null,
      pct: 67,
      endedEarly: true,
      results: [{ cardId: "ports/ftp", outcome: "correct" }],
    },
    null,
    "nope",
    { note: "not an entry" },
    { date: 12345, correct: "5" },
    [],
    {
      date: "2026-12-19T08:00:00.000Z",
      correct: "3",
      wrong: -1,
      skipped: "oops",
      answered: "bad",
      total: "7",
      endedEarly: 1,
      results: [
        { cardId: "ports/ftp", outcome: "correct" },
        { cardId: 5, outcome: "correct" },
        { cardId: "ports/ssh", outcome: "bogus" },
        null,
        { cardId: "ports/telnet", outcome: "skipped", extra: "dropped" },
      ],
    },
  ]
  const store = fakeStorage({ "aplus-core1-history": JSON.stringify(saved) })
  globalThis.localStorage = store
  try {
    const stored = await import("../src/game/history.js?persist=1")
    const { history, addDrill, addExam, clear } = stored.useHistory()

    assert.equal(history.value.length, 3)
    assert.deepEqual(history.value[0], saved[0])
    assert.deepEqual(history.value[1], saved[1])

    const normalized = history.value[2]
    assert.equal(typeof normalized.id, "string")
    assert.ok(normalized.id.length > 0)
    assert.equal(normalized.date, "2026-12-19T08:00:00.000Z")
    assert.equal(normalized.kind, "drill")
    assert.equal(normalized.mode, "mc")
    assert.equal(normalized.difficulty, "easy")
    assert.equal(normalized.correct, 3)
    assert.equal(normalized.wrong, 0)
    assert.equal(normalized.skipped, 0)
    assert.equal(normalized.answered, 3)
    assert.equal(normalized.total, 7)
    assert.equal(normalized.pct, 100)
    assert.equal(normalized.endedEarly, true)
    assert.deepEqual(normalized.results, [
      { cardId: "ports/ftp", outcome: "correct" },
      { cardId: "ports/telnet", outcome: "skipped" },
    ])

    const drill = addDrill(
      {
        correct: 1,
        wrong: 1,
        skipped: 0,
        total: 2,
        log: [
          { cardId: "tcp-ip/ip", outcome: "correct" },
          { cardId: "tcp-ip/tcp", outcome: "wrong" },
        ],
      },
      { mode: "mc", difficulty: "easy" },
    )
    assert.equal(history.value.length, 4)
    assert.equal(history.value[0], drill)
    let persisted = JSON.parse(store.getItem("aplus-core1-history"))
    assert.equal(persisted.length, 4)
    assert.equal(persisted[0].id, drill.id)
    assert.equal(persisted[0].kind, "drill")
    assert.equal(persisted[0].total, 2)
    assert.deepEqual(persisted[0].results, [
      { cardId: "tcp-ip/ip", outcome: "correct" },
      { cardId: "tcp-ip/tcp", outcome: "wrong" },
    ])

    const exam = addExam({
      total: 2,
      correct: 2,
      wrong: 0,
      skipped: 0,
      pct: 100,
      items: [
        { question: { cardId: "ports/ftp" }, outcome: "correct" },
        { question: { cardId: "ports/ssh" }, outcome: "correct" },
      ],
    })
    assert.equal(history.value[0], exam)
    persisted = JSON.parse(store.getItem("aplus-core1-history"))
    assert.equal(persisted.length, 5)
    assert.equal(persisted[0].id, exam.id)
    assert.equal(persisted[0].kind, "exam")
    assert.equal(persisted[0].pct, 100)

    clear()
    assert.deepEqual(history.value, [])
    assert.deepEqual(JSON.parse(store.getItem("aplus-core1-history")), [])
  } finally {
    delete globalThis.localStorage
  }
})

test("useHistory tolerates corrupt, non-array, oversized, and blocked storage", async () => {
  try {
    globalThis.localStorage = fakeStorage({ "aplus-core1-history": "{not json" })
    const corrupt = await import("../src/game/history.js?corrupt=1")
    assert.deepEqual(corrupt.useHistory().history.value, [])

    globalThis.localStorage = fakeStorage({ "aplus-core1-history": "null" })
    const missing = await import("../src/game/history.js?missing=1")
    assert.deepEqual(missing.useHistory().history.value, [])

    globalThis.localStorage = fakeStorage({ "aplus-core1-history": JSON.stringify({ entries: [] }) })
    const object = await import("../src/game/history.js?object=1")
    assert.deepEqual(object.useHistory().history.value, [])

    const many = Array.from({ length: MAX_ENTRIES + 7 }, (_, index) => ({
      id: `entry-${index}`,
      date: new Date(Date.UTC(2026, 11, 1, 0, index)).toISOString(),
      kind: "drill",
      mode: "mc",
      difficulty: "easy",
      correct: index,
      wrong: 0,
      skipped: 0,
      answered: index,
      total: null,
      pct: 100,
      endedEarly: false,
      results: [],
    }))
    globalThis.localStorage = fakeStorage({ "aplus-core1-history": JSON.stringify(many) })
    const capped = await import("../src/game/history.js?capped=1")
    const cappedHistory = capped.useHistory().history.value
    assert.equal(cappedHistory.length, MAX_ENTRIES)
    assert.equal(cappedHistory[0].id, "entry-0")
    assert.equal(cappedHistory[MAX_ENTRIES - 1].id, `entry-${MAX_ENTRIES - 1}`)

    const blocked = {
      getItem() {
        throw new Error("blocked")
      },
      setItem() {
        throw new Error("blocked")
      },
    }
    globalThis.localStorage = blocked
    const offline = await import("../src/game/history.js?blocked=1")
    const { history, addDrill, addExam, clear } = offline.useHistory()
    assert.deepEqual(history.value, [])

    const drill = addDrill({ correct: 1, wrong: 0, skipped: 0, log: [] }, { mode: "mc", difficulty: "easy" })
    assert.equal(history.value.length, 1)
    assert.equal(history.value[0], drill)

    const exam = addExam({ total: 1, correct: 1, wrong: 0, skipped: 0, pct: 100, items: [] })
    assert.equal(history.value.length, 2)
    assert.equal(history.value[0], exam)

    clear()
    assert.deepEqual(history.value, [])
  } finally {
    delete globalThis.localStorage
  }
})
