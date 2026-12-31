import { wordSwaps } from "../data/abbrFakes.js"

const CHUNK = /[A-Za-z0-9]+/g

// Splits text into alphanumeric words with their positions, so a swap can replace one word and
// leave punctuation, hyphens, slashes and commas exactly where they were.
export function tokenChunks(text) {
  const chunks = []
  for (const match of String(text ?? "").matchAll(CHUNK)) {
    chunks.push({ text: match[0], start: match.index, end: match.index + match[0].length })
  }
  return chunks
}

// First letter of every word, e.g. "Domain Name System" → ["D", "N", "S"]. Two expansions with the
// same signature share their initials, which is what makes a fake expansion look convincing.
export function initialsSignature(text) {
  return tokenChunks(text).map((chunk) => chunk.text[0].toUpperCase())
}

export function sameInitials(a, b) {
  const left = initialsSignature(a)
  const right = initialsSignature(b)
  return left.length === right.length && left.every((letter, index) => letter === right[index])
}

// Words whose spelling differs between the real expansion and a fake one.
export function diffPositions(real, fake) {
  const left = tokenChunks(real)
  const right = tokenChunks(fake)
  if (left.length !== right.length) return null
  const positions = []
  for (let index = 0; index < left.length; index += 1) {
    if (left[index].text.toLowerCase() !== right[index].text.toLowerCase()) positions.push(index)
  }
  return positions
}

export function applyWordCase(original, replacement) {
  if (!/^[a-z]/.test(original) && original === original.toUpperCase() && original.length > 1) {
    return replacement.toUpperCase()
  }
  if (original[0] === original[0].toUpperCase()) {
    return replacement[0].toUpperCase() + replacement.slice(1)
  }
  return replacement.toLowerCase()
}

function alternativesFor(token) {
  const list = wordSwaps[token.toLowerCase()] ?? []
  const first = token[0].toLowerCase()
  return [...new Set(list)].filter((alt) => /^[a-z]+$/i.test(alt) && alt[0].toLowerCase() === first)
}

function replaceChunks(full, chunks, replacements) {
  const sorted = [...replacements].sort((a, b) => a.index - b.index)
  let out = ""
  let cursor = 0
  for (const { index, alt } of sorted) {
    const chunk = chunks[index]
    out += full.slice(cursor, chunk.start) + applyWordCase(chunk.text, alt)
    cursor = chunk.end
  }
  return out + full.slice(cursor)
}

// Builds all single-word-swap and two-word-swap fakes for one real expansion. Fakes that match the
// real expansion or any other real expansion in the bank are skipped.
export function fakeExpansionPools(full, realFullNamesLower = new Set()) {
  const chunks = tokenChunks(full)
  const realKey = full.toLowerCase()
  const swappable = []
  chunks.forEach((chunk, index) => {
    const alts = alternativesFor(chunk.text)
    if (alts.length) swappable.push({ index, alts })
  })

  const single = []
  const double = []
  const seen = new Set([realKey])

  const add = (list, text, position) => {
    const key = text.toLowerCase()
    if (seen.has(key) || realFullNamesLower.has(key)) return
    if (!sameInitials(full, text)) return
    // Skip fakes that repeat a word ("System as a System", "Dual Inline Module Module").
    const words = tokenChunks(text).map((chunk) => chunk.text.toLowerCase())
    if (new Set(words).size !== words.length) return
    seen.add(key)
    list.push({ text, position })
  }

  for (const { index, alts } of swappable) {
    for (const alt of alts) {
      add(single, replaceChunks(full, chunks, [{ index, alt }]), index)
    }
  }
  for (let a = 0; a < swappable.length; a += 1) {
    for (let b = a + 1; b < swappable.length; b += 1) {
      for (const altA of swappable[a].alts) {
        for (const altB of swappable[b].alts) {
          const text = replaceChunks(full, chunks, [
            { index: swappable[a].index, alt: altA },
            { index: swappable[b].index, alt: altB },
          ])
          add(double, text, swappable[a].index)
        }
      }
    }
  }
  return { single, double }
}

// Explanation shown under a fake option in the option breakdown.
export function fakeExplanation(real, fake) {
  const realChunks = tokenChunks(real)
  const fakeChunks = tokenChunks(fake)
  const changed = diffPositions(real, fake)
  if (!changed) return `Not the real expansion — it should read “${real}.”`
  if (changed.length === 1) {
    const index = changed[0]
    return `Almost — “${realChunks[index].text}” belongs there, not “${fakeChunks[index].text}.”`
  }
  return `Not the real expansion — it should read “${real}.”`
}
