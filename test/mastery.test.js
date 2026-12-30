import test from "node:test"
import assert from "node:assert/strict"
import { DEFAULT_MASTERY, MASTERY_OPTIONS, useMastery } from "../src/game/mastery.js"
import { loadSettings, saveSettings } from "../src/game/settings.js"
import { STYLE_IDS } from "../src/game/questions.js"

function fakeStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  }
}

test("mastery exports the threshold options and default", () => {
  assert.deepEqual(MASTERY_OPTIONS, [2, 3, 4])
  assert.equal(DEFAULT_MASTERY, 4)
})

test("record masters a card on the 4th consecutive correct answer", () => {
  const { progress, record, reset } = useMastery()
  reset()

  assert.equal(record("card-1", "correct"), false)
  assert.deepEqual(progress.value, { "card-1": 1 })
  assert.equal(record("card-1", "correct", 4), false)
  assert.deepEqual(progress.value, { "card-1": 2 })
  assert.equal(record("card-1", "correct", 4), false)
  assert.deepEqual(progress.value, { "card-1": 3 })

  assert.equal(record("card-1", "correct", 4), true)
  assert.deepEqual(progress.value, {})
  assert.equal(Object.hasOwn(progress.value, "card-1"), false)
  assert.equal(progress.value["card-1"], undefined)

  assert.equal(record("card-1", "correct", 4), false)
  assert.deepEqual(progress.value, { "card-1": 1 })
})

test("record masters exactly on the Nth correct answer for every allowed threshold", () => {
  const { progress, record, reset } = useMastery()
  for (const threshold of MASTERY_OPTIONS) {
    reset()
    for (let count = 1; count < threshold; count += 1) {
      assert.equal(record("card-x", "correct", threshold), false, `threshold ${threshold} count ${count}`)
      assert.equal(progress.value["card-x"], count)
    }
    assert.equal(record("card-x", "correct", threshold), true, `threshold ${threshold} final`)
    assert.deepEqual(progress.value, {})
  }
})

test("record falls back to the default threshold for invalid values", () => {
  const { progress, record, reset } = useMastery()
  for (const threshold of [1, 5, "3", null, undefined, NaN, 2.5, 0, -4, {}, [2]]) {
    reset()
    assert.equal(record("card-x", "correct", threshold), false, `threshold ${String(threshold)} #1`)
    assert.equal(record("card-x", "correct", threshold), false, `threshold ${String(threshold)} #2`)
    assert.equal(record("card-x", "correct", threshold), false, `threshold ${String(threshold)} #3`)
    assert.equal(progress.value["card-x"], 3, `threshold ${String(threshold)} count`)
    assert.equal(record("card-x", "correct", threshold), true, `threshold ${String(threshold)} #4`)
    assert.deepEqual(progress.value, {})
  }
})

test("wrong and skipped answers reset a card's consecutive count", () => {
  const { progress, record, reset } = useMastery()
  reset()

  assert.equal(record("card-1", "correct", 4), false)
  assert.equal(record("card-1", "correct", 4), false)
  assert.deepEqual(progress.value, { "card-1": 2 })
  assert.equal(record("card-1", "wrong", 4), false)
  assert.deepEqual(progress.value, {})
  assert.equal(Object.hasOwn(progress.value, "card-1"), false)

  assert.equal(record("card-1", "correct", 4), false)
  assert.deepEqual(progress.value, { "card-1": 1 })
  assert.equal(record("card-1", "skipped", 4), false)
  assert.deepEqual(progress.value, {})

  assert.equal(record("card-1", "correct", 4), false)
  assert.deepEqual(progress.value, { "card-1": 1 })
  assert.equal(record("card-1", "correct", 4), false)
  assert.equal(record("card-1", "correct", 4), false)

  assert.equal(record("card-1", "wrong", 4), false)
  assert.equal(record("card-1", "correct", 4), false)
  assert.deepEqual(progress.value, { "card-1": 1 })
})

