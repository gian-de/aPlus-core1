import { shallowRef } from "vue"

export const MAX_ENTRIES = 40

const STORAGE_KEY = "aplus-core1-history"
const OUTCOMES = new Set(["correct", "wrong", "skipped"])

let sequence = 0

function amount(value) {
  if (typeof value !== "number" && typeof value !== "string") return null
  if (typeof value === "string" && value.trim() === "") return null
  const number = Number(value)
  return Number.isFinite(number) && number >= 0 ? Math.floor(number) : null
}

function count(value) {
  return amount(value) ?? 0
}

function totalOrNull(value) {
  const number = typeof value === "string" && value.trim() !== "" ? Number(value) : value
  return typeof number === "number" && Number.isInteger(number) && number >= 0 ? number : null
}

function finiteNumber(value, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback
}

function pctOf(correct, denominator) {
  return denominator ? Math.round((correct / denominator) * 100) : 0
}

function difficultyOf(value, kind) {
  if (typeof value === "string" && value) return value
  return kind === "exam" ? "hard" : "easy"
}

function isoDate(now) {
  const date = now instanceof Date ? now : new Date(now)
  const time = date.getTime()
  return new Date(Number.isFinite(time) ? time : Date.now()).toISOString()
}

function isoOrEmpty(value) {
  if (typeof value !== "string" || !value) return ""
  const time = Date.parse(value)
  return Number.isFinite(time) ? new Date(time).toISOString() : ""
}

function nextId(now = new Date()) {
  sequence += 1
  const date = now instanceof Date ? now : new Date(now)
  const time = date.getTime()
  const base = Number.isFinite(time) ? time.toString(36) : "0"
  return `${base}-${sequence.toString(36)}`
}

function compactResults(list, readCardId = (item) => item.cardId) {
  if (!Array.isArray(list)) return []
  const results = []
  for (const item of list) {
    if (!item || typeof item !== "object") continue
    const cardId = readCardId(item)
    if (typeof cardId !== "string" || !cardId || !OUTCOMES.has(item.outcome)) continue
    results.push({ cardId, outcome: item.outcome })
  }
  return results
}

export function drillEntry(summary, round = {}, now = new Date()) {
  const data = summary && typeof summary === "object" ? summary : {}
  const info = round && typeof round === "object" ? round : {}
  const correct = count(data.correct)
  const wrong = count(data.wrong)
  const skipped = count(data.skipped)
  const answered = amount(data.answered) ?? correct + wrong + skipped
  return {
    id: nextId(now),
    date: isoDate(now),
    kind: "drill",
    mode: info.mode === "tf" ? "tf" : info.mode === "abbr" ? "abbr" : "mc",
    difficulty: info.difficulty === "hard" ? "hard" : "easy",
    correct,
    wrong,
    skipped,
    answered,
    total: totalOrNull(data.total ?? info.total),
    pct: pctOf(correct, answered),
    endedEarly: Boolean(data.endedEarly),
    results: compactResults(data.log),
  }
}

export function examEntry(result, now = new Date()) {
  const data = result && typeof result === "object" ? result : {}
  const correct = count(data.correct)
  const wrong = count(data.wrong)
  const skipped = count(data.skipped)
  const total = totalOrNull(data.total) ?? correct + wrong + skipped
  return {
    id: nextId(now),
    date: isoDate(now),
    kind: "exam",
    mode: "exam",
    difficulty: "hard",
    correct,
    wrong,
    skipped,
    answered: correct + wrong,
    total,
    pct: finiteNumber(data.pct, pctOf(correct, total)),
    endedEarly: false,
    results: compactResults(data.items, (item) => item.question?.cardId),
  }
}

export function normalizeEntry(entry) {
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) return null
  const hasDate = typeof entry.date === "string"
  const hasCount = typeof entry.correct === "number" && Number.isFinite(entry.correct)
  if (!hasDate && !hasCount) return null
  const correct = count(entry.correct)
  const wrong = count(entry.wrong)
  const skipped = count(entry.skipped)
  const answered = amount(entry.answered) ?? correct + wrong + skipped
  const kind = entry.kind === "exam" ? "exam" : "drill"
  const mode = kind === "exam" ? "exam" : entry.mode === "tf" ? "tf" : entry.mode === "abbr" ? "abbr" : "mc"
  const date = isoOrEmpty(entry.date)
  return {
    id: typeof entry.id === "string" && entry.id ? entry.id : nextId(date ? new Date(date) : new Date()),
    date,
    kind,
    mode,
    difficulty: difficultyOf(entry.difficulty, kind),
    correct,
    wrong,
    skipped,
    answered,
    total: totalOrNull(entry.total),
    pct: finiteNumber(entry.pct, pctOf(correct, answered)),
    endedEarly: Boolean(entry.endedEarly),
    results: compactResults(entry.results),
  }
}

