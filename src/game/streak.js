import { shallowRef } from "vue"

const STORAGE_KEY = "aplus-core1-streak"

function empty() {
  return { lastDay: "", count: 0, best: 0 }
}

function positiveInt(value) {
  return Number.isInteger(value) && value > 0 ? value : 0
}

function parseKey(key) {
  if (typeof key !== "string") return null
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const time = Date.UTC(year, month - 1, day)
  const date = new Date(time)
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null
  return time
}

export function dayKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function daysBetween(fromKey, toKey) {
  const from = parseKey(fromKey)
  const to = parseKey(toKey)
  if (from === null || to === null) return null
  return Math.round((to - from) / 86400000)
}

export function nextStreak(saved, today) {
  if (!saved || typeof saved !== "object" || typeof saved.lastDay !== "string") {
    return { lastDay: today, count: 1, best: 1 }
  }
  const prevCount = positiveInt(saved.count)
  const prevBest = positiveInt(saved.best)
  if (saved.lastDay === today) {
    const count = Math.max(prevCount, 1)
    return { lastDay: today, count, best: Math.max(prevBest, count) }
  }
  const gap = daysBetween(saved.lastDay, today)
  if (gap === 1) {
    const count = prevCount + 1
    return { lastDay: today, count, best: Math.max(prevBest, count) }
  }
  return { lastDay: today, count: 1, best: Math.max(prevBest, 1) }
}

export function activeStreak(saved, today) {
  if (!saved || typeof saved !== "object") return 0
  const count = positiveInt(saved.count)
  if (!count) return 0
  const gap = daysBetween(saved.lastDay, today)
  return gap === 0 || gap === 1 ? count : 0
}

function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null")
    if (!parsed || typeof parsed !== "object") return empty()
    return {
      lastDay: typeof parsed.lastDay === "string" ? parsed.lastDay : "",
      count: positiveInt(parsed.count),
      best: positiveInt(parsed.best),
    }
  } catch {
    return empty()
  }
}

const streak = shallowRef(typeof localStorage === "undefined" ? empty() : load())

export function useStreak() {
  function recordToday(today = dayKey()) {
    const next = nextStreak(streak.value, today)
    streak.value = next
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Private mode can block storage. The streak still works for this visit.
    }
  }

  return { streak, recordToday }
}
