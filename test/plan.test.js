import test from "node:test"
import assert from "node:assert/strict"
import {
  DEFAULT_GOAL,
  GOAL_OPTIONS,
  answeredOn,
  daysUntil,
  normalizePlan,
  usePlan,
} from "../src/game/plan.js"
import { dayKey } from "../src/game/streak.js"

const PLAN_KEY = "aplus-core1-plan"

function fakeStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  }
}

function localIso(year, month, day, hour = 12, minute = 0) {
  return new Date(year, month - 1, day, hour, minute).toISOString()
}

test("plan constants expose the default goal and preset options", () => {
  assert.equal(DEFAULT_GOAL, 20)
  assert.deepEqual(GOAL_OPTIONS, [10, 20, 30, 50])
})

test("normalizePlan falls back to defaults for non-object input", () => {
  const defaults = { examDate: "", dailyGoal: 20 }
  for (const raw of [null, undefined, "nope", "", 42, 0, NaN, true, false, [], [20], [{ examDate: "2026-12-31" }]]) {
    assert.deepEqual(normalizePlan(raw), defaults, `${String(raw)} should normalize to defaults`)
  }
  assert.deepEqual(normalizePlan({}), defaults)
})

test("normalizePlan keeps a valid real exam date and a valid goal", () => {
  assert.deepEqual(normalizePlan({ examDate: "2026-12-31", dailyGoal: 30 }), {
    examDate: "2026-12-31",
    dailyGoal: 30,
  })
  assert.deepEqual(normalizePlan({ examDate: "2024-02-29", dailyGoal: 50 }), {
    examDate: "2024-02-29",
    dailyGoal: 50,
  })
  assert.deepEqual(normalizePlan({ examDate: "2027-01-01" }), { examDate: "2027-01-01", dailyGoal: 20 })
})

test("normalizePlan clears malformed or impossible exam dates while keeping the goal", () => {
  const bad = [
    "2026-02-30",
    "2026-02-29",
    "2025-02-29",
    "2026-13-01",
    "2026-00-10",
    "2026-04-31",
    "2026-01-00",
    "2026-1-1",
    "26-01-01",
    "2026-01-01T00:00:00",
    " 2026-01-01",
    "2026-01-01 ",
    "2026/01/01",
    "nope",
    "",
    null,
    undefined,
    20261231,
    true,
    new Date("2026-12-31T00:00:00Z"),
    { toString: () => "2026-12-31" },
  ]
  for (const examDate of bad) {
    assert.deepEqual(normalizePlan({ examDate, dailyGoal: 30 }), { examDate: "", dailyGoal: 30 }, String(examDate))
  }
})

test("normalizePlan accepts integer goals from 1 to 200 inclusive", () => {
  for (const dailyGoal of [1, 2, 10, 20, 50, 199, 200]) {
    assert.deepEqual(normalizePlan({ dailyGoal }), { examDate: "", dailyGoal }, String(dailyGoal))
  }
})

test("normalizePlan rejects out-of-range, fractional and non-number goals", () => {
  const bad = [
    0,
    -1,
    -20,
    201,
    1000,
    2.5,
    0.5,
    NaN,
    Infinity,
    -Infinity,
    "20",
    "30",
    "1",
    "",
    " ",
    null,
    undefined,
    true,
    [20],
    { value: 20 },
  ]
  for (const dailyGoal of bad) {
    assert.deepEqual(
      normalizePlan({ examDate: "2026-12-31", dailyGoal }),
      { examDate: "2026-12-31", dailyGoal: 20 },
      String(dailyGoal),
    )
  }
})

test("normalizePlan returns only examDate and dailyGoal", () => {
  const next = normalizePlan({ examDate: "2026-12-31", dailyGoal: 30, extra: true, streak: 4 })
  assert.deepEqual(Object.keys(next).sort(), ["dailyGoal", "examDate"])
  assert.deepEqual(next, { examDate: "2026-12-31", dailyGoal: 30 })
  const copy = normalizePlan(next)
  assert.deepEqual(copy, next)
  assert.notEqual(copy, next)
})

test("daysUntil returns zero on the same day and defaults to today", () => {
  assert.equal(daysUntil("2026-12-20", "2026-12-20"), 0)
  assert.equal(daysUntil("2024-02-29", "2024-02-29"), 0)
  assert.equal(daysUntil(dayKey()), 0)
})

