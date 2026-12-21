import test from "node:test"
import assert from "node:assert/strict"
import { ACTIVITY_WEEKS, activityLevel, activityByDay } from "../src/game/activity.js"
import { dayKey } from "../src/game/streak.js"

const DEFAULT_DAYS = ACTIVITY_WEEKS * 7

function localIso(year, month, day, hour = 12, minute = 0) {
  return new Date(year, month - 1, day, hour, minute).toISOString()
}

function entry(year, month, day, correct = 0, wrong = 0, skipped = 0) {
  return { date: localIso(year, month, day), correct, wrong, skipped }
}

test("activityLevel maps play counts to five intensity levels", () => {
  assert.equal(ACTIVITY_WEEKS, 9)
  for (const count of [
    0,
    -1,
    -50,
    Number.NaN,
    "5",
    "10",
    null,
    undefined,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    {},
    true,
  ]) {
    assert.equal(activityLevel(count), 0, `count ${String(count)}`)
  }
  for (const count of [1, 5, 9]) assert.equal(activityLevel(count), 1, `count ${count}`)
  for (const count of [10, 17, 24]) assert.equal(activityLevel(count), 2, `count ${count}`)
  for (const count of [25, 36, 49]) assert.equal(activityLevel(count), 3, `count ${count}`)
  for (const count of [50, 100, 5000]) assert.equal(activityLevel(count), 4, `count ${count}`)
})

test("activityByDay returns ACTIVITY_WEEKS * 7 days ending today by default", () => {
  const today = "2026-12-21"
  const days = activityByDay([], today)
  assert.equal(days.length, DEFAULT_DAYS)
  assert.equal(DEFAULT_DAYS, 63)
  assert.equal(days[0].day, "2026-10-20")
  assert.equal(days[DEFAULT_DAYS - 1].day, today)
  assert.equal(new Set(days.map((day) => day.day)).size, DEFAULT_DAYS)
  days.forEach((day, index) => {
    assert.deepEqual(day, { day: day.day, count: 0, level: 0 })
    if (index > 0) assert.ok(days[index - 1].day < day.day, `ascending at ${index}`)
  })

  const implicit = activityByDay([])
  assert.equal(implicit.length, DEFAULT_DAYS)
  assert.equal(implicit[implicit.length - 1].day, dayKey())
})

test("activityByDay honors custom day counts and stays chronological", () => {
  assert.deepEqual(activityByDay([], "2026-12-21", 3), [
    { day: "2026-12-19", count: 0, level: 0 },
    { day: "2026-12-20", count: 0, level: 0 },
    { day: "2026-12-21", count: 0, level: 0 },
  ])
  const fourteen = activityByDay([], "2026-12-21", 14)
  assert.equal(fourteen.length, 14)
  assert.equal(fourteen[0].day, "2026-12-08")
  assert.equal(fourteen[13].day, "2026-12-21")
  assert.deepEqual(activityByDay([], "2026-12-21", 1), [{ day: "2026-12-21", count: 0, level: 0 }])
})

test("activityByDay sums all outcomes per local day and assigns a level", () => {
  const history = [
    entry(2026, 12, 21, 4, 3, 2),
    entry(2026, 12, 21, 1, 0, 0),
    { date: localIso(2026, 12, 20, 9), correct: 10, wrong: 5, skipped: 5 },
    entry(2026, 12, 19, 10, 10, 5),
    entry(2026, 12, 18, 20, 20, 10),
    entry(2026, 12, 17, 0, 0, 1),
  ]
  assert.deepEqual(activityByDay(history, "2026-12-21", 5), [
    { day: "2026-12-17", count: 1, level: 1 },
    { day: "2026-12-18", count: 50, level: 4 },
    { day: "2026-12-19", count: 25, level: 3 },
    { day: "2026-12-20", count: 20, level: 2 },
    { day: "2026-12-21", count: 10, level: 2 },
  ])
})

test("activityByDay ignores entries outside the window and attributes by local calendar day", () => {
  const history = [
    entry(2026, 12, 18, 50, 0, 0),
    entry(2026, 12, 22, 50, 0, 0),
    entry(2026, 12, 20, 1, 0, 0),
    { date: localIso(2026, 12, 21, 0, 0), correct: 2, wrong: 0, skipped: 0 },
    { date: localIso(2026, 12, 21, 23, 59), correct: 3, wrong: 0, skipped: 0 },
    { date: localIso(2026, 12, 20, 23, 59), correct: 1, wrong: 0, skipped: 0 },
  ]
  assert.deepEqual(activityByDay(history, "2026-12-21", 2), [
    { day: "2026-12-20", count: 2, level: 1 },
    { day: "2026-12-21", count: 5, level: 1 },
  ])
})

