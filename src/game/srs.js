import { shallowRef } from "vue"
import { dayKey } from "./streak.js"

export const INTERVALS = [0, 1, 3, 7, 14]

const STORAGE_KEY = "aplus-core1-srs"
const OUTCOMES = new Set(["correct", "wrong", "skipped"])
const DAY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

function parseKey(key) {
  if (typeof key !== "string") return null
  const match = DAY_PATTERN.exec(key)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const time = Date.UTC(year, month - 1, day)
  const date = new Date(time)
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null
  return time
}

function formatKey(time) {
  const date = new Date(time)
  const year = String(date.getUTCFullYear()).padStart(4, "0")
  const month = String(date.getUTCMonth() + 1).padStart(2, "0")
  const day = String(date.getUTCDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function boxOf(value) {
  if (!Number.isInteger(value)) return 0
  return Math.min(INTERVALS.length - 1, Math.max(0, value))
}

function isRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

export function addDays(day, days) {
  if (!Number.isInteger(days)) return null
  const time = parseKey(day)
  if (time === null) return null
  const date = new Date(time)
  return formatKey(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + days))
}

export function nextReview(prev, outcome, today) {
  const record = isRecord(prev) ? prev : null
  const prevBox = record ? boxOf(record.box) : 0
  const prevDue = record && parseKey(record.due) !== null ? record.due : null

  if (outcome === "correct" || outcome === "wrong" || outcome === "skipped") {
    if (parseKey(today) === null) return null
  }

  if (outcome === "correct") {
    const box = Math.min(INTERVALS.length - 1, prevBox + 1)
    return { box, due: addDays(today, INTERVALS[box]) }
  }
  if (outcome === "wrong" || outcome === "skipped") {
    return { box: 0, due: today }
  }
  return prevDue === null ? null : { box: prevBox, due: prevDue }
}

export function isDue(record, today) {
  if (!isRecord(record)) return false
  if (parseKey(record.due) === null || parseKey(today) === null) return false
  return record.due <= today
}

export function dueCardIds(store, today) {
  if (!isRecord(store)) return []
  const due = []
  for (const [cardId, record] of Object.entries(store)) {
    if (!cardId || !isDue(record, today)) continue
    due.push({ cardId, due: record.due, box: boxOf(record.box) })
  }
  due.sort(
    (a, b) =>
      (a.due < b.due ? -1 : a.due > b.due ? 1 : 0) ||
      a.box - b.box ||
      (a.cardId < b.cardId ? -1 : a.cardId > b.cardId ? 1 : 0),
  )
  return due.map((item) => item.cardId)
}

function normalizeRecord(value) {
  if (!isRecord(value) || parseKey(value.due) === null) return null
  return { box: boxOf(value.box), due: value.due }
}

function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")
    if (!isRecord(parsed)) return {}
    const next = {}
    for (const [cardId, value] of Object.entries(parsed)) {
      if (!cardId) continue
      const record = normalizeRecord(value)
      if (record) next[cardId] = record
    }
    return next
  } catch {
    return {}
  }
}

const srs = shallowRef(typeof localStorage === "undefined" ? {} : load())

function commit(next) {
  srs.value = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Private mode can block storage. Review scheduling still works for this visit.
  }
}

export function useSrs() {
  function record(cardId, outcome, today = dayKey()) {
    if (typeof cardId !== "string" || !cardId || !OUTCOMES.has(outcome)) return
    const prev = Object.prototype.hasOwnProperty.call(srs.value, cardId) ? srs.value[cardId] : undefined
    const next = nextReview(prev, outcome, today)
    if (!next) return
    commit({ ...srs.value, [cardId]: next })
  }

  function clear() {
    commit({})
  }

  return { srs, record, clear }
}
