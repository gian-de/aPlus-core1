import test from "node:test"
import assert from "node:assert/strict"
import {
  BACKUP_APP,
  BACKUP_VERSION,
  EXPORT_KEYS,
  exportData,
  importData,
  parseBackup,
  serializeExport,
} from "../src/game/backup.js"

const JSON_ERROR = "That file is not valid JSON."
const SHAPE_ERROR = "That file is not an aplus-core1 backup."
const STORAGE_ERROR = "Could not write to this browser's storage."

const SAMPLE = {
  "aplus-core1-settings": {
    mc: {
      easy: { topics: "all", styles: ["classic"], count: 10, choices: 4 },
      hard: { topics: "all", count: 10, choices: 4 },
    },
    tf: {
      easy: { topics: "all", count: "endless" },
      hard: { topics: "all", count: "endless" },
    },
    lastLevel: { mc: "easy", tf: "easy" },
  },
  "aplus-core1-known": ["card-1", "card-2"],
  "aplus-core1-troubled": ["card-3"],
  "aplus-core1-streak": { lastDay: "2026-12-20", count: 3, best: 5 },
  "aplus-core1-history": [
    {
      id: "h1",
      date: "2026-12-20T10:00:00.000Z",
      kind: "drill",
      mode: "mc",
      correct: 4,
      wrong: 1,
      skipped: 0,
    },
  ],
  "aplus-core1-srs": { "card-1": { box: 1, due: "2026-12-21" } },
  "aplus-core1-plan": { examDate: "2027-01-15", dailyGoal: 20 },
  "aplus-core1-mastery": { "card-1": 2, "card-2": 1 },
  "aplus-core1-abbr-known": ["abbr/ssh", "port/https"],
  "aplus-core1-abbr-mastery": { "abbr/tcp": 2 },
}

function fakeStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
    snapshot: () => Object.fromEntries(data),
  }
}

function guardedStorage(initial = {}, { failGet = [], failSet = [], failRemove = [] } = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem(key) {
      if (failGet.includes(key)) throw new Error("blocked getItem")
      return data.has(key) ? data.get(key) : null
    },
    setItem(key, value) {
      if (failSet.includes(key)) throw new Error("blocked setItem")
      data.set(key, String(value))
    },
    removeItem(key) {
      if (failRemove.includes(key)) throw new Error("blocked removeItem")
      data.delete(key)
    },
    snapshot: () => Object.fromEntries(data),
  }
}

function seeded(values) {
  const entries = {}
  for (const [key, value] of Object.entries(values)) entries[key] = JSON.stringify(value)
  return entries
}

function validBackup(data = SAMPLE) {
  return { app: "aplus-core1", version: 1, exportedAt: "2026-12-21T00:00:00.000Z", data }
}

function withGlobalStorage(store, fn) {
  globalThis.localStorage = store
  try {
    return fn()
  } finally {
    delete globalThis.localStorage
  }
}

test("backup constants describe the saved format", () => {
  assert.equal(BACKUP_APP, "aplus-core1")
  assert.equal(BACKUP_VERSION, 1)
  assert.deepEqual(EXPORT_KEYS, [
    "aplus-core1-settings",
    "aplus-core1-known",
    "aplus-core1-troubled",
    "aplus-core1-streak",
    "aplus-core1-history",
    "aplus-core1-srs",
    "aplus-core1-plan",
    "aplus-core1-mastery",
    "aplus-core1-abbr-known",
    "aplus-core1-abbr-mastery",
  ])
})

test("exportData reads every present key with its parsed value", () => {
  const storage = fakeStorage({ ...seeded(SAMPLE), "unrelated-key": "keep me" })
  const backup = exportData(storage)
  assert.deepEqual(Object.keys(backup), ["app", "version", "exportedAt", "data"])
  assert.equal(backup.app, "aplus-core1")
  assert.equal(backup.version, 1)
  assert.equal(typeof backup.exportedAt, "string")
  assert.equal(new Date(backup.exportedAt).toISOString(), backup.exportedAt)
  assert.ok(Math.abs(Date.now() - Date.parse(backup.exportedAt)) < 5000)
  assert.deepEqual(backup.data, SAMPLE)
  assert.equal("unrelated-key" in backup.data, false)
})