test("activityByDay crosses month, year, and leap-day boundaries", () => {
  assert.deepEqual(
    activityByDay([], "2024-03-01", 4).map((item) => item.day),
    ["2024-02-27", "2024-02-28", "2024-02-29", "2024-03-01"],
  )
  assert.deepEqual(
    activityByDay([], "2023-03-01", 3).map((item) => item.day),
    ["2023-02-27", "2023-02-28", "2023-03-01"],
  )
  assert.deepEqual(
    activityByDay([], "2026-01-01", 3).map((item) => item.day),
    ["2025-12-30", "2025-12-31", "2026-01-01"],
  )
  assert.deepEqual(
    activityByDay([], "2025-01-01", 2).map((item) => item.day),
    ["2024-12-31", "2025-01-01"],
  )

  const leap = activityByDay(
    [entry(2024, 2, 29, 10, 0, 0), entry(2024, 3, 1, 1, 0, 0), entry(2024, 2, 28, 0, 1, 0)],
    "2024-03-01",
    3,
  )
  assert.deepEqual(leap, [
    { day: "2024-02-28", count: 1, level: 1 },
    { day: "2024-02-29", count: 10, level: 2 },
    { day: "2024-03-01", count: 1, level: 1 },
  ])
})

test("activityByDay returns an empty list for an invalid today key", () => {
  const history = [entry(2026, 12, 20, 5, 0, 0)]
  for (const today of [
    "",
    "2026-12-21T00:00:00.000Z",
    "2026-2-3",
    "2026-02-30",
    "2026-13-01",
    "2026-00-10",
    "2025-02-29",
    "not-a-day",
    null,
    20261221,
    {},
  ]) {
    assert.deepEqual(activityByDay(history, today), [], `today ${String(today)}`)
    assert.deepEqual(activityByDay(history, today, 3), [], `today ${String(today)} days 3`)
  }
  assert.deepEqual(activityByDay(history, "2026-02-30", 0), [])
})

test("activityByDay falls back to the default length for invalid days and clamps to 365", () => {
  const today = "2026-12-21"
  for (const days of [0, -1, -30, 2.5, Number.NaN, Number.POSITIVE_INFINITY, "7", null, {}]) {
    const result = activityByDay([], today, days)
    assert.equal(result.length, DEFAULT_DAYS, `days ${String(days)}`)
    assert.equal(result[0].day, "2026-10-20")
    assert.equal(result[result.length - 1].day, today)
  }
  const clamped = activityByDay([], today, 400)
  assert.equal(clamped.length, 365)
  assert.equal(clamped[0].day, "2025-12-22")
  assert.equal(clamped[364].day, today)
  assert.equal(new Set(clamped.map((day) => day.day)).size, 365)
  assert.equal(activityByDay([], today, 365).length, 365)
  assert.equal(activityByDay([], today, 366).length, 365)
})

test("activityByDay ignores junk counts and malformed entries", () => {
  const history = [
    null,
    undefined,
    "nope",
    42,
    [],
    {},
    { correct: 50, wrong: 50, skipped: 50 },
    { date: 12345, correct: 50 },
    { date: "", correct: 50 },
    { date: "not-a-date", correct: 50 },
    { date: localIso(2026, 12, 21), correct: "5", wrong: "10", skipped: "3" },
    { date: localIso(2026, 12, 21), correct: -2, wrong: -1, skipped: -100 },
    {
      date: localIso(2026, 12, 21),
      correct: Number.NaN,
      wrong: Number.POSITIVE_INFINITY,
      skipped: Number.NEGATIVE_INFINITY,
    },
    { date: localIso(2026, 12, 21), correct: null, wrong: undefined, skipped: true },
    { date: localIso(2026, 12, 20), correct: 2.9, wrong: 1.9, skipped: 0.5 },
    { date: localIso(2026, 12, 19), correct: 3, wrong: "oops", skipped: 2 },
    { date: localIso(2026, 12, 18), correct: "bad", wrong: -5, skipped: Number.NaN },
  ]
  assert.deepEqual(activityByDay(history, "2026-12-21", 3), [
    { day: "2026-12-19", count: 5, level: 1 },
    { day: "2026-12-20", count: 3, level: 1 },
    { day: "2026-12-21", count: 0, level: 0 },
  ])
})

test("activityByDay treats non-array history as no activity", () => {
  const today = "2026-12-21"
  for (const history of [null, undefined, "nope", 42, {}, { length: 3 }]) {
    const days = activityByDay(history, today, 4)
    assert.equal(days.length, 4)
    assert.deepEqual(
      days.map((day) => [day.day, day.count, day.level]),
      [
        ["2026-12-18", 0, 0],
        ["2026-12-19", 0, 0],
        ["2026-12-20", 0, 0],
        ["2026-12-21", 0, 0],
      ],
    )
  }
})
