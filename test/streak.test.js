import test from "node:test"
import assert from "node:assert/strict"
import { activeStreak, dayKey, daysBetween, nextStreak, useStreak } from "../src/game/streak.js"
import { useDrill } from "../src/game/useDrill.js"

function fakeStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  }
}

function fakeQuestion(index) {
  return {
    id: `q${index}`,
    kind: "mc",
    cardId: `card-${index}`,
    topicId: "ports",
    domainId: "core1",
    prompt: `Question ${index}`,
    multi: false,
    options: [
      { id: "a", label: "Right", correct: true },
      { id: "b", label: "Wrong", correct: false },
    ],
  }
}

test("dayKey formats the local calendar day with zero padding", () => {
  assert.equal(dayKey(new Date(2026, 0, 5)), "2026-01-05")
  assert.equal(dayKey(new Date(2026, 8, 9, 12, 30)), "2026-09-09")
  assert.equal(dayKey(new Date(2026, 11, 31, 23, 59, 59)), "2026-12-31")
  assert.equal(dayKey(new Date(2027, 0, 1, 0, 0, 0)), "2027-01-01")
  assert.equal(dayKey(new Date(2024, 1, 29)), "2024-02-29")
  assert.equal(dayKey(), dayKey(new Date()))
})

test("daysBetween counts whole calendar days across boundaries", () => {
  assert.equal(daysBetween("2026-12-20", "2026-12-20"), 0)
  assert.equal(daysBetween("2026-12-20", "2026-12-21"), 1)
  assert.equal(daysBetween("2026-01-31", "2026-02-01"), 1)
  assert.equal(daysBetween("2026-02-28", "2026-03-01"), 1)
  assert.equal(daysBetween("2025-12-31", "2026-01-01"), 1)
  assert.equal(daysBetween("2024-02-28", "2024-03-01"), 2)
  assert.equal(daysBetween("2026-12-21", "2026-12-20"), -1)
  assert.equal(daysBetween("2026-01-01", "2026-12-31"), 364)
})

test("daysBetween is unaffected by daylight saving changes", () => {
  assert.equal(daysBetween("2026-03-07", "2026-03-08"), 1)
  assert.equal(daysBetween("2026-03-08", "2026-03-09"), 1)
  assert.equal(daysBetween("2026-03-07", "2026-03-09"), 2)
  assert.equal(daysBetween("2026-10-31", "2026-11-01"), 1)
  assert.equal(daysBetween("2026-10-31", "2026-11-02"), 2)
})

test("daysBetween returns null for malformed or impossible keys", () => {
  const bad = [
    "2026-02-30",
    "2026-13-01",
    "2026-00-10",
    "2026-04-31",
    "2026-1-1",
    "26-01-01",
    "2026-01-01T00:00:00",
    "nope",
    "",
    null,
    undefined,
    20261221,
  ]
  for (const key of bad) {
    assert.equal(daysBetween(key, "2026-12-20"), null, `${String(key)} as from`)
    assert.equal(daysBetween("2026-12-20", key), null, `${String(key)} as to`)
  }
  assert.equal(daysBetween(null, undefined), null)
})

test("nextStreak starts a streak on the first ever day", () => {
  assert.deepEqual(nextStreak(null, "2026-12-20"), { lastDay: "2026-12-20", count: 1, best: 1 })
  assert.deepEqual(nextStreak(undefined, "2026-12-20"), { lastDay: "2026-12-20", count: 1, best: 1 })
})

test("nextStreak is idempotent on the same day", () => {
  assert.deepEqual(nextStreak({ lastDay: "2026-12-20", count: 4, best: 7 }, "2026-12-20"), {
    lastDay: "2026-12-20",
    count: 4,
    best: 7,
  })
  assert.deepEqual(nextStreak({ lastDay: "2026-12-20", count: 4, best: 2 }, "2026-12-20"), {
    lastDay: "2026-12-20",
    count: 4,
    best: 4,
  })
  assert.deepEqual(nextStreak({ lastDay: "2026-12-20", count: 0, best: 0 }, "2026-12-20"), {
    lastDay: "2026-12-20",
    count: 1,
    best: 1,
  })
})

