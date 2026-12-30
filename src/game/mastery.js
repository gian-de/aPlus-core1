import { shallowRef } from "vue"

export const MASTERY_OPTIONS = [2, 3, 4]
export const DEFAULT_MASTERY = 4

function isRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

function validCount(value) {
  return Number.isInteger(value) && value > 0
}

export function createMasteryStore(storageKey) {
  function load() {
    try {
      const parsed = JSON.parse(localStorage.getItem(storageKey) || "{}")
      if (!isRecord(parsed)) return {}
      const next = {}
      for (const [cardId, value] of Object.entries(parsed)) {
        if (!cardId || !validCount(value)) continue
        next[cardId] = value
      }
      return next
    } catch {
      return {}
    }
  }

  const progress = shallowRef(typeof localStorage === "undefined" ? {} : load())

  function commit(next) {
    progress.value = next
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      // Private mode can block storage. Mastery progress still works for this visit.
    }
  }

  function record(cardId, outcome, threshold = DEFAULT_MASTERY) {
    if (typeof cardId !== "string" || !cardId) return false
    if (outcome === "wrong" || outcome === "skipped") {
      if (!Object.prototype.hasOwnProperty.call(progress.value, cardId)) return false
      const next = { ...progress.value }
      delete next[cardId]
      commit(next)
      return false
    }
    if (outcome !== "correct") return false
    const limit = MASTERY_OPTIONS.includes(threshold) ? threshold : DEFAULT_MASTERY
    const stored = Object.prototype.hasOwnProperty.call(progress.value, cardId) ? progress.value[cardId] : 0
    const current = validCount(stored) ? stored : 0
    const count = current + 1
    if (count >= limit) {
      const next = { ...progress.value }
      delete next[cardId]
      commit(next)
      return true
    }
    commit({ ...progress.value, [cardId]: count })
    return false
  }

  function reset() {
    commit({})
  }

  return () => ({ progress, record, reset })
}

export const useMastery = createMasteryStore("aplus-core1-mastery")
