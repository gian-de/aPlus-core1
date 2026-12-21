import test from "node:test"
import assert from "node:assert/strict"
import { INTERVALS, addDays, dueCardIds, isDue, nextReview, useSrs } from "../src/game/srs.js"
import { dayKey } from "../src/game/streak.js"

function fakeStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  }
}

test("INTERVALS maps boxes to days until the next review", () => {
  assert.deepEqual(INTERVALS, [0, 1, 3, 7, 14])
})

test("addDays moves forward across days, months, years, and the extra day", () => {
  assert.equal(addDays("2026-12-21", 0), "2026-12-21")
  assert.equal(addDays("2026-12-21", 1), "2026-12-22")
  assert.equal(addDays("2026-12-21", 3), "2026-12-24")
  assert.equal(addDays("2026-12-21", 7), "2026-12-28")
  assert.equal(addDays("2026-12-21", 14), "2027-01-04")
  assert.equal(addDays("2026-01-31", 1), "2026-02-01")
  assert.equal(addDays("2026-03-31", -1), "2026-03-30")
  assert.equal(addDays("2026-12-31", 1), "2027-01-01")
  assert.equal(addDays("2025-12-31", 1), "2026-01-01")
  assert.equal(addDays("2026-01-01", 365), "2027-01-01")
  assert.equal(addDays("2024-02-28", 1), "2024-02-29")
  assert.equal(addDays("2024-02-28", 2), "2024-03-01")
  assert.equal(addDays("2024-02-29", 1), "2024-03-01")
  assert.equal(addDays("2025-02-28", 1), "2025-03-01")
  assert.equal(addDays("2100-02-28", 1), "2100-03-01")
  assert.equal(addDays("2024-02-29", 365), "2025-02-28")
  assert.equal(addDays("2024-02-29", 1461), "2028-02-29")
})

test("addDays moves backward across days, months, and years", () => {
  assert.equal(addDays("2026-12-21", -1), "2026-12-20")
  assert.equal(addDays("2026-12-21", -21), "2026-11-30")
  assert.equal(addDays("2027-01-01", -1), "2026-12-31")
  assert.equal(addDays("2026-01-01", -1), "2025-12-31")
  assert.equal(addDays("2024-03-01", -1), "2024-02-29")
  assert.equal(addDays("2025-03-01", -1), "2025-02-28")
  assert.equal(addDays("2026-01-01", -365), "2025-01-01")
  assert.equal(addDays("2026-12-21", -14), "2026-12-07")
})

test("addDays is unaffected by daylight saving changes", () => {
  assert.equal(addDays("2026-03-07", 1), "2026-03-08")
  assert.equal(addDays("2026-03-08", 1), "2026-03-09")
  assert.equal(addDays("2026-03-07", 2), "2026-03-09")
  assert.equal(addDays("2026-10-31", 1), "2026-11-01")
  assert.equal(addDays("2026-11-01", 1), "2026-11-02")
  assert.equal(addDays("2026-10-31", 2), "2026-11-02")
})

test("addDays returns null for invalid keys or non-integer days", () => {
  const badKeys = [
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
    ["2026-12-21"],
  ]
  for (const key of badKeys) {
    assert.equal(addDays(key, 1), null, `${String(key)} as day`)
    assert.equal(addDays(key, 0), null, `${String(key)} as day with zero`)
  }
  for (const days of [1.5, -0.5, "1", null, undefined, NaN, Infinity, -Infinity, true]) {
    assert.equal(addDays("2026-12-21", days), null, `${String(days)} as days`)
  }
  assert.equal(addDays(null, undefined), null)
})

test("nextReview advances a new card through the boxes on correct answers", () => {
  assert.deepEqual(nextReview(undefined, "correct", "2026-12-21"), { box: 1, due: "2026-12-22" })
  assert.deepEqual(nextReview(null, "correct", "2026-12-21"), { box: 1, due: "2026-12-22" })
  assert.deepEqual(nextReview({ box: 1, due: "2026-12-22" }, "correct", "2026-12-22"), {
    box: 2,
    due: "2026-12-25",
  })
  assert.deepEqual(nextReview({ box: 2, due: "2026-12-25" }, "correct", "2026-12-25"), {
    box: 3,
    due: "2027-01-01",
  })
  assert.deepEqual(nextReview({ box: 3, due: "2027-01-01" }, "correct", "2027-01-01"), {
    box: 4,
    due: "2027-01-15",
  })
  assert.deepEqual(nextReview({ box: 4, due: "2027-01-15" }, "correct", "2027-01-15"), {
    box: 4,
    due: "2027-01-29",
  })
  assert.deepEqual(nextReview({ box: 4, due: "2020-01-01" }, "correct", "2026-03-07"), {
    box: 4,
    due: "2026-03-21",
  })
})