test("wrong or skipped without a stored count leaves progress unchanged", () => {
  const { progress, record, reset } = useMastery()
  reset()
  record("card-1", "correct", 4)
  const before = progress.value

  assert.equal(record("card-2", "wrong", 4), false)
  assert.equal(record("card-2", "skipped", 4), false)
  assert.equal(progress.value, before)
  assert.deepEqual(progress.value, { "card-1": 1 })

  reset()
  assert.equal(record("card-1", "wrong", 4), false)
  assert.equal(record("card-1", "skipped", 4), false)
  assert.deepEqual(progress.value, {})
})

test("unknown outcomes and invalid card ids are ignored", () => {
  const { progress, record, reset } = useMastery()
  reset()
  record("card-1", "correct", 4)
  const before = progress.value

  for (const outcome of ["maybe", "Correct", "", null, undefined, 1, true, "mastered"]) {
    assert.equal(record("card-1", outcome, 4), false, `outcome ${String(outcome)}`)
  }
  for (const cardId of ["", null, undefined, 42, {}, ["card-1"], true]) {
    assert.equal(record(cardId, "correct", 4), false, `cardId ${String(cardId)}`)
    assert.equal(record(cardId, "wrong", 4), false, `cardId ${String(cardId)} wrong`)
    assert.equal(record(cardId, "skipped", 4), false, `cardId ${String(cardId)} skipped`)
  }

  assert.equal(progress.value, before)
  assert.deepEqual(progress.value, { "card-1": 1 })
})

test("consecutive counts are tracked independently per card", () => {
  const { progress, record, reset } = useMastery()
  reset()

  assert.equal(record("card-a", "correct", 3), false)
  assert.equal(record("card-b", "correct", 3), false)
  assert.equal(record("card-a", "correct", 3), false)
  assert.equal(record("card-c", "correct", 3), false)
  assert.deepEqual(progress.value, { "card-a": 2, "card-b": 1, "card-c": 1 })

  assert.equal(record("card-b", "wrong", 3), false)
  assert.deepEqual(progress.value, { "card-a": 2, "card-c": 1 })

  assert.equal(record("card-a", "correct", 3), true)
  assert.deepEqual(progress.value, { "card-c": 1 })

  assert.equal(record("card-b", "correct", 3), false)
  assert.deepEqual(progress.value, { "card-c": 1, "card-b": 1 })
})

test("record and reset always assign new progress objects without mutating earlier ones", () => {
  const { progress, record, reset } = useMastery()
  reset()

  const empty = progress.value
  assert.equal(record("card-1", "correct", 4), false)
  const first = progress.value
  assert.notEqual(first, empty)
  assert.deepEqual(empty, {})

  assert.equal(record("card-1", "correct", 4), false)
  const second = progress.value
  assert.notEqual(second, first)
  assert.deepEqual(first, { "card-1": 1 })
  assert.deepEqual(second, { "card-1": 2 })

  assert.equal(record("card-1", "wrong", 4), false)
  const cleared = progress.value
  assert.notEqual(cleared, second)
  assert.deepEqual(second, { "card-1": 2 })

  assert.equal(record("card-1", "correct", 2), false)
  assert.equal(record("card-1", "correct", 2), true)
  const mastered = progress.value
  assert.notEqual(mastered, cleared)

  reset()
  assert.deepEqual(progress.value, {})
  assert.notEqual(progress.value, mastered)

  const other = useMastery()
  assert.equal(other.progress, progress)
})

