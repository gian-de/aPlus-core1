import { shallowRef } from "vue"
import { dayKey, daysBetween } from "./streak.js"

const STORAGE_KEY = "aplus-core1-plan"

export const DEFAULT_GOAL = 20
export const GOAL_OPTIONS = [10, 20, 30, 50]

function validDateKey(value) {
  if (typeof value !== "string") return ""
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return ""
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return ""
  return value
}

function validGoal(value) {
  return Number.isInteger(value) && value >= 1 && value <= 200
}

export function normalizePlan(raw) {
  const data = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {}
  return {
    examDate: validDateKey(data.examDate),
    dailyGoal: validGoal(data.dailyGoal) ? data.dailyGoal : DEFAULT_GOAL,
  }
}

export function daysUntil(examDate, today = dayKey()) {
  return daysBetween(today, examDate)
}

function tally(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0
}

export function answeredOn(history, day = dayKey()) {
  if (!Array.isArray(history)) return 0
  let total = 0
  for (const entry of history) {
    if (!entry || typeof entry !== "object" || typeof entry.date !== "string") continue
    const parsed = new Date(entry.date)
    if (!Number.isFinite(parsed.getTime())) continue
    if (dayKey(parsed) !== day) continue
    total += tally(entry.correct) + tally(entry.wrong) + tally(entry.skipped)
  }
  return total
}

function load() {
  try {
    return normalizePlan(JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"))
  } catch {
    return normalizePlan(null)
  }
}

function initial() {
  try {
    return typeof localStorage === "undefined" ? normalizePlan(null) : load()
  } catch {
    return normalizePlan(null)
  }
}

const plan = shallowRef(initial())

export function usePlan() {
  function commit(next) {
    plan.value = next
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Private mode can block storage. The plan still works for this visit.
    }
  }

  function setExamDate(value) {
    commit(normalizePlan({ ...plan.value, examDate: value }))
  }

  // An invalid goal (not an integer from 1 to 200) resets to DEFAULT_GOAL, per normalizePlan.
  function setDailyGoal(value) {
    commit(normalizePlan({ ...plan.value, dailyGoal: value }))
  }

  return { plan, setExamDate, setDailyGoal }
}