test("nextReview resets to box 0 due today on wrong or skipped from any box", () => {
  for (let box = 0; box <= 4; box += 1) {
    const prev = { box, due: "2026-12-24" }
    assert.deepEqual(nextReview(prev, "wrong", "2026-12-25"), { box: 0, due: "2026-12-25" }, `wrong from box ${box}`)
    assert.deepEqual(nextReview(prev, "skipped", "2026-12-25"), { box: 0, due: "2026-12-25" }, `skipped from box ${box}`)
  }
  assert.deepEqual(nextReview(undefined, "wrong", "2026-12-25"), { box: 0, due: "2026-12-25" })
  assert.deepEqual(nextReview(undefined, "skipped", "2026-12-25"), { box: 0, due: "2026-12-25" })
  assert.deepEqual(nextReview("garbage", "wrong", "2026-12-25"), { box: 0, due: "2026-12-25" })
})

test("nextReview normalizes malformed previous boxes", () => {
  const due = "2026-12-24"
  for (const box of ["2", 1.5, NaN, Infinity, null, undefined, {}, [], true, "4"]) {
    assert.deepEqual(
      nextReview({ box, due }, "correct", "2026-12-21"),
      { box: 1, due: "2026-12-22" },
      `box ${String(box)}`,
    )
  }
  assert.deepEqual(nextReview({ box: 0, due }, "correct", "2026-12-21"), { box: 1, due: "2026-12-22" })
  assert.deepEqual(nextReview({ box: -1, due }, "correct", "2026-12-21"), { box: 1, due: "2026-12-22" })
  assert.deepEqual(nextReview({ box: -10, due }, "correct", "2026-12-21"), { box: 1, due: "2026-12-22" })
  assert.deepEqual(nextReview({ box: 4, due }, "correct", "2026-12-21"), { box: 4, due: "2027-01-04" })
  assert.deepEqual(nextReview({ box: 9, due }, "correct", "2026-12-21"), { box: 4, due: "2027-01-04" })
  for (const prev of [null, undefined, "nope", 42, [], true, {}, { due }]) {
    assert.deepEqual(nextReview(prev, "correct", "2026-12-21"), { box: 1, due: "2026-12-22" }, `prev ${String(prev)}`)
  }
  assert.deepEqual(nextReview({ box: 2 }, "correct", "2026-12-21"), { box: 3, due: "2026-12-28" })
  assert.deepEqual(nextReview({ box: 9, due }, "later", "2026-12-21"), { box: 4, due })
  assert.deepEqual(nextReview({ box: -3, due }, "later", "2026-12-21"), { box: 0, due })
  assert.deepEqual(nextReview({ box: "2", due }, "later", "2026-12-21"), { box: 0, due })
})

test("nextReview returns the normalized previous record for an unknown outcome", () => {
  const prev = { box: 2, due: "2026-12-24" }
  const kept = nextReview(prev, "later", "2026-12-21")
  assert.deepEqual(kept, { box: 2, due: "2026-12-24" })
  assert.notEqual(kept, prev)
  assert.deepEqual(nextReview({ box: 4, due: "2026-12-24", extra: true }, undefined, "2026-12-21"), {
    box: 4,
    due: "2026-12-24",
  })
  assert.deepEqual(nextReview({ box: 1, due: "2026-12-24" }, "other", "not-a-day"), {
    box: 1,
    due: "2026-12-24",
  })
  for (const bad of [{ due: "2026-02-30", box: 1 }, { box: 1 }, {}, null, undefined, "nope", 42, []]) {
    assert.equal(nextReview(bad, "later", "2026-12-21"), null, `prev ${String(bad)}`)
  }
})

