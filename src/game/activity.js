import { dayKey, daysBetween } from "./streak.js"

export const ACTIVITY_WEEKS = 9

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

function addDays(day, days) {
  const time = parseKey(day)
  if (time === null) return null
  return formatKey(time + days * 86400000)
}

function tally(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0
}

function entryOutcomes(entry) {
  if (!entry || typeof entry !== "object" || typeof entry.date !== "string") return null
  const parsed = new Date(entry.date)
  if (!Number.isFinite(parsed.getTime())) return null
  return {
    day: dayKey(parsed),
    count: tally(entry.correct) + tally(entry.wrong) + tally(entry.skipped),
  }
}

export function activityLevel(count) {
  if (typeof count !== "number" || !Number.isFinite(count) || count <= 0) return 0
  if (count < 10) return 1
  if (count < 25) return 2
  if (count < 50) return 3
  return 4
}

export function activityByDay(history, today = dayKey(), days = ACTIVITY_WEEKS * 7) {
  if (daysBetween(today, today) === null) return []
  const span = Number.isInteger(days) && days > 0 ? Math.min(days, 365) : ACTIVITY_WEEKS * 7
  const counts = new Map()
  for (let offset = 0; offset < span; offset += 1) {
    counts.set(addDays(today, offset - (span - 1)), 0)
  }
  if (Array.isArray(history)) {
    for (const entry of history) {
      const outcome = entryOutcomes(entry)
      if (!outcome || !counts.has(outcome.day)) continue
      counts.set(outcome.day, counts.get(outcome.day) + outcome.count)
    }
  }
  return [...counts.entries()].map(([day, count]) => ({ day, count, level: activityLevel(count) }))
}
