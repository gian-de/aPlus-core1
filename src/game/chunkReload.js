export const CHUNK_RELOAD_KEY = "aplus-core1-chunk-reload"
export const CHUNK_RELOAD_COOLDOWN_MS = 30000
export const RELOAD_RESUME_KEY = "aplus-core1-reload-resume"

// Decides whether a failed lazy-chunk load should trigger one page reload. A reload fetches the
// current deploy's index.html and asset names, fixing "old tab asks for a chunk the server no
// longer has". A sessionStorage timestamp keeps a persistent failure (e.g. offline) from looping.
export function shouldReloadForChunkError(storage, now = Date.now()) {
  try {
    if (!storage || typeof storage.getItem !== "function" || typeof storage.setItem !== "function") {
      return false
    }
    const last = Number(storage.getItem(CHUNK_RELOAD_KEY) || 0)
    if (Number.isFinite(last) && last > 0 && Math.abs(now - last) < CHUNK_RELOAD_COOLDOWN_MS) return false
    storage.setItem(CHUNK_RELOAD_KEY, String(now))
    return true
  } catch {
    return false
  }
}

// Remembers which screen to reopen after a chunk-error reload (e.g. "notes"), so the tap that
// failed lands on the screen the user wanted once the fresh version loads.
export function markReloadResume(storage, screen) {
  try {
    if (!storage || typeof storage.setItem !== "function") return
    if (typeof screen !== "string" || !screen) return
    storage.setItem(RELOAD_RESUME_KEY, screen)
  } catch {
    // Storage can be blocked; the reload still happens, just back on Home.
  }
}

export function takeReloadResume(storage) {
  try {
    if (!storage || typeof storage.getItem !== "function") return null
    const value = storage.getItem(RELOAD_RESUME_KEY)
    if (typeof storage.removeItem === "function") storage.removeItem(RELOAD_RESUME_KEY)
    return typeof value === "string" && value ? value : null
  } catch {
    return null
  }
}