test("nextReview returns null for known outcomes on invalid days", () => {
  const badDays = ["2026-02-30", "2026-13-01", "2026-12-21T00:00:00", "2026-1-1", "nope", "", null, undefined, 20261221]
  for (const today of badDays) {
    for (const outcome of ["correct", "wrong", "skipped"]) {
      assert.equal(nextReview({ box: 2, due: "2026-12-24" }, outcome, today), null, `${outcome} on ${String(today)}`)
    }
  }
})

test("isDue is true for records due today or earlier", () => {
  assert.equal(isDue({ box: 0, due: "2026-12-21" }, "2026-12-21"), true)
  assert.equal(isDue({ box: 1, due: "2026-12-20" }, "2026-12-21"), true)
  assert.equal(isDue({ box: 4, due: "2025-12-31" }, "2026-01-01"), true)
  assert.equal(isDue({ box: 4, due: "2020-02-29" }, "2026-12-21"), true)
  assert.equal(isDue({ due: "2026-12-21" }, "2026-12-21"), true)
})

test("isDue is false for future, invalid, or missing records", () => {
  assert.equal(isDue({ box: 0, due: "2026-12-22" }, "2026-12-21"), false)
  assert.equal(isDue({ box: 0, due: "2027-01-01" }, "2026-12-31"), false)
  const badRecords = [
    null,
    undefined,
    {},
    "2026-12-21",
    42,
    [],
    [{ due: "2026-12-21" }],
    { due: "2026-02-30" },
    { due: 20261221 },
    { due: "2026-1-1" },
    { box: 1, due: "2026-12-21T00:00:00" },
  ]
  for (const record of badRecords) {
    assert.equal(isDue(record, "2026-12-21"), false, `record ${JSON.stringify(record)}`)
  }
  for (const today of ["2026-02-30", "nope", "", null, undefined, 20261221]) {
    assert.equal(isDue({ box: 0, due: "2026-12-21" }, today), false, `today ${String(today)}`)
  }
})

test("dueCardIds returns due cards sorted by due, box, then card id", () => {
  const store = {
    "card-z": { box: 1, due: "2026-12-21" },
    "card-a": { box: 2, due: "2026-12-21" },
    "card-b": { box: 0, due: "2026-12-21" },
    "card-old": { box: 3, due: "2026-12-19" },
    "card-old-b": { box: 1, due: "2026-12-19" },
    "card-future": { box: 0, due: "2026-12-22" },
    "card-bad": { box: 0, due: "2026-02-30" },
    "card-missing": { box: 0 },
    "card-null": null,
    "card-string": "2026-12-21",
    "card-future-old": { box: 0, due: "2027-01-01" },
  }
  const keys = Object.keys(store)
  assert.deepEqual(dueCardIds(store, "2026-12-21"), [
    "card-old-b",
    "card-old",
    "card-b",
    "card-z",
    "card-a",
  ])
  assert.deepEqual(Object.keys(store), keys)
  assert.deepEqual(dueCardIds(store, "2026-12-18"), [])
  assert.deepEqual(dueCardIds(store, "2027-01-01"), [
    "card-old-b",
    "card-old",
    "card-b",
    "card-z",
    "card-a",
    "card-future",
    "card-future-old",
  ])
  assert.deepEqual(dueCardIds(store, "2026-02-30"), [])
})

test("dueCardIds breaks ties by normalized box and then card id", () => {
  const store = {
    "card-c": { box: 1, due: "2026-12-21" },
    "card-a": { box: 1, due: "2026-12-21" },
    "card-b": { box: 1, due: "2026-12-21" },
    "card-bad-box": { box: "9", due: "2026-12-21" },
    "card-high": { box: 7, due: "2026-12-21" },
    "card-low": { box: -2, due: "2026-12-21" },
  }
  assert.deepEqual(dueCardIds(store, "2026-12-21"), [
    "card-bad-box",
    "card-low",
    "card-a",
    "card-b",
    "card-c",
    "card-high",
  ])
})

test("dueCardIds ignores non-object stores", () => {
  for (const store of [null, undefined, [], "2026-12-21", 42, true]) {
    assert.deepEqual(dueCardIds(store, "2026-12-21"), [], `store ${String(store)}`)
  }
  assert.deepEqual(dueCardIds({}, "2026-12-21"), [])
  assert.deepEqual(dueCardIds({ a: { box: 0, due: "2026-12-21" } }, "nope"), [])
})

