import { shallowRef } from "vue"

const STORAGE_KEY = "aplus-core1-troubled"

function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")
    return new Set(Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [])
  } catch {
    return new Set()
  }
}

const troubled = shallowRef(typeof localStorage === "undefined" ? new Set() : load())

function commit(next) {
  troubled.value = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]))
  } catch {
    // Private mode can block storage. The list still works for this visit.
  }
}

export function useTrouble() {
  function isTroubled(id) {
    return troubled.value.has(id)
  }

  function add(ids) {
    const next = new Set(troubled.value)
    for (const id of [ids].flat()) next.add(id)
    commit(next)
  }

  function remove(ids) {
    const next = new Set(troubled.value)
    for (const id of [ids].flat()) next.delete(id)
    commit(next)
  }

  function toggle(id) {
    if (isTroubled(id)) remove(id)
    else add(id)
  }

  function clear() {
    commit(new Set())
  }

  function record(cardId, outcome) {
    if (outcome === "correct") remove(cardId)
    else if (outcome === "wrong" || outcome === "skipped") add(cardId)
  }

  return { troubled, isTroubled, add, remove, toggle, clear, record }
}
