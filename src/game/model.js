export function unique(list) {
  return [...new Set(list)]
}

export function shuffle(list, rng = Math.random) {
  const copy = [...list]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rng() * (index + 1))
    ;[copy[index], copy[swap]] = [copy[swap], copy[index]]
  }
  return copy
}

export function pickOne(list, rng = Math.random) {
  return list[Math.floor(rng() * list.length)]
}

export function slug(text) {
  return String(text)
    .toLowerCase()
    .replace(/\+/g, "plus")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

export function fill(template, values) {
  return template.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match)
}

export function displayTerm(card) {
  if (card.full && card.abbr === card.term) return `${card.term} (${card.full})`
  return card.term
}

export function wordCount(text) {
  return String(text).trim().split(/\s+/).filter(Boolean).length
}

const SCALE = { k: 1e3, K: 1e3, M: 1e6, G: 1e9, T: 1e12 }

// Rough size of a spec value so Hard mode can pick the closest wrong number.
export function magnitude(value) {
  const match = String(value).replace(/,/g, "").match(/(\d+(?:\.\d+)?)\s*([kKMGT])?/)
  if (!match) return null
  return Number(match[1]) * (SCALE[match[2]] ?? 1)
}

export function byCloseness(target, values) {
  const anchor = magnitude(target)
  if (anchor == null) return values
  return [...values].sort((a, b) => {
    const left = magnitude(a)
    const right = magnitude(b)
    if (left == null) return 1
    if (right == null) return -1
    return Math.abs(Math.log(left + 1) - Math.log(anchor + 1)) - Math.abs(Math.log(right + 1) - Math.log(anchor + 1))
  })
}
