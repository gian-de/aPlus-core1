import { QUESTION_MAX, STYLE_IDS } from "./questions.js"
import { ABBR_STYLE_IDS } from "./abbrQuestions.js"

const STORAGE_KEY = "aplus-core1-settings"

export const MODES = ["mc", "tf"]
export const LEVELS = ["easy", "hard"]
export const CHOICE_OPTIONS = [2, 3, 4, 5, 6]
export const COUNT_PRESETS = [10, 20, 30]

const DEFAULTS = {
  mc: {
    easy: { topics: "all", styles: [...STYLE_IDS], count: 10, choices: 4 },
    hard: { topics: "all", count: 10, choices: 4 },
  },
  tf: {
    easy: { topics: "all", count: "endless" },
    hard: { topics: "all", count: "endless" },
  },
  abbr: {
    easy: { topics: "all", styles: [...ABBR_STYLE_IDS], count: 10, choices: 4 },
    hard: { topics: "all", count: 10, choices: 4 },
  },
  mastery: { threshold: 4 },
}

function normalizeTopics(value) {
  if (!Array.isArray(value)) return "all"
  return [...new Set(value.filter((item) => typeof item === "string"))]
}

function normalizeStyles(value, allowed = STYLE_IDS) {
  if (!Array.isArray(value)) return [...allowed]
  const kept = allowed.filter((id) => value.includes(id))
  return kept.length ? kept : [...allowed]
}

export function normalizeCount(value, fallback = 10) {
  if (value === "endless") return "endless"
  const number = Number(value)
  if (!Number.isInteger(number) || number < 1) return fallback
  return Math.min(QUESTION_MAX, number)
}

function normalizeChoices(value, fallback) {
  const number = Number(value)
  return CHOICE_OPTIONS.includes(number) ? number : fallback
}

function level(value, fallback, allowedStyles = STYLE_IDS) {
  const next = {
    topics: normalizeTopics(value?.topics),
    count: normalizeCount(value?.count, fallback.count),
  }
  if ("styles" in fallback) next.styles = normalizeStyles(value?.styles, allowedStyles)
  if ("choices" in fallback) next.choices = normalizeChoices(value?.choices, fallback.choices)
  return next
}

function normalize(raw) {
  const next = {}
  for (const mode of MODES) {
    next[mode] = {}
    for (const difficulty of LEVELS) {
      next[mode][difficulty] = level(raw?.[mode]?.[difficulty], DEFAULTS[mode][difficulty])
    }
  }
  next.abbr = {
    easy: level(raw?.abbr?.easy, DEFAULTS.abbr.easy, ABBR_STYLE_IDS),
    hard: level(raw?.abbr?.hard, DEFAULTS.abbr.hard, ABBR_STYLE_IDS),
  }
  next.lastLevel = {
    mc: LEVELS.includes(raw?.lastLevel?.mc) ? raw.lastLevel.mc : "easy",
    tf: LEVELS.includes(raw?.lastLevel?.tf) ? raw.lastLevel.tf : "easy",
    abbr: LEVELS.includes(raw?.lastLevel?.abbr) ? raw.lastLevel.abbr : "easy",
  }
  next.mastery = {
    threshold: [2, 3, 4].includes(raw?.mastery?.threshold) ? raw.mastery.threshold : 4,
  }
  return next
}

export function loadSettings() {
  try {
    return normalize(JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"))
  } catch {
    return normalize(null)
  }
}

export function saveSettings(settings) {
  const next = normalize(settings)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Private mode can block storage. The round still runs.
  }
  return next
}