export function overallStats(history) {
  const list = Array.isArray(history) ? history : []
  let questions = 0
  let correct = 0
  let examCount = 0
  let drillCount = 0
  let bestExamPct = null
  for (const entry of list) {
    if (!entry || typeof entry !== "object") continue
    const entryCorrect = count(entry.correct)
    const entryWrong = count(entry.wrong)
    const entrySkipped = count(entry.skipped)
    questions += entryCorrect + entryWrong + entrySkipped
    correct += entryCorrect
    if (entry.kind === "exam") {
      examCount += 1
      const pct = finiteNumber(entry.pct, pctOf(entryCorrect, entryCorrect + entryWrong + entrySkipped))
      bestExamPct = bestExamPct === null ? pct : Math.max(bestExamPct, pct)
    } else if (entry.kind === "drill") {
      drillCount += 1
    }
  }
  return {
    sessions: list.length,
    questions,
    correct,
    accuracy: pctOf(correct, questions),
    examCount,
    drillCount,
    bestExamPct,
  }
}

function lookup(collection, id) {
  if (!collection || typeof collection !== "object") return null
  if (typeof collection.get === "function") return collection.get(id) ?? null
  return Object.prototype.hasOwnProperty.call(collection, id) ? collection[id] : null
}

function findTopic(catalog, topicId) {
  const direct = lookup(catalog.topicById, topicId)
  if (direct) return direct
  if (Array.isArray(catalog.topics)) {
    const hit = catalog.topics.find((topic) => topic?.id === topicId)
    if (hit) return hit
  }
  for (const domain of Array.isArray(catalog.domains) ? catalog.domains : []) {
    for (const objective of domain?.objectives ?? []) {
      for (const topic of objective?.topics ?? []) {
        if (topic?.id === topicId) return topic
      }
    }
  }
  return null
}

function catalogOrder(catalog) {
  const order = new Map()
  const remember = (topic) => {
    if (topic?.id && !order.has(topic.id)) order.set(topic.id, order.size)
  }
  for (const domain of Array.isArray(catalog.domains) ? catalog.domains : []) {
    for (const objective of domain?.objectives ?? []) {
      for (const topic of objective?.topics ?? []) remember(topic)
    }
  }
  for (const topic of Array.isArray(catalog.topics) ? catalog.topics : []) remember(topic)
  return order
}

export function topicStats(history, catalog) {
  if (!Array.isArray(history) || !catalog || typeof catalog !== "object") return []
  const order = catalogOrder(catalog)
  const domains = Array.isArray(catalog.domains) ? catalog.domains : []
  const buckets = new Map()

  for (const entry of history) {
    if (!entry || typeof entry !== "object" || !Array.isArray(entry.results)) continue
    for (const result of entry.results) {
      if (!result || typeof result !== "object") continue
      if (typeof result.cardId !== "string" || !result.cardId || !OUTCOMES.has(result.outcome)) continue
      const card = lookup(catalog.cardById, result.cardId)
      if (!card || typeof card.topicId !== "string" || !card.topicId) continue
      let bucket = buckets.get(card.topicId)
      if (!bucket) {
        const topic = findTopic(catalog, card.topicId)
        const domainId = topic?.domainId ?? card.domainId ?? ""
        const domain = domains.find((item) => item?.id === domainId)
        bucket = {
          topicId: card.topicId,
          topicTitle: topic?.title ?? card.topicId,
          domainId,
          domainTitle: domain?.title ?? "",
          attempts: 0,
          correct: 0,
          skipped: 0,
          pct: 0,
        }
        buckets.set(card.topicId, bucket)
      }
      bucket.attempts += 1
      if (result.outcome === "correct") bucket.correct += 1
      else if (result.outcome === "skipped") bucket.skipped += 1
    }
  }

  const rows = [...buckets.values()].filter((row) => row.attempts > 0)
  for (const row of rows) row.pct = pctOf(row.correct, row.attempts)
  const rank = (row) => order.get(row.topicId) ?? Number.MAX_SAFE_INTEGER
  rows.sort(
    (a, b) =>
      a.pct - b.pct ||
      b.attempts - a.attempts ||
      rank(a) - rank(b) ||
      (a.topicId < b.topicId ? -1 : a.topicId > b.topicId ? 1 : 0),
  )
  return rows
}

function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")
    if (!Array.isArray(parsed)) return []
    return parsed.map(normalizeEntry).filter(Boolean).slice(0, MAX_ENTRIES)
  } catch {
    return []
  }
}

const history = shallowRef(typeof localStorage === "undefined" ? [] : load())

function commit(next) {
  history.value = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Private mode can block storage. The history still works for this visit.
  }
}

export function useHistory() {
  function addDrill(summary, round) {
    const entry = drillEntry(summary, round)
    commit([entry, ...history.value].slice(0, MAX_ENTRIES))
    return entry
  }

  function addExam(result) {
    const entry = examEntry(result)
    commit([entry, ...history.value].slice(0, MAX_ENTRIES))
    return entry
  }

  function clear() {
    commit([])
  }

  return { history, addDrill, addExam, clear }
}