test("exportData skips missing, corrupt, null, and non-string entries", () => {
  const storage = fakeStorage({
    "aplus-core1-settings": "{not json",
    "aplus-core1-known": JSON.stringify(["card-1"]),
    "aplus-core1-troubled": "null",
    "aplus-core1-streak": "",
    "aplus-core1-history": JSON.stringify([{ id: "h1", correct: 3 }]),
    "aplus-core1-srs": "   ",
    "aplus-core1-mastery": "{corrupt json",
    "unrelated-key": JSON.stringify({ theme: "dark" }),
  })
  const odd = {
    getItem(key) {
      // plan is missing from storage; returning a non-string must not be exported either.
      if (key === "aplus-core1-plan") return 42
      return storage.getItem(key)
    },
  }
  const backup = exportData(odd)
  assert.equal(backup.app, "aplus-core1")
  assert.equal(backup.version, 1)
  assert.deepEqual(backup.data, {
    "aplus-core1-known": ["card-1"],
    "aplus-core1-history": [{ id: "h1", correct: 3 }],
  })
})

test("exportData tolerates missing or throwing storage", () => {
  assert.deepEqual(exportData(null).data, {})
  assert.deepEqual(exportData({}).data, {})
  withGlobalStorage(null, () => {
    assert.deepEqual(exportData().data, {})
    assert.deepEqual(exportData(undefined).data, {})
  })

  const blocked = {
    getItem() {
      throw new Error("blocked")
    },
  }
  const backup = exportData(blocked)
  assert.equal(backup.app, "aplus-core1")
  assert.equal(backup.version, 1)
  assert.deepEqual(backup.data, {})

  const partial = {
    getItem(key) {
      if (key === "aplus-core1-known") throw new Error("blocked")
      if (key === "aplus-core1-streak") return JSON.stringify({ lastDay: "2026-12-20", count: 1, best: 1 })
      return null
    },
  }
  assert.deepEqual(exportData(partial).data, {
    "aplus-core1-streak": { lastDay: "2026-12-20", count: 1, best: 1 },
  })
})

test("exportData falls back to globalThis.localStorage when no storage is passed", () => {
  const storage = fakeStorage({ ...seeded(SAMPLE), "unrelated-key": "keep me" })
  withGlobalStorage(storage, () => {
    assert.deepEqual(exportData().data, SAMPLE)
    assert.deepEqual(JSON.parse(serializeExport()).data, SAMPLE)
  })
})

test("serializeExport returns pretty JSON that parseBackup accepts", () => {
  const storage = fakeStorage({ ...seeded(SAMPLE), "unrelated-key": "ignored" })
  const text = serializeExport(storage)
  assert.equal(typeof text, "string")
  assert.ok(text.includes('\n  "app": "aplus-core1"'))
  assert.ok(text.includes('\n  "version": 1'))
  assert.ok(text.split("\n").length > 10)

  const parsed = JSON.parse(text)
  assert.equal(parsed.app, "aplus-core1")
  assert.equal(parsed.version, 1)
  assert.equal(new Date(parsed.exportedAt).toISOString(), parsed.exportedAt)
  assert.deepEqual(parsed.data, SAMPLE)

  const checked = parseBackup(text)
  assert.equal(checked.ok, true)
  assert.equal(checked.backup.app, "aplus-core1")
  assert.equal(checked.backup.version, 1)
  assert.equal(checked.backup.exportedAt, parsed.exportedAt)
  assert.deepEqual(checked.backup.data, SAMPLE)
})

test("parseBackup accepts a roundtrip from exportData", () => {
  const backup = exportData(fakeStorage(seeded(SAMPLE)))
  const checked = parseBackup(JSON.stringify(backup))
  assert.deepEqual(checked, { ok: true, backup })
})