test("nextStreak increments on consecutive days", () => {
  assert.deepEqual(nextStreak({ lastDay: "2026-12-20", count: 4, best: 4 }, "2026-12-21"), {
    lastDay: "2026-12-21",
    count: 5,
    best: 5,
  })
  assert.deepEqual(nextStreak({ lastDay: "2026-01-31", count: 2, best: 9 }, "2026-02-01"), {
    lastDay: "2026-02-01",
    count: 3,
    best: 9,
  })
  assert.deepEqual(nextStreak({ lastDay: "2025-12-31", count: 1, best: 1 }, "2026-01-01"), {
    lastDay: "2026-01-01",
    count: 2,
    best: 2,
  })
  assert.deepEqual(nextStreak({ lastDay: "2026-12-20" }, "2026-12-21"), { lastDay: "2026-12-21", count: 1, best: 1 })
})

test("nextStreak resets after a gap while keeping the best", () => {
  assert.deepEqual(nextStreak({ lastDay: "2026-12-20", count: 4, best: 9 }, "2026-12-22"), {
    lastDay: "2026-12-22",
    count: 1,
    best: 9,
  })
  assert.deepEqual(nextStreak({ lastDay: "2020-01-01", count: 30, best: 30 }, "2026-12-20"), {
    lastDay: "2026-12-20",
    count: 1,
    best: 30,
  })
  assert.deepEqual(nextStreak({ lastDay: "2026-12-20", count: -3, best: 0 }, "2026-12-22"), {
    lastDay: "2026-12-22",
    count: 1,
    best: 1,
  })
})

test("nextStreak treats malformed saved state as a fresh start", () => {
  for (const saved of [null, undefined, "nope", 42, [], {}, { count: 5, best: 9 }]) {
    assert.deepEqual(nextStreak(saved, "2026-12-24"), { lastDay: "2026-12-24", count: 1, best: 1 })
  }
})

test("nextStreak resets on an invalid or future lastDay while keeping the best", () => {
  assert.deepEqual(nextStreak({ lastDay: "garbage", count: 5, best: 9 }, "2026-12-20"), {
    lastDay: "2026-12-20",
    count: 1,
    best: 9,
  })
  assert.deepEqual(nextStreak({ lastDay: "2026-02-30", count: 5, best: 9 }, "2026-12-20"), {
    lastDay: "2026-12-20",
    count: 1,
    best: 9,
  })
  assert.deepEqual(nextStreak({ lastDay: "2026-12-21", count: 5, best: 9 }, "2026-12-20"), {
    lastDay: "2026-12-20",
    count: 1,
    best: 9,
  })
  assert.deepEqual(nextStreak({ lastDay: "2027-01-01", count: 5, best: 9 }, "2026-12-20"), {
    lastDay: "2026-12-20",
    count: 1,
    best: 9,
  })
})

test("activeStreak counts today and yesterday only", () => {
  const saved = { lastDay: "2026-12-20", count: 3, best: 5 }
  assert.equal(activeStreak(saved, "2026-12-20"), 3)
  assert.equal(activeStreak(saved, "2026-12-21"), 3)
  assert.equal(activeStreak(saved, "2026-12-22"), 0)
  assert.equal(activeStreak(saved, "2026-12-19"), 0)
  assert.equal(activeStreak({ lastDay: "2025-12-31", count: 2, best: 2 }, "2026-01-01"), 2)
})

test("activeStreak returns zero for malformed or non-positive state", () => {
  for (const saved of [null, undefined, "nope", 42, {}, { count: 3, best: 3 }, { lastDay: "2026-12-20", count: 0, best: 5 }]) {
    assert.equal(activeStreak(saved, "2026-12-20"), 0)
  }
  assert.equal(activeStreak({ lastDay: "garbage", count: 3, best: 5 }, "2026-12-20"), 0)
  assert.equal(activeStreak({ lastDay: "2026-12-20", count: 1.5, best: 5 }, "2026-12-20"), 0)
})

test("useStreak starts empty in Node and tracks consecutive days", () => {
  const { streak, recordToday } = useStreak()
  assert.deepEqual(streak.value, { lastDay: "", count: 0, best: 0 })

  recordToday("2026-12-20")
  assert.deepEqual(streak.value, { lastDay: "2026-12-20", count: 1, best: 1 })
  const first = streak.value

  recordToday("2026-12-20")
  assert.deepEqual(streak.value, { lastDay: "2026-12-20", count: 1, best: 1 })
  assert.notEqual(streak.value, first)

  recordToday("2026-12-21")
  assert.deepEqual(streak.value, { lastDay: "2026-12-21", count: 2, best: 2 })

  recordToday("2026-12-21")
  assert.deepEqual(streak.value, { lastDay: "2026-12-21", count: 2, best: 2 })

  recordToday("2026-12-25")
  assert.deepEqual(streak.value, { lastDay: "2026-12-25", count: 1, best: 2 })

  recordToday("2026-12-26")
  assert.deepEqual(streak.value, { lastDay: "2026-12-26", count: 2, best: 2 })
})