test("daysUntil counts positive days to a future exam date", () => {
  assert.equal(daysUntil("2026-12-21", "2026-12-20"), 1)
  assert.equal(daysUntil("2026-12-31", "2026-12-20"), 11)
  assert.equal(daysUntil("2026-03-01", "2026-02-28"), 1)
  assert.equal(daysUntil("2026-02-01", "2026-01-31"), 1)
  assert.equal(daysUntil("2027-01-01", "2026-12-31"), 1)
  assert.equal(daysUntil("2027-12-31", "2026-12-31"), 365)
  assert.equal(daysUntil("2026-12-31", "2026-01-01"), 364)
  assert.equal(daysUntil("2026-03-09", "2026-03-07"), 2)
})

test("daysUntil counts negative days for a past exam date", () => {
  assert.equal(daysUntil("2026-12-20", "2026-12-21"), -1)
  assert.equal(daysUntil("2026-12-19", "2026-12-20"), -1)
  assert.equal(daysUntil("2026-02-28", "2026-03-01"), -1)
  assert.equal(daysUntil("2026-12-31", "2027-01-01"), -1)
  assert.equal(daysUntil("2026-01-01", "2026-12-31"), -364)
})

test("daysUntil spans leap days correctly", () => {
  assert.equal(daysUntil("2024-02-29", "2024-02-28"), 1)
  assert.equal(daysUntil("2024-03-01", "2024-02-28"), 2)
  assert.equal(daysUntil("2024-03-01", "2024-02-29"), 1)
  assert.equal(daysUntil("2025-03-01", "2025-02-28"), 1)
  assert.equal(daysUntil("2028-03-01", "2028-02-28"), 2)
  assert.equal(daysUntil("2024-02-28", "2024-03-01"), -2)
})

test("daysUntil returns null for an invalid exam date or today", () => {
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
    20261221,
  ]
  for (const key of bad) {
    assert.equal(daysUntil(key, "2026-12-20"), null, `${String(key)} as examDate`)
    assert.equal(daysUntil("2026-12-20", key), null, `${String(key)} as today`)
  }
  assert.equal(daysUntil(undefined, "2026-12-20"), null)
  assert.equal(daysUntil(undefined), null)
  assert.equal(daysUntil(null, undefined), null)
  // An omitted or undefined today falls back to dayKey(), so the result is relative to the real today.
  assert.equal(daysUntil("2026-12-20", undefined), daysUntil("2026-12-20"))
})

test("answeredOn sums correct, wrong and skipped for entries on the given local day", () => {
  const history = [
    { date: localIso(2026, 12, 20, 0, 5), correct: 5, wrong: 2, skipped: 1 },
    { date: localIso(2026, 12, 20, 12, 0), correct: 3, wrong: 1, skipped: 0 },
    { date: localIso(2026, 12, 20, 23, 59), correct: 0, wrong: 0, skipped: 4 },
    { date: localIso(2026, 12, 19, 23, 59), correct: 10, wrong: 10, skipped: 10 },
    { date: localIso(2026, 12, 21, 0, 1), correct: 7, wrong: 7, skipped: 7 },
    { date: localIso(2026, 12, 18, 12, 0), correct: 9, wrong: 0, skipped: 0 },
  ]
  assert.equal(answeredOn(history, "2026-12-20"), 16)
  assert.equal(answeredOn(history, "2026-12-19"), 30)
  assert.equal(answeredOn(history, "2026-12-21"), 21)
  assert.equal(answeredOn(history, "2026-12-18"), 9)
  assert.equal(answeredOn(history, "2026-12-17"), 0)
  assert.equal(answeredOn([], "2026-12-20"), 0)
})

test("answeredOn groups entries across month, year and DST boundaries by local day", () => {
  const history = [
    { date: localIso(2026, 12, 31, 23, 59), correct: 2 },
    { date: localIso(2027, 1, 1, 0, 1), correct: 3 },
    { date: localIso(2026, 1, 31, 23, 30), wrong: 4 },
    { date: localIso(2026, 2, 1, 0, 30), wrong: 5 },
    { date: localIso(2026, 3, 7, 23, 30), skipped: 6 },
    { date: localIso(2026, 3, 8, 0, 30), skipped: 7 },
    { date: localIso(2026, 3, 8, 23, 30), skipped: 1 },
    { date: localIso(2026, 3, 9, 12, 0), skipped: 8 },
  ]
  assert.equal(answeredOn(history, "2026-12-31"), 2)
  assert.equal(answeredOn(history, "2027-01-01"), 3)
  assert.equal(answeredOn(history, "2026-01-31"), 4)
  assert.equal(answeredOn(history, "2026-02-01"), 5)
  assert.equal(answeredOn(history, "2026-03-07"), 6)
  assert.equal(answeredOn(history, "2026-03-08"), 8)
  assert.equal(answeredOn(history, "2026-03-09"), 8)
})