test("useMastery starts empty in Node and tolerates corrupt or missing storage", async () => {
  const { progress, reset } = useMastery()
  reset()
  assert.deepEqual(progress.value, {})

  try {
    const cases = [
      ["corrupt", { "aplus-core1-mastery": "{not json" }],
      ["null", { "aplus-core1-mastery": "null" }],
      ["array", { "aplus-core1-mastery": "[]" }],
      ["text", { "aplus-core1-mastery": '"text"' }],
      ["number", { "aplus-core1-mastery": "42" }],
      ["missing", {}],
    ]
    let index = 0
    for (const [name, initial] of cases) {
      globalThis.localStorage = fakeStorage(initial)
      index += 1
      const mod = await import(`../src/game/mastery.js?${name}-${index}`)
      assert.deepEqual(mod.useMastery().progress.value, {}, name)
    }
  } finally {
    delete globalThis.localStorage
  }
})

test("useMastery loads only valid positive integer counts from storage", async () => {
  const store = fakeStorage({
    "aplus-core1-mastery": JSON.stringify({
      "card-1": 3,
      "card-2": 1,
      "card-zero": 0,
      "card-negative": -2,
      "card-float": 1.5,
      "card-string": "2",
      "card-null": null,
      "card-bool": true,
      "card-object": { count: 2 },
      "card-array": [2],
      "": 2,
    }),
  })
  globalThis.localStorage = store
  try {
    const { useMastery: useStoredMastery } = await import("../src/game/mastery.js?valid")
    const { progress, record, reset } = useStoredMastery()
    assert.deepEqual(progress.value, { "card-1": 3, "card-2": 1 })

    assert.equal(record("card-1", "correct", 4), true)
    assert.deepEqual(progress.value, { "card-2": 1 })
    assert.equal(store.getItem("aplus-core1-mastery"), JSON.stringify({ "card-2": 1 }))

    assert.equal(record("card-2", "correct", 4), false)
    assert.deepEqual(progress.value, { "card-2": 2 })
    assert.deepEqual(JSON.parse(store.getItem("aplus-core1-mastery")), { "card-2": 2 })

    const snapshot = progress.value
    assert.equal(record("card-2", "maybe", 4), false)
    assert.equal(progress.value, snapshot)
    assert.deepEqual(JSON.parse(store.getItem("aplus-core1-mastery")), { "card-2": 2 })

    reset()
    assert.deepEqual(progress.value, {})
    assert.equal(store.getItem("aplus-core1-mastery"), "{}")
  } finally {
    delete globalThis.localStorage
  }
})

test("useMastery keeps working for the visit when storage is blocked or read-only", async () => {
  try {
    const blocked = {
      getItem() {
        throw new Error("blocked")
      },
      setItem() {
        throw new Error("blocked")
      },
    }
    globalThis.localStorage = blocked
    const blockedMod = await import("../src/game/mastery.js?blocked")
    const { progress, record, reset } = blockedMod.useMastery()
    assert.deepEqual(progress.value, {})
    assert.equal(record("card-1", "correct", 3), false)
    assert.equal(record("card-1", "correct", 3), false)
    assert.equal(record("card-1", "correct", 3), true)
    assert.deepEqual(progress.value, {})
    record("card-1", "correct", 3)
    assert.deepEqual(progress.value, { "card-1": 1 })
    reset()
    assert.deepEqual(progress.value, {})

    const readOnly = fakeStorage({ "aplus-core1-mastery": JSON.stringify({ "card-9": 2 }) })
    readOnly.setItem = () => {
      throw new Error("quota")
    }
    globalThis.localStorage = readOnly
    const readOnlyMod = await import("../src/game/mastery.js?readonly")
    const readOnlyMastery = readOnlyMod.useMastery()
    assert.deepEqual(readOnlyMastery.progress.value, { "card-9": 2 })
    assert.equal(readOnlyMastery.record("card-9", "correct", 3), true)
    assert.deepEqual(readOnlyMastery.progress.value, {})
    readOnlyMastery.record("card-9", "correct", 3)
    assert.deepEqual(readOnlyMastery.progress.value, { "card-9": 1 })
    readOnlyMastery.reset()
    assert.deepEqual(readOnlyMastery.progress.value, {})
  } finally {
    delete globalThis.localStorage
  }
})