test("parseBackup rejects text that is not valid JSON", () => {
  for (const text of ["", "{", "not json", "{'app': 'aplus-core1'}", "undefined"]) {
    assert.deepEqual(parseBackup(text), { ok: false, error: JSON_ERROR }, text)
  }
  assert.deepEqual(parseBackup(undefined), { ok: false, error: JSON_ERROR })
})

test("parseBackup rejects JSON that is not an aplus-core1 backup", () => {
  const base = validBackup()
  const cases = [
    "null",
    "[]",
    "42",
    '"aplus-core1"',
    "true",
    JSON.stringify({}),
    JSON.stringify({ ...base, app: "other-app" }),
    JSON.stringify({ version: base.version, data: base.data }),
    JSON.stringify({ ...base, version: 2 }),
    JSON.stringify({ ...base, version: "1" }),
    JSON.stringify({ ...base, version: undefined }),
    JSON.stringify({ app: base.app, version: base.version }),
    JSON.stringify({ ...base, data: [] }),
    JSON.stringify({ ...base, data: "nope" }),
    JSON.stringify({ ...base, data: null }),
  ]
  for (const text of cases) {
    assert.deepEqual(parseBackup(text), { ok: false, error: SHAPE_ERROR }, text)
  }
})

test("parseBackup rejects the wrong type for every recognized key", () => {
  const wrongValues = {
    "aplus-core1-settings": [[], "all", 5, null, true],
    "aplus-core1-known": [{}, "card-1", 5, null],
    "aplus-core1-troubled": [{}, "card-3", 5, null],
    "aplus-core1-streak": [[], "2026-12-20", 5, null],
    "aplus-core1-history": [{}, "entry", 5, null],
    "aplus-core1-srs": [[], "box", 5, null],
    "aplus-core1-plan": [[], "2027-01-01", 5, null],
    "aplus-core1-mastery": [[], "card-1", 5, null],
    "aplus-core1-abbr-known": [{}, "abbr/ssh", 5, null],
    "aplus-core1-abbr-mastery": [[], "abbr/tcp", 5, null],
  }
  for (const key of EXPORT_KEYS) {
    const part = key.replace("aplus-core1-", "")
    for (const value of wrongValues[key]) {
      const text = JSON.stringify(validBackup({ ...SAMPLE, [key]: value }))
      assert.deepEqual(
        parseBackup(text),
        { ok: false, error: `The backup has invalid ${part} data.` },
        `${key} = ${JSON.stringify(value)}`,
      )
    }
  }
})

test("parseBackup ignores unknown keys and allows partial backups", () => {
  const data = {
    "aplus-core1-known": SAMPLE["aplus-core1-known"],
    "aplus-core1-plan": SAMPLE["aplus-core1-plan"],
    unrelated: { anything: true },
    "aplus-core1-mystery": ["x"],
    theme: "dark",
  }
  const checked = parseBackup(JSON.stringify({ app: "aplus-core1", version: 1, data }))
  assert.equal(checked.ok, true)
  assert.equal(checked.backup.app, "aplus-core1")
  assert.equal(checked.backup.version, 1)
  assert.deepEqual(checked.backup.data, {
    "aplus-core1-known": SAMPLE["aplus-core1-known"],
    "aplus-core1-plan": SAMPLE["aplus-core1-plan"],
  })
  assert.equal("unrelated" in checked.backup.data, false)
  assert.equal("aplus-core1-mystery" in checked.backup.data, false)
  assert.equal("theme" in checked.backup.data, false)
})

test("parseBackup keeps a string exportedAt and uses an empty string otherwise", () => {
  const data = { "aplus-core1-plan": SAMPLE["aplus-core1-plan"] }
  const kept = parseBackup(JSON.stringify({ ...validBackup(data), exportedAt: "2026-12-21T00:00:00.000Z" }))
  assert.equal(kept.ok, true)
  assert.equal(kept.backup.exportedAt, "2026-12-21T00:00:00.000Z")

  for (const exportedAt of [undefined, null, 123, {}, []]) {
    const payload = { app: "aplus-core1", version: 1, data, exportedAt }
    const checked = parseBackup(JSON.stringify(payload))
    assert.equal(checked.ok, true)
    assert.equal(checked.backup.exportedAt, "")
  }
})

