import test from "node:test"
import assert from "node:assert/strict"
import { useTrouble } from "../src/game/trouble.js"

const { troubled, isTroubled, add, remove, toggle, clear, record } = useTrouble()

test("add and remove accept a single id or an array", () => {
  clear()
  add("a")
  assert.equal(isTroubled("a"), true)
  add(["b", "c"])
  assert.deepEqual([...troubled.value].sort(), ["a", "b", "c"])
  remove("a")
  assert.equal(isTroubled("a"), false)
  remove(["b", "c"])
  assert.equal(isTroubled("b"), false)
  assert.equal(troubled.value.size, 0)
})

test("toggle flips membership", () => {
  clear()
  assert.equal(isTroubled("a"), false)
  toggle("a")
  assert.equal(isTroubled("a"), true)
  toggle("a")
  assert.equal(isTroubled("a"), false)
})

test("clear empties the list", () => {
  clear()
  add(["a", "b"])
  clear()
  assert.equal(troubled.value.size, 0)
  assert.equal(isTroubled("a"), false)
})

test("record adds misses and removes correct cards", () => {
  clear()
  record("a", "wrong")
  assert.equal(isTroubled("a"), true)
  record("b", "skipped")
  assert.equal(isTroubled("b"), true)
  record("a", "correct")
  assert.equal(isTroubled("a"), false)
  assert.equal(isTroubled("b"), true)
  record("c", "correct")
  assert.equal(isTroubled("c"), false)
})

test("record ignores unknown outcomes", () => {
  clear()
  record("a", "wrong")
  record("a", "unknown")
  record("b", "unknown")
  record("c", undefined)
  assert.equal(isTroubled("a"), true)
  assert.equal(isTroubled("b"), false)
  assert.equal(isTroubled("c"), false)
})