test("answeredOn counts entries recorded today when no day is passed", () => {
  const history = [{ date: new Date().toISOString(), correct: 2, wrong: 1, skipped: 1 }]
  assert.equal(answeredOn(history), 4)
})

test("answeredOn skips malformed entries and invalid dates", () => {
  const today = localIso(2026, 12, 20)
  const history = [
    null,
    undefined,
    "nope",
    42,
    [],
    {},
    { date: "garbage", correct: 5, wrong: 5, skipped: 5 },
    { date: "", correct: 5 },
    { date: "2026-02-30T12:00:00", correct: 5 },
    { date: "2026-13-01T12:00:00Z", correct: 5 },
    { date: 20261220, correct: 5 },
    { date: new Date(2026, 11, 20, 12), correct: 5 },
    { date: null, correct: 5 },
    { date: today, correct: 2, wrong: 1, skipped: 1 },
  ]
  assert.equal(answeredOn(history, "2026-12-20"), 4)
})

test("answeredOn sanitizes negative, fractional and non-number counts", () => {
  const today = localIso(2026, 12, 20)
  const history = [
    { date: today, correct: -3, wrong: "5", skipped: 2.9 },
    { date: today, correct: 4, wrong: -1, skipped: NaN },
    { date: today, correct: Infinity, wrong: -Infinity, skipped: Infinity },
    { date: today, correct: "4", wrong: null, skipped: undefined },
    { date: today, correct: 0, wrong: 0, skipped: 0 },
    { date: today, wrong: 3 },
  ]
  // 2 (floored 2.9) + 4 + 0 + 0 + 0 + 3
  assert.equal(answeredOn(history, "2026-12-20"), 9)
})

test("answeredOn returns zero for non-array history", () => {
  const entry = { date: localIso(2026, 12, 20), correct: 5 }
  for (const history of [null, undefined, "nope", 42, {}, { 0: entry, length: 1 }, entry]) {
    assert.equal(answeredOn(history, "2026-12-20"), 0)
  }
})

test("usePlan starts with defaults in Node and updates the exam date and goal", () => {
  const store = usePlan()
  const { plan, setExamDate, setDailyGoal } = store
  assert.equal(usePlan().plan, plan)
  assert.deepEqual(plan.value, { examDate: "", dailyGoal: 20 })

  const first = plan.value
  setExamDate("2026-12-31")
  assert.deepEqual(plan.value, { examDate: "2026-12-31", dailyGoal: 20 })
  assert.notEqual(plan.value, first)

  setExamDate("nope")
  assert.deepEqual(plan.value, { examDate: "", dailyGoal: 20 })

  setExamDate("2026-12-31")
  setExamDate("2026-02-30")
  assert.deepEqual(plan.value, { examDate: "", dailyGoal: 20 })

  setExamDate("2026-12-31")
  setDailyGoal(30)
  assert.deepEqual(plan.value, { examDate: "2026-12-31", dailyGoal: 30 })

  setDailyGoal(7)
  assert.deepEqual(plan.value, { examDate: "2026-12-31", dailyGoal: 7 })

  setDailyGoal(1)
  assert.deepEqual(plan.value, { examDate: "2026-12-31", dailyGoal: 1 })

  setDailyGoal(200)
  assert.deepEqual(plan.value, { examDate: "2026-12-31", dailyGoal: 200 })

  setDailyGoal(201)
  assert.deepEqual(plan.value, { examDate: "2026-12-31", dailyGoal: 20 })

  setDailyGoal(30)
  setDailyGoal(2.5)
  assert.deepEqual(plan.value, { examDate: "2026-12-31", dailyGoal: 20 })

  setDailyGoal(30)
  setDailyGoal("x")
  assert.deepEqual(plan.value, { examDate: "2026-12-31", dailyGoal: 20 })

  setDailyGoal("30")
  assert.deepEqual(plan.value, { examDate: "2026-12-31", dailyGoal: 20 })
})

test("usePlan loads, persists and normalizes through localStorage when it is available", async () => {
  const store = fakeStorage({
    [PLAN_KEY]: JSON.stringify({ examDate: "2026-12-31", dailyGoal: 30 }),
  })
  globalThis.localStorage = store
  try {
    const stored = await import("../src/game/plan.js?stored")
    const { plan, setExamDate, setDailyGoal } = stored.usePlan()
    assert.deepEqual(plan.value, { examDate: "2026-12-31", dailyGoal: 30 })

    setDailyGoal(50)
    assert.deepEqual(plan.value, { examDate: "2026-12-31", dailyGoal: 50 })
    assert.deepEqual(JSON.parse(store.getItem(PLAN_KEY)), { examDate: "2026-12-31", dailyGoal: 50 })

    setExamDate("2027-01-15")
    assert.deepEqual(JSON.parse(store.getItem(PLAN_KEY)), { examDate: "2027-01-15", dailyGoal: 50 })

    setExamDate("2026-02-30")
    assert.deepEqual(plan.value, { examDate: "", dailyGoal: 50 })
    assert.deepEqual(JSON.parse(store.getItem(PLAN_KEY)), { examDate: "", dailyGoal: 50 })

    setDailyGoal(-5)
    assert.deepEqual(plan.value, { examDate: "", dailyGoal: 20 })
    assert.deepEqual(JSON.parse(store.getItem(PLAN_KEY)), { examDate: "", dailyGoal: 20 })
  } finally {
    delete globalThis.localStorage
  }
})