test("importData restores present keys, removes absent ones, and leaves unrelated keys alone", () => {
  const initial = { ...seeded(SAMPLE), "unrelated-key": "keep me", theme: "dark" }
  const storage = fakeStorage(initial)
  const incoming = validBackup({
    "aplus-core1-settings": { fresh: true },
    "aplus-core1-known": ["card-9"],
    "aplus-core1-plan": { examDate: "2027-02-01", dailyGoal: 30 },
  })
  const result = importData(incoming, storage)
  assert.deepEqual(result, {
    ok: true,
    imported: ["aplus-core1-settings", "aplus-core1-known", "aplus-core1-plan"],
  })
  assert.deepEqual(JSON.parse(storage.getItem("aplus-core1-settings")), { fresh: true })
  assert.deepEqual(JSON.parse(storage.getItem("aplus-core1-known")), ["card-9"])
  assert.deepEqual(JSON.parse(storage.getItem("aplus-core1-plan")), { examDate: "2027-02-01", dailyGoal: 30 })
  for (const key of [
    "aplus-core1-troubled",
    "aplus-core1-streak",
    "aplus-core1-history",
    "aplus-core1-srs",
    "aplus-core1-mastery",
    "aplus-core1-abbr-known",
    "aplus-core1-abbr-mastery",
  ]) {
    assert.equal(storage.getItem(key), null, key)
  }
  assert.equal(storage.getItem("unrelated-key"), "keep me")
  assert.equal(storage.getItem("theme"), "dark")
})

test("importData stores values as JSON text and reports keys in EXPORT_KEYS order", () => {
  const storage = fakeStorage({ "unrelated-key": "1" })
  const result = importData(validBackup(SAMPLE), storage)
  assert.deepEqual(result, { ok: true, imported: EXPORT_KEYS })
  for (const key of EXPORT_KEYS) {
    assert.equal(storage.getItem(key), JSON.stringify(SAMPLE[key]), key)
    assert.deepEqual(JSON.parse(storage.getItem(key)), SAMPLE[key], key)
  }
  assert.equal(storage.getItem("unrelated-key"), "1")
})

test("importData accepts a JSON string as well as a parsed object", () => {
  const fromString = fakeStorage()
  const stringResult = importData(JSON.stringify(validBackup(SAMPLE)), fromString)
  assert.deepEqual(stringResult, { ok: true, imported: EXPORT_KEYS })
  assert.deepEqual(fromString.snapshot(), seeded(SAMPLE))

  const fromPretty = fakeStorage()
  const text = serializeExport(fakeStorage({ ...seeded(SAMPLE), "unrelated-key": "ignored" }))
  const prettyResult = importData(text, fromPretty)
  assert.deepEqual(prettyResult, { ok: true, imported: EXPORT_KEYS })
  assert.deepEqual(fromPretty.snapshot(), seeded(SAMPLE))

  const fromObject = fakeStorage()
  const objectResult = importData(validBackup(SAMPLE), fromObject)
  assert.deepEqual(objectResult, { ok: true, imported: EXPORT_KEYS })
  assert.deepEqual(fromObject.snapshot(), seeded(SAMPLE))
})