test("useStreak loads and saves through localStorage when it is available", async () => {
  const store = fakeStorage({
    "aplus-core1-streak": JSON.stringify({ lastDay: "2026-12-20", count: 2, best: 4 }),
  })
  globalThis.localStorage = store
  try {
    const { useStreak: useStoredStreak } = await import("../src/game/streak.js?stored")
    const { streak, recordToday } = useStoredStreak()
    assert.deepEqual(streak.value, { lastDay: "2026-12-20", count: 2, best: 4 })

    recordToday("2026-12-21")
    assert.deepEqual(streak.value, { lastDay: "2026-12-21", count: 3, best: 4 })
    assert.deepEqual(JSON.parse(store.getItem("aplus-core1-streak")), {
      lastDay: "2026-12-21",
      count: 3,
      best: 4,
    })
  } finally {
    delete globalThis.localStorage
  }
})

test("useStreak tolerates corrupt or blocked storage", async () => {
  try {
    globalThis.localStorage = fakeStorage({ "aplus-core1-streak": "{not json" })
    const corrupt = await import("../src/game/streak.js?corrupt")
    assert.deepEqual(corrupt.useStreak().streak.value, { lastDay: "", count: 0, best: 0 })

    globalThis.localStorage = fakeStorage({ "aplus-core1-streak": "null" })
    const missing = await import("../src/game/streak.js?missing")
    assert.deepEqual(missing.useStreak().streak.value, { lastDay: "", count: 0, best: 0 })

    const blocked = {
      getItem() {
        throw new Error("blocked")
      },
      setItem() {
        throw new Error("blocked")
      },
    }
    globalThis.localStorage = blocked
    const unblocked = await import("../src/game/streak.js?blocked")
    const { streak, recordToday } = unblocked.useStreak()
    assert.deepEqual(streak.value, { lastDay: "", count: 0, best: 0 })
    recordToday("2026-12-20")
    assert.deepEqual(streak.value, { lastDay: "2026-12-20", count: 1, best: 1 })
  } finally {
    delete globalThis.localStorage
  }
})

test("useDrill tracks the current and best correct-answer combo", async () => {
  const summaries = []
  let drawn = 0
  const drill = useDrill({
    draw: () => fakeQuestion(++drawn),
    total: 6,
    celebrateMs: 0,
    onFinish: (summary) => summaries.push(summary),
    onExit: () => {},
    onKnown: () => {},
  })
  const tick = () => new Promise((resolve) => setTimeout(resolve, 5))

  assert.equal(drill.combo.value, 0)
  assert.equal(drill.bestCombo.value, 0)

  drill.choose("a")
  await tick()
  assert.equal(drill.combo.value, 1)
  assert.equal(drill.bestCombo.value, 1)

  drill.choose("a")
  await tick()
  drill.choose("a")
  await tick()
  assert.equal(drill.combo.value, 3)
  assert.equal(drill.bestCombo.value, 3)

  drill.choose("b")
  assert.equal(drill.score.value.wrong, 1)
  assert.equal(drill.combo.value, 0)
  assert.equal(drill.bestCombo.value, 3)
  drill.next()

  drill.choose("a")
  assert.equal(drill.combo.value, 1)
  assert.equal(drill.bestCombo.value, 3)
  await tick()

  drill.dontKnow()
  assert.equal(drill.combo.value, 0)
  assert.equal(drill.bestCombo.value, 3)
  assert.equal(drill.answered.value, 6)

  drill.quit()
  assert.equal(summaries.length, 1)
  const { log, ...rest } = summaries[0]
  assert.deepEqual(rest, {
    correct: 4,
    wrong: 1,
    skipped: 1,
    answered: 6,
    total: 6,
    endedEarly: true,
    bestCombo: 3,
  })
  assert.deepEqual(
    log.map((entry) => entry.outcome),
    ["correct", "correct", "correct", "wrong", "correct", "skipped"],
  )
})