test("usePlan tolerates missing, corrupt or partially invalid stored plans", async () => {
  try {
    globalThis.localStorage = fakeStorage()
    const missing = await import("../src/game/plan.js?missing")
    assert.deepEqual(missing.usePlan().plan.value, { examDate: "", dailyGoal: 20 })

    globalThis.localStorage = fakeStorage({ [PLAN_KEY]: "{not json" })
    const corrupt = await import("../src/game/plan.js?corrupt")
    assert.deepEqual(corrupt.usePlan().plan.value, { examDate: "", dailyGoal: 20 })

    globalThis.localStorage = fakeStorage({ [PLAN_KEY]: "null" })
    const nul = await import("../src/game/plan.js?null")
    assert.deepEqual(nul.usePlan().plan.value, { examDate: "", dailyGoal: 20 })

    globalThis.localStorage = fakeStorage({ [PLAN_KEY]: JSON.stringify("nope") })
    const scalar = await import("../src/game/plan.js?scalar")
    assert.deepEqual(scalar.usePlan().plan.value, { examDate: "", dailyGoal: 20 })

    globalThis.localStorage = fakeStorage({ [PLAN_KEY]: JSON.stringify([1, 2]) })
    const array = await import("../src/game/plan.js?array")
    assert.deepEqual(array.usePlan().plan.value, { examDate: "", dailyGoal: 20 })

    globalThis.localStorage = fakeStorage({
      [PLAN_KEY]: JSON.stringify({ examDate: "2026-02-30", dailyGoal: "30" }),
    })
    const invalid = await import("../src/game/plan.js?invalid")
    assert.deepEqual(invalid.usePlan().plan.value, { examDate: "", dailyGoal: 20 })

    globalThis.localStorage = fakeStorage({
      [PLAN_KEY]: JSON.stringify({ examDate: "2027-03-01", extra: "ignored" }),
    })
    const partial = await import("../src/game/plan.js?partial")
    assert.deepEqual(partial.usePlan().plan.value, { examDate: "2027-03-01", dailyGoal: 20 })
  } finally {
    delete globalThis.localStorage
  }
})

test("usePlan keeps working in memory when storage is blocked", async () => {
  const blocked = {
    getItem() {
      throw new Error("blocked")
    },
    setItem() {
      throw new Error("blocked")
    },
  }
  globalThis.localStorage = blocked
  try {
    const unblocked = await import("../src/game/plan.js?blocked")
    const { plan, setExamDate, setDailyGoal } = unblocked.usePlan()
    assert.deepEqual(plan.value, { examDate: "", dailyGoal: 20 })

    assert.doesNotThrow(() => setExamDate("2026-12-31"))
    assert.deepEqual(plan.value, { examDate: "2026-12-31", dailyGoal: 20 })

    assert.doesNotThrow(() => setDailyGoal(30))
    assert.deepEqual(plan.value, { examDate: "2026-12-31", dailyGoal: 30 })
  } finally {
    delete globalThis.localStorage
  }
})

test("usePlan updates in memory when only writes are blocked", async () => {
  const writes = []
  const readOnly = {
    getItem: (key) => (key === PLAN_KEY ? JSON.stringify({ examDate: "2026-11-30", dailyGoal: 10 }) : null),
    setItem: (key, value) => {
      writes.push([key, value])
      throw new Error("quota exceeded")
    },
  }
  globalThis.localStorage = readOnly
  try {
    const loaded = await import("../src/game/plan.js?readonly")
    const { plan, setDailyGoal } = loaded.usePlan()
    assert.deepEqual(plan.value, { examDate: "2026-11-30", dailyGoal: 10 })

    assert.doesNotThrow(() => setDailyGoal(30))
    assert.deepEqual(plan.value, { examDate: "2026-11-30", dailyGoal: 30 })
    assert.deepEqual(writes, [[PLAN_KEY, JSON.stringify({ examDate: "2026-11-30", dailyGoal: 30 })]])
  } finally {
    delete globalThis.localStorage
  }
})