test("mastery progress is exported, validated, and restored with backups", () => {
  const source = fakeStorage({ "aplus-core1-mastery": JSON.stringify({ "card-1": 3, "card-2": 1 }) })
  const backup = exportData(source)
  assert.deepEqual(backup.data, { "aplus-core1-mastery": { "card-1": 3, "card-2": 1 } })

  const checked = parseBackup(JSON.stringify(backup))
  assert.equal(checked.ok, true)
  assert.deepEqual(checked.backup.data["aplus-core1-mastery"], { "card-1": 3, "card-2": 1 })

  const target = fakeStorage({ "aplus-core1-mastery": JSON.stringify({ stale: 2 }) })
  assert.deepEqual(importData(checked.backup, target), { ok: true, imported: ["aplus-core1-mastery"] })
  assert.deepEqual(JSON.parse(target.getItem("aplus-core1-mastery")), { "card-1": 3, "card-2": 1 })

  // Older backups without mastery still import and clear stale mastery progress.
  const legacy = fakeStorage({
    "aplus-core1-mastery": JSON.stringify({ stale: 2 }),
    "aplus-core1-known": JSON.stringify(["old"]),
  })
  assert.deepEqual(importData(validBackup({ "aplus-core1-known": ["card-9"] }), legacy), {
    ok: true,
    imported: ["aplus-core1-known"],
  })
  assert.equal(legacy.getItem("aplus-core1-mastery"), null)

  // Invalid mastery shapes are rejected without touching storage.
  const guarded = fakeStorage({ "aplus-core1-mastery": JSON.stringify({ keep: 1 }) })
  const before = guarded.snapshot()
  assert.deepEqual(importData(validBackup({ "aplus-core1-mastery": ["card-1"] }), guarded), {
    ok: false,
    error: "The backup has invalid mastery data.",
  })
  assert.deepEqual(guarded.snapshot(), before)
})

test("abbreviation known cards and mastery progress round-trip in backups", () => {
  const source = fakeStorage({
    "aplus-core1-abbr-known": JSON.stringify(["abbr/ssh", "spec/wifi-802-11ac"]),
    "aplus-core1-abbr-mastery": JSON.stringify({ "port/ssh": 3 }),
  })
  const backup = exportData(source)
  assert.deepEqual(backup.data, {
    "aplus-core1-abbr-known": ["abbr/ssh", "spec/wifi-802-11ac"],
    "aplus-core1-abbr-mastery": { "port/ssh": 3 },
  })

  const target = fakeStorage({
    "aplus-core1-abbr-known": JSON.stringify(["stale"]),
    "aplus-core1-abbr-mastery": JSON.stringify({ stale: 1 }),
  })
  const result = importData(backup, target)
  assert.deepEqual(result, { ok: true, imported: ["aplus-core1-abbr-known", "aplus-core1-abbr-mastery"] })
  assert.deepEqual(JSON.parse(target.getItem("aplus-core1-abbr-known")), ["abbr/ssh", "spec/wifi-802-11ac"])
  assert.deepEqual(JSON.parse(target.getItem("aplus-core1-abbr-mastery")), { "port/ssh": 3 })

  const guarded = fakeStorage({ "aplus-core1-abbr-known": JSON.stringify(["keep"]) })
  const before = guarded.snapshot()
  assert.deepEqual(importData(validBackup({ "aplus-core1-abbr-known": { nope: true } }), guarded), {
    ok: false,
    error: "The backup has invalid abbr-known data.",
  })
  assert.deepEqual(guarded.snapshot(), before)
  assert.deepEqual(importData(validBackup({ "aplus-core1-abbr-mastery": [] }), guarded), {
    ok: false,
    error: "The backup has invalid abbr-mastery data.",
  })
  assert.deepEqual(guarded.snapshot(), before)
})

test("importData with empty data clears only the backup keys", () => {
  const storage = fakeStorage({ ...seeded(SAMPLE), "unrelated-key": "keep me" })
  const result = importData(validBackup({}), storage)
  assert.deepEqual(result, { ok: true, imported: [] })
  assert.deepEqual(storage.snapshot(), { "unrelated-key": "keep me" })
})

