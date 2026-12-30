import test from "node:test"
import assert from "node:assert/strict"
import {
  CHUNK_RELOAD_COOLDOWN_MS,
  CHUNK_RELOAD_KEY,
  RELOAD_RESUME_KEY,
  markReloadResume,
  shouldReloadForChunkError,
  takeReloadResume,
} from "../src/game/chunkReload.js"

function fakeStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
    snapshot: () => Object.fromEntries(data),
  }
}

test("first chunk failure records the timestamp and asks for a reload", () => {
  const storage = fakeStorage()
  assert.equal(shouldReloadForChunkError(storage, 1_000_000), true)
  assert.equal(storage.getItem(CHUNK_RELOAD_KEY), "1000000")
})

test("a second failure inside the cooldown does not reload again", () => {
  const storage = fakeStorage()
  assert.equal(shouldReloadForChunkError(storage, 1_000_000), true)
  assert.equal(shouldReloadForChunkError(storage, 1_000_000 + 1), false)
  assert.equal(shouldReloadForChunkError(storage, 1_000_000 + CHUNK_RELOAD_COOLDOWN_MS - 1), false)
  assert.equal(storage.getItem(CHUNK_RELOAD_KEY), "1000000", "blocked attempts must not extend the cooldown")
})

test("a failure after the cooldown is allowed to reload again", () => {
  const storage = fakeStorage()
  assert.equal(shouldReloadForChunkError(storage, 1_000_000), true)
  assert.equal(shouldReloadForChunkError(storage, 1_000_000 + CHUNK_RELOAD_COOLDOWN_MS), true)
  assert.equal(storage.getItem(CHUNK_RELOAD_KEY), String(1_000_000 + CHUNK_RELOAD_COOLDOWN_MS))
})

test("corrupt, zero, and negative stored timestamps are treated as no previous reload", () => {
  for (const value of ["not-a-number", "0", "-5", "NaN", "Infinity"]) {
    const storage = fakeStorage({ [CHUNK_RELOAD_KEY]: value })
    assert.equal(shouldReloadForChunkError(storage, 5_000_000), true, value)
    assert.equal(storage.getItem(CHUNK_RELOAD_KEY), "5000000", value)
  }
})

test("resume hint is remembered once and consumed on the next load", () => {
  const storage = fakeStorage()
  assert.equal(takeReloadResume(storage), null)
  markReloadResume(storage, "notes")
  assert.equal(storage.getItem(RELOAD_RESUME_KEY), "notes")
  assert.equal(takeReloadResume(storage), "notes")
  assert.equal(takeReloadResume(storage), null, "the hint clears after it is read")
  assert.equal(storage.getItem(RELOAD_RESUME_KEY), null)
})

test("resume helpers ignore empty values and tolerate missing or broken storage", () => {
  const storage = fakeStorage()
  markReloadResume(storage, "")
  markReloadResume(storage, null)
  markReloadResume(storage, 5)
  assert.equal(storage.getItem(RELOAD_RESUME_KEY), null)

  assert.equal(takeReloadResume(null), null)
  assert.equal(takeReloadResume({}), null)
  assert.equal(takeReloadResume(fakeStorage({ [RELOAD_RESUME_KEY]: "" })), null)
  assert.doesNotThrow(() => markReloadResume(null, "notes"))
  assert.doesNotThrow(() =>
    markReloadResume(
      {
        setItem() {
          throw new Error("blocked")
        },
      },
      "notes",
    ),
  )
  assert.equal(
    takeReloadResume({
      getItem() {
        throw new Error("blocked")
      },
    }),
    null,
  )
  // Storage without removeItem still returns the hint.
  assert.equal(takeReloadResume({ getItem: () => "notes" }), "notes")
})

test("missing or broken storage declines the reload instead of throwing", () => {
  assert.equal(shouldReloadForChunkError(null, 1000), false)
  assert.equal(shouldReloadForChunkError(undefined, 1000), false)
  assert.equal(shouldReloadForChunkError({}, 1000), false)
  assert.equal(
    shouldReloadForChunkError(
      {
        getItem() {
          throw new Error("blocked")
        },
        setItem() {},
      },
      1000,
    ),
    false,
  )
  assert.equal(
    shouldReloadForChunkError(
      {
        getItem: () => null,
        setItem() {
          throw new Error("quota")
        },
      },
      1000,
    ),
    false,
  )
})
