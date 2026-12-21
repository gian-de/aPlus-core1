import { shuffle } from "./model.js"
import { gradeQuestion, STYLE_IDS } from "./questions.js"
import { makeCardQuestion, playableCards } from "./round.js"

export const EXAM_LENGTHS = [30, 60, 90]
export const PASS_SCORE = 675
export const SCALE_MIN = 100
export const SCALE_MAX = 900
export const SECONDS_PER_QUESTION = 60

const EXAM_CHOICES = 4

function examConfig(topics) {
  return { mode: "mc", difficulty: "hard", styles: STYLE_IDS, topics }
}

// Largest-remainder apportionment of question seats across weighted domains.
export function allocateByWeight(total, domains) {
  const counts = {}
  for (const domain of domains) counts[domain.id] = 0
  if (!Number.isInteger(total) || total <= 0 || !domains.length) return counts

  const weights = domains.map((domain) => {
    const weight = Number(domain.weight)
    return Number.isFinite(weight) && weight > 0 ? weight : 0
  })
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0)
  const effective = weightSum > 0 ? weights : domains.map(() => 1)
  const divisor = weightSum > 0 ? weightSum : domains.length

  let assigned = 0
  const seats = domains.map((domain, index) => {
    const product = total * effective[index]
    const base = Math.floor(product / divisor)
    counts[domain.id] = base
    assigned += base
    return { index, remainder: product - base * divisor }
  })

  seats.sort((a, b) => b.remainder - a.remainder || a.index - b.index)
  for (let seat = 0; seat < total - assigned; seat += 1) {
    counts[domains[seats[seat % seats.length].index].id] += 1
  }
  return counts
}

export function buildExam(catalog, { length = 60, rng = Math.random } = {}) {
  if (!Number.isInteger(length) || length <= 0) return []
  const pool = playableCards(catalog, examConfig("all"))
  if (!pool.length) return []

  const target = Math.min(length, pool.length)
  const counts = allocateByWeight(length, catalog.domains)
  const byDomain = new Map(catalog.domains.map((domain) => [domain.id, []]))
  const leftovers = []
  for (const card of pool) {
    const bucket = byDomain.get(card.domainId)
    if (bucket) bucket.push(card)
    else leftovers.push(card)
  }

  const chosen = []
  const seen = new Set()
  for (const domain of catalog.domains) {
    const cards = shuffle(byDomain.get(domain.id), rng)
    const want = counts[domain.id] ?? 0
    cards.forEach((card, index) => {
      if (index < want) {
        chosen.push(card)
        seen.add(card.id)
      } else {
        leftovers.push(card)
      }
    })
  }

  // Top up from any unselected cards when a domain does not have enough playable cards.
  for (const card of shuffle(leftovers, rng)) {
    if (chosen.length >= target) break
    if (seen.has(card.id)) continue
    chosen.push(card)
    seen.add(card.id)
  }

  const questions = []
  for (const card of shuffle(chosen, rng)) {
    const question = makeCardQuestion(card, catalog, {
      ...examConfig("all"),
      choices: EXAM_CHOICES,
      rng,
    })
    if (question) questions.push(question)
  }
  return questions
}

export function scaledScore(correct, total) {
  if (!Number.isFinite(total) || total <= 0) return SCALE_MIN
  const ratio = Number.isFinite(correct) ? correct / total : 0
  const pct = Math.min(1, Math.max(0, ratio))
  const score = SCALE_MIN + Math.round(pct * (SCALE_MAX - SCALE_MIN))
  return Math.min(SCALE_MAX, Math.max(SCALE_MIN, score))
}

export function gradeExam(questions, answers, catalog) {
  const list = Array.isArray(questions) ? questions : []
  const picks = Array.isArray(answers) ? answers : []
  const rows = new Map()
  for (const domain of catalog.domains) {
    rows.set(domain.id, {
      id: domain.id,
      title: domain.title,
      weight: domain.weight,
      total: 0,
      correct: 0,
      wrong: 0,
      skipped: 0,
      pct: 0,
    })
  }

  let correct = 0
  let wrong = 0
  let skipped = 0
  const items = []

  list.forEach((question, index) => {
    const picked = Array.isArray(picks[index]) ? picks[index] : []
    const outcome = picked.length ? gradeQuestion(question, picked).outcome : "skipped"
    const pickedLabels = question.options
      .filter((option) => picked.includes(option.id))
      .map((option) => option.label)
    const correctLabels = question.options.filter((option) => option.correct).map((option) => option.label)
    items.push({ question, outcome, pickedLabels, correctLabels })

    if (outcome === "correct") correct += 1
    else if (outcome === "wrong") wrong += 1
    else skipped += 1

    const row = rows.get(question.domainId)
    if (row) {
      row.total += 1
      row[outcome] += 1
    }
  })

  const total = list.length
  const byDomain = [...rows.values()]
  for (const row of byDomain) row.pct = row.total ? Math.round((row.correct / row.total) * 100) : 0
  const scaled = scaledScore(correct, total)
  return {
    total,
    correct,
    wrong,
    skipped,
    pct: total ? Math.round((correct / total) * 100) : 0,
    scaled,
    passed: scaled >= PASS_SCORE,
    byDomain,
    items,
  }
}

export function examDurationSeconds(length, timed) {
  return timed ? length * SECONDS_PER_QUESTION : null
}

export function formatDuration(seconds) {
  const value = Number(seconds)
  if (!Number.isFinite(value) || value < 0) return "00:00"
  const whole = Math.floor(value)
  const minutes = Math.floor(whole / 60)
  const rest = whole % 60
  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`
}

export function remainingSeconds(endsAt, now = Date.now()) {
  return Math.max(0, Math.ceil((endsAt - now) / 1000))
}