test("importData rejects invalid payloads without touching storage", () => {
  const storage = fakeStorage({ ...seeded(SAMPLE), "unrelated-key": "keep me" })
  const before = storage.snapshot()
  const historyError = "The backup has invalid history data."
  const cases = [
    ["{not json", JSON_ERROR],
    ["", JSON_ERROR],
    ["null", SHAPE_ERROR],
    ["[]", SHAPE_ERROR],
    [JSON.stringify({ ...validBackup(), app: "other" }), SHAPE_ERROR],
    [JSON.stringify({ ...validBackup(), version: 2 }), SHAPE_ERROR],
    [JSON.stringify({ ...validBackup(), data: [] }), SHAPE_ERROR],
    [JSON.stringify(validBackup({ ...SAMPLE, "aplus-core1-history": {} })), historyError],
    [
      JSON.stringify(validBackup({ ...SAMPLE, "aplus-core1-known": "card-1" })),
      "The backup has invalid known data.",
    ],
    [null, SHAPE_ERROR],
    [undefined, SHAPE_ERROR],
    [42, SHAPE_ERROR],
    [[], SHAPE_ERROR],
    [{ app: "aplus-core1", version: 1, data: null }, SHAPE_ERROR],
    [
      { app: "aplus-core1", version: 1, data: { "aplus-core1-srs": ["x"] } },
      "The backup has invalid srs data.",
    ],
    [{ ...validBackup(), data: { ...SAMPLE, "aplus-core1-plan": 5 } }, "The backup has invalid plan data."],
  ]
  for (const [payload, error] of cases) {
    const label = typeof payload === "string" ? payload : (JSON.stringify(payload) ?? String(payload))
    assert.deepEqual(importData(payload, storage), { ok: false, error }, label)
  }
  assert.deepEqual(storage.snapshot(), before)
  assert.deepEqual(importData("{not json", null), { ok: false, error: JSON_ERROR })
})

test("importData rolls back earlier writes when setItem throws", () => {
  const initial = { ...seeded(SAMPLE), "unrelated-key": "keep me" }
  const storage = guardedStorage(initial, { failSet: ["aplus-core1-history"] })
  const incoming = validBackup({
    "aplus-core1-settings": { fresh: true },
    "aplus-core1-known": ["card-9"],
    "aplus-core1-troubled": ["card-8"],
    "aplus-core1-streak": { lastDay: "2026-12-21", count: 9, best: 9 },
    "aplus-core1-history": [],
    "aplus-core1-srs": {},
    "aplus-core1-plan": { examDate: "", dailyGoal: 10 },
  })
  const result = importData(incoming, storage)
  assert.deepEqual(result, { ok: false, error: STORAGE_ERROR })
  assert.deepEqual(storage.snapshot(), initial)
})

test("importData rolls back earlier writes when removeItem throws", () => {
  const initial = { ...seeded(SAMPLE), "unrelated-key": "keep me" }
  const storage = guardedStorage(initial, { failRemove: ["aplus-core1-troubled"] })
  const incoming = validBackup({
    "aplus-core1-settings": { fresh: true },
    "aplus-core1-known": ["card-9"],
    "aplus-core1-history": [],
    "aplus-core1-srs": {},
    "aplus-core1-plan": { examDate: "", dailyGoal: 10 },
  })
  const result = importData(incoming, storage)
  assert.deepEqual(result, { ok: false, error: STORAGE_ERROR })
  assert.deepEqual(storage.snapshot(), initial)
})

test("importData leaves storage untouched when reading it throws", () => {
  const initial = { ...seeded(SAMPLE), "unrelated-key": "keep me" }
  const storage = guardedStorage(initial, { failGet: ["aplus-core1-srs"] })
  const result = importData(validBackup(SAMPLE), storage)
  assert.deepEqual(result, { ok: false, error: STORAGE_ERROR })
  assert.deepEqual(storage.snapshot(), initial)
})