test("useSrs starts empty in Node and tracks each card's box and due day", () => {
  const { srs, record, clear } = useSrs()
  clear()
  assert.deepEqual(srs.value, {})

  record("card-1", "correct", "2026-12-21")
  assert.deepEqual(srs.value, { "card-1": { box: 1, due: "2026-12-22" } })
  const first = srs.value

  record("card-1", "correct", "2026-12-22")
  assert.deepEqual(srs.value, { "card-1": { box: 2, due: "2026-12-25" } })
  assert.notEqual(srs.value, first)
  assert.deepEqual(first, { "card-1": { box: 1, due: "2026-12-22" } })

  record("card-1", "wrong", "2026-12-25")
  assert.deepEqual(srs.value, { "card-1": { box: 0, due: "2026-12-25" } })

  record("card-1", "skipped", "2026-12-25")
  assert.deepEqual(srs.value, { "card-1": { box: 0, due: "2026-12-25" } })

  record("card-1", "correct", "2026-12-25")
  assert.deepEqual(srs.value, { "card-1": { box: 1, due: "2026-12-26" } })
  record("card-1", "correct", "2026-12-26")
  assert.deepEqual(srs.value, { "card-1": { box: 2, due: "2026-12-29" } })
  record("card-1", "skipped", "2026-12-29")
  assert.deepEqual(srs.value, { "card-1": { box: 0, due: "2026-12-29" } })

  record("card-2", "correct", "2026-12-29")
  assert.deepEqual(srs.value, {
    "card-1": { box: 0, due: "2026-12-29" },
    "card-2": { box: 1, due: "2026-12-30" },
  })

  record("card-1", "correct", "2026-12-29")
  record("card-1", "correct", "2026-12-30")
  assert.deepEqual(srs.value["card-1"], { box: 2, due: "2027-01-02" })
  assert.deepEqual(srs.value["card-2"], { box: 1, due: "2026-12-30" })

  record("constructor", "correct", "2026-12-30")
  assert.deepEqual(srs.value["constructor"], { box: 1, due: "2026-12-31" })

  record("card-default", "wrong")
  assert.deepEqual(srs.value["card-default"], { box: 0, due: dayKey() })
})

test("useSrs ignores invalid ids, outcomes, and days", () => {
  const { srs, record, clear } = useSrs()
  clear()
  record("card-1", "correct", "2026-12-21")
  record("card-1", "correct", "2026-12-22")
  const before = srs.value
  assert.deepEqual(before, { "card-1": { box: 2, due: "2026-12-25" } })

  for (const cardId of ["", null, undefined, 42, {}, ["card-1"], true]) {
    record(cardId, "correct", "2026-12-25")
  }
  for (const outcome of ["maybe", "Correct", "", null, undefined, 1, true]) {
    record("card-1", outcome, "2026-12-25")
  }
  for (const today of ["2026-02-30", "nope", "", null, 20261225]) {
    record("card-1", "correct", today)
  }
  record("card-1", "correct", "2026-12-25T00:00:00")

  assert.equal(srs.value, before)
  assert.deepEqual(srs.value, { "card-1": { box: 2, due: "2026-12-25" } })
})

test("useSrs clear empties the map with a fresh object each time", () => {
  const { srs, record, clear } = useSrs()
  clear()
  record("card-1", "correct", "2026-12-21")
  const filled = srs.value
  assert.ok(Object.keys(filled).length > 0)

  clear()
  assert.deepEqual(srs.value, {})
  const cleared = srs.value
  assert.notEqual(cleared, filled)

  clear()
  assert.deepEqual(srs.value, {})
  assert.notEqual(srs.value, cleared)
  assert.deepEqual(filled, { "card-1": { box: 1, due: "2026-12-22" } })

  const other = useSrs()
  assert.equal(other.srs, srs)
})