test("loadSettings defaults mastery.threshold to 4 in Node and keeps existing keys", () => {
  const settings = loadSettings()
  assert.equal(settings.mastery.threshold, 4)
  assert.deepEqual(settings.lastLevel, { mc: "easy", tf: "easy", abbr: "easy" })
  assert.deepEqual(settings.mc.easy, { topics: "all", styles: [...STYLE_IDS], count: 10, choices: 4 })
  assert.deepEqual(settings.mc.hard, { topics: "all", count: 10, choices: 4 })
  assert.deepEqual(settings.tf.easy, { topics: "all", count: "endless" })
  assert.deepEqual(settings.tf.hard, { topics: "all", count: "endless" })
})

test("saveSettings returns the normalized mastery threshold and persists it", () => {
  const current = loadSettings()
  const saved = saveSettings({ ...current, mastery: { threshold: 3 } })
  assert.equal(saved.mastery.threshold, 3)
  assert.equal(loadSettings().mastery.threshold, 4)

  const store = fakeStorage()
  globalThis.localStorage = store
  try {
    const stored = saveSettings({ ...loadSettings(), mastery: { threshold: 2 } })
    assert.equal(stored.mastery.threshold, 2)
    assert.deepEqual(JSON.parse(store.getItem("aplus-core1-settings")).mastery, { threshold: 2 })
    assert.equal(loadSettings().mastery.threshold, 2)
  } finally {
    delete globalThis.localStorage
  }
})

test("settings normalization falls back on invalid mastery thresholds", () => {
  const invalid = [1, 5, "3", undefined, null, 0, -2, 2.5, NaN, true, {}, [3], "4"]
  for (const threshold of invalid) {
    const store = fakeStorage({
      "aplus-core1-settings": JSON.stringify({ mastery: { threshold } }),
    })
    globalThis.localStorage = store
    try {
      const loaded = loadSettings()
      assert.equal(loaded.mastery.threshold, 4, `loaded ${String(threshold)}`)
    } finally {
      delete globalThis.localStorage
    }
    const saved = saveSettings({ mastery: { threshold } })
    assert.equal(saved.mastery.threshold, 4, `saved ${String(threshold)}`)
  }
  assert.equal(saveSettings({ mastery: null }).mastery.threshold, 4)
  assert.equal(saveSettings({ mastery: "nope" }).mastery.threshold, 4)
  assert.equal(saveSettings({}).mastery.threshold, 4)
  assert.equal(saveSettings(undefined).mastery.threshold, 4)
  for (const valid of [2, 3, 4]) {
    assert.equal(saveSettings({ mastery: { threshold: valid } }).mastery.threshold, valid)
  }
})

test("settings normalization keeps per-mode behavior unchanged", () => {
  const saved = saveSettings({
    mc: {
      easy: {
        topics: ["ports", "ports", 42, "dns"],
        styles: [STYLE_IDS[0], "bogus"],
        count: 9999,
        choices: 2,
      },
      hard: { topics: "nope", count: 0, choices: 9 },
    },
    tf: {
      easy: { topics: [], count: 0 },
      hard: { count: "25" },
    },
    lastLevel: { mc: "hard", tf: "bogus" },
    mastery: { threshold: 3 },
  })
  assert.deepEqual(saved.mc.easy, {
    topics: ["ports", "dns"],
    styles: [STYLE_IDS[0]],
    count: 200,
    choices: 2,
  })
  assert.deepEqual(saved.mc.hard, { topics: "all", count: 10, choices: 4 })
  assert.deepEqual(saved.tf.easy, { topics: [], count: "endless" })
  assert.deepEqual(saved.tf.hard, { topics: "all", count: 25 })
  assert.deepEqual(saved.lastLevel, { mc: "hard", tf: "easy", abbr: "easy" })
  assert.equal(saved.mastery.threshold, 3)
})
