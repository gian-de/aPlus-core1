import { shallowRef } from "vue"

export function createKnownStore(storageKey) {
  function load() {
    try {
      const parsed = JSON.parse(localStorage.getItem(storageKey) || "[]")
      return new Set(Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [])
    } catch {
      return new Set()
    }
  }

  const known = shallowRef(typeof localStorage === "undefined" ? new Set() : load())

  function commit(next) {
    known.value = next
    try {
      localStorage.setItem(storageKey, JSON.stringify([...next]))
    } catch {
      // Private mode can block storage. The list still works for this visit.
    }
  }

  function isKnown(id) {
    return known.value.has(id)
  }

  function mark(ids) {
    const next = new Set(known.value)
    for (const id of [ids].flat()) next.add(id)
    commit(next)
  }

  function unmark(ids) {
    const next = new Set(known.value)
    for (const id of [ids].flat()) next.delete(id)
    commit(next)
  }

  function toggle(id) {
    if (isKnown(id)) unmark(id)
    else mark(id)
  }

  function clear() {
    commit(new Set())
  }

  return () => ({ known, isKnown, mark, unmark, toggle, clear })
}

export const useKnown = createKnownStore("aplus-core1-known")