test("importData still returns the error object when rollback itself fails", () => {
  const initial = { ...seeded(SAMPLE), "unrelated-key": "keep me" }
  const data = new Map(Object.entries(initial))
  let failing = false
  const storage = {
    getItem(key) {
      return data.has(key) ? data.get(key) : null
    },
    setItem(key, value) {
      if (key === "aplus-core1-history") {
        failing = true
        throw new Error("blocked setItem")
      }
      if (failing && key === "aplus-core1-settings") throw new Error("blocked rollback")
      data.set(key, String(value))
    },
    removeItem(key) {
      data.delete(key)
    },
  }
  const incoming = validBackup({
    "aplus-core1-settings": { fresh: true },
    "aplus-core1-known": ["card-9"],
    "aplus-core1-troubled": ["card-8"],
    "aplus-core1-streak": { lastDay: "2026-12-21", count: 9, best: 9 },
    "aplus-core1-history": [],
    "aplus-core1-srs": {},
    "aplus-core1-plan": { examDate: "", dailyGoal: 10 },
  })
  const result = importData(incoming, storage)
  assert.deepEqual(result, { ok: false, error: STORAGE_ERROR })
  // Settings and history could not be rolled back, but every other key was restored.
  assert.deepEqual(JSON.parse(data.get("aplus-core1-settings")), { fresh: true })
  assert.deepEqual(JSON.parse(data.get("aplus-core1-known")), SAMPLE["aplus-core1-known"])
  assert.deepEqual(JSON.parse(data.get("aplus-core1-troubled")), SAMPLE["aplus-core1-troubled"])
  assert.deepEqual(JSON.parse(data.get("aplus-core1-streak")), SAMPLE["aplus-core1-streak"])
  assert.equal(data.get("aplus-core1-history"), initial["aplus-core1-history"])
  assert.equal(data.get("unrelated-key"), "keep me")
})

test("importData reports missing or unusable storage without throwing", () => {
  const backup = validBackup(SAMPLE)
  withGlobalStorage(null, () => {
    assert.deepEqual(importData(backup), { ok: false, error: STORAGE_ERROR })
    assert.deepEqual(importData(JSON.stringify(backup)), { ok: false, error: STORAGE_ERROR })
    assert.deepEqual(importData(backup, undefined), { ok: false, error: STORAGE_ERROR })
  })
  assert.deepEqual(importData(backup, null), { ok: false, error: STORAGE_ERROR })
  assert.deepEqual(importData(backup, {}), { ok: false, error: STORAGE_ERROR })
  assert.deepEqual(importData(backup, { getItem: null, setItem: () => {}, removeItem: () => {} }), {
    ok: false,
    error: STORAGE_ERROR,
  })
  const noop = { getItem: () => null, setItem: () => {}, removeItem: () => {} }
  assert.deepEqual(importData(backup, noop), { ok: true, imported: EXPORT_KEYS })
})

test("importData writes to globalThis.localStorage when no storage is passed", () => {
  const storage = fakeStorage({ "unrelated-key": "keep me", "aplus-core1-known": JSON.stringify(["old"]) })
  const result = withGlobalStorage(storage, () => importData(JSON.stringify(validBackup(SAMPLE))))
  assert.deepEqual(result, { ok: true, imported: EXPORT_KEYS })
  assert.deepEqual(storage.snapshot(), { ...seeded(SAMPLE), "unrelated-key": "keep me" })
})

test("roundtrip: exporting one storage and importing into another restores every key exactly", () => {
  const source = fakeStorage({ ...seeded(SAMPLE), "unrelated-key": "only in source" })
  const text = serializeExport(source)

  const target = fakeStorage({
    "aplus-core1-settings": JSON.stringify({ stale: true }),
    "aplus-core1-history": "{corrupt",
    "unrelated-key": "keep me",
  })
  const checked = parseBackup(text)
  assert.equal(checked.ok, true)
  const result = importData(checked.backup, target)
  assert.deepEqual(result, { ok: true, imported: EXPORT_KEYS })

  for (const key of EXPORT_KEYS) {
    assert.deepEqual(JSON.parse(target.getItem(key)), SAMPLE[key], key)
  }
  assert.deepEqual(target.snapshot(), { ...seeded(SAMPLE), "unrelated-key": "keep me" })
  assert.equal(target.getItem("unrelated-key"), "keep me")
})