test("useSrs loads, normalizes, and saves through localStorage when it is available", async () => {
  const store = fakeStorage({
    "aplus-core1-srs": JSON.stringify({
      "card-1": { box: 2, due: "2026-12-25" },
      "card-high": { box: 9, due: "2026-12-22" },
      "card-low": { box: -2, due: "2026-12-22" },
      "card-string": { box: "3", due: "2026-12-22" },
      "card-float": { box: 1.5, due: "2026-12-22" },
      "card-bad-due": { box: 1, due: "2026-02-30" },
      "card-no-due": { box: 1 },
      "card-array": [1, 2],
      "card-null": null,
      "card-text": "2026-12-22",
      "": { box: 1, due: "2026-12-22" },
    }),
  })
  globalThis.localStorage = store
  try {
    const { useSrs: useStoredSrs } = await import("../src/game/srs.js?stored")
    const { srs, record, clear } = useStoredSrs()
    assert.deepEqual(srs.value, {
      "card-1": { box: 2, due: "2026-12-25" },
      "card-high": { box: 4, due: "2026-12-22" },
      "card-low": { box: 0, due: "2026-12-22" },
      "card-string": { box: 0, due: "2026-12-22" },
      "card-float": { box: 0, due: "2026-12-22" },
    })
    assert.deepEqual(dueCardIds(srs.value, "2026-12-22"), [
      "card-float",
      "card-low",
      "card-string",
      "card-high",
    ])

    record("card-1", "correct", "2026-12-25")
    assert.deepEqual(srs.value["card-1"], { box: 3, due: "2027-01-01" })
    assert.equal(store.getItem("aplus-core1-srs"), JSON.stringify(srs.value))

    const before = srs.value
    record("card-new", "wrong", "2026-12-25")
    assert.notEqual(srs.value, before)
    assert.equal(before["card-new"], undefined)
    assert.deepEqual(srs.value["card-new"], { box: 0, due: "2026-12-25" })
    assert.deepEqual(JSON.parse(store.getItem("aplus-core1-srs")), srs.value)

    const snapshot = srs.value
    record("", "correct", "2026-12-25")
    record("card-1", "maybe", "2026-12-25")
    assert.equal(srs.value, snapshot)
    assert.deepEqual(JSON.parse(store.getItem("aplus-core1-srs")), snapshot)

    clear()
    assert.deepEqual(srs.value, {})
    assert.equal(store.getItem("aplus-core1-srs"), "{}")
  } finally {
    delete globalThis.localStorage
  }
})

test("useSrs tolerates corrupt, missing, or blocked storage", async () => {
  try {
    const cases = [
      ["corrupt", { "aplus-core1-srs": "{not json" }],
      ["null", { "aplus-core1-srs": "null" }],
      ["array", { "aplus-core1-srs": "[]" }],
      ["text", { "aplus-core1-srs": '"text"' }],
      ["number", { "aplus-core1-srs": "42" }],
      ["empty-object", { "aplus-core1-srs": "{}" }],
      ["missing", {}],
    ]
    let index = 0
    for (const [name, initial] of cases) {
      globalThis.localStorage = fakeStorage(initial)
      index += 1
      const mod = await import(`../src/game/srs.js?${name}-${index}`)
      assert.deepEqual(mod.useSrs().srs.value, {}, name)
    }

    const blocked = {
      getItem() {
        throw new Error("blocked")
      },
      setItem() {
        throw new Error("blocked")
      },
    }
    globalThis.localStorage = blocked
    const unblocked = await import("../src/game/srs.js?blocked")
    const { srs, record, clear } = unblocked.useSrs()
    assert.deepEqual(srs.value, {})
    record("card-1", "correct", "2026-12-21")
    assert.deepEqual(srs.value, { "card-1": { box: 1, due: "2026-12-22" } })
    clear()
    assert.deepEqual(srs.value, {})

    const readOnly = fakeStorage({
      "aplus-core1-srs": JSON.stringify({ "card-9": { box: 3, due: "2026-12-24" }, "card-gone": null }),
    })
    readOnly.setItem = () => {
      throw new Error("quota")
    }
    globalThis.localStorage = readOnly
    const readOnlyMod = await import("../src/game/srs.js?readonly")
    const readOnlySrs = readOnlyMod.useSrs()
    assert.deepEqual(readOnlySrs.srs.value, { "card-9": { box: 3, due: "2026-12-24" } })
    readOnlySrs.record("card-9", "correct", "2026-12-24")
    assert.deepEqual(readOnlySrs.srs.value, { "card-9": { box: 4, due: "2027-01-07" } })
    readOnlySrs.clear()
    assert.deepEqual(readOnlySrs.srs.value, {})
  } finally {
    delete globalThis.localStorage
  }
})
