export const BACKUP_APP = "aplus-core1"
export const BACKUP_VERSION = 1
export const EXPORT_KEYS = [
  "aplus-core1-settings",
  "aplus-core1-known",
  "aplus-core1-troubled",
  "aplus-core1-streak",
  "aplus-core1-history",
  "aplus-core1-srs",
  "aplus-core1-plan",
  "aplus-core1-mastery",
  "aplus-core1-abbr-known",
  "aplus-core1-abbr-mastery",
]

const EXPECTED_TYPES = {
  "aplus-core1-settings": "object",
  "aplus-core1-known": "array",
  "aplus-core1-troubled": "array",
  "aplus-core1-streak": "object",
  "aplus-core1-history": "array",
  "aplus-core1-srs": "object",
  "aplus-core1-plan": "object",
  "aplus-core1-mastery": "object",
  "aplus-core1-abbr-known": "array",
  "aplus-core1-abbr-mastery": "object",
}

const ERRORS = {
  json: "That file is not valid JSON.",
  shape: "That file is not an aplus-core1 backup.",
  data: "The backup has invalid data.",
  storage: "Could not write to this browser's storage.",
}

function defaultStorage() {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

function hasKey(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key)
}

function partName(key) {
  return key.replace("aplus-core1-", "")
}

function isValidValue(key, value) {
  return EXPECTED_TYPES[key] === "array" ? Array.isArray(value) : isPlainObject(value)
}

function isUsableStorage(storage) {
  return (
    Boolean(storage) &&
    typeof storage.getItem === "function" &&
    typeof storage.setItem === "function" &&
    typeof storage.removeItem === "function"
  )
}

function validateBackup(raw) {
  if (
    !isPlainObject(raw) ||
    raw.app !== BACKUP_APP ||
    raw.version !== BACKUP_VERSION ||
    !isPlainObject(raw.data)
  ) {
    return { ok: false, error: ERRORS.shape }
  }
  const data = {}
  for (const key of EXPORT_KEYS) {
    if (!hasKey(raw.data, key)) continue
    const value = raw.data[key]
    if (!isValidValue(key, value)) {
      return { ok: false, error: `The backup has invalid ${partName(key)} data.` }
    }
    data[key] = value
  }
  return {
    ok: true,
    backup: {
      app: BACKUP_APP,
      version: BACKUP_VERSION,
      exportedAt: typeof raw.exportedAt === "string" ? raw.exportedAt : "",
      data,
    },
  }
}

export function exportData(storage = defaultStorage()) {
  const data = {}
  if (storage && typeof storage.getItem === "function") {
    for (const key of EXPORT_KEYS) {
      let text = null
      try {
        text = storage.getItem(key)
      } catch {
        continue
      }
      if (typeof text !== "string") continue
      try {
        const parsed = JSON.parse(text)
        // A stored "null" is how the app records "nothing saved yet", so it is not exported.
        if (parsed === null) continue
        data[key] = parsed
      } catch {
        // Corrupt entries are skipped so one bad key cannot break the whole backup.
      }
    }
  }
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  }
}

export function serializeExport(storage = defaultStorage()) {
  return JSON.stringify(exportData(storage), null, 2)
}

export function parseBackup(text) {
  let raw
  try {
    raw = JSON.parse(text)
  } catch {
    return { ok: false, error: ERRORS.json }
  }
  return validateBackup(raw)
}

function rollback(storage, previous) {
  for (const key of EXPORT_KEYS) {
    try {
      const value = previous.get(key)
      if (value === null || value === undefined) storage.removeItem(key)
      else storage.setItem(key, value)
    } catch {
      // Best-effort rollback: keep restoring the remaining keys.
    }
  }
}

export function importData(payload, storage = defaultStorage()) {
  const checked = typeof payload === "string" ? parseBackup(payload) : validateBackup(payload)
  if (!checked.ok) return checked
  const { data } = checked.backup

  const writes = new Map()
  for (const key of EXPORT_KEYS) {
    if (!hasKey(data, key)) continue
    try {
      writes.set(key, JSON.stringify(data[key]))
    } catch {
      return { ok: false, error: ERRORS.data }
    }
  }

  if (!isUsableStorage(storage)) return { ok: false, error: ERRORS.storage }

  const previous = new Map()
  for (const key of EXPORT_KEYS) {
    try {
      previous.set(key, storage.getItem(key))
    } catch {
      return { ok: false, error: ERRORS.storage }
    }
  }

  try {
    for (const key of EXPORT_KEYS) {
      if (writes.has(key)) storage.setItem(key, writes.get(key))
      else storage.removeItem(key)
    }
  } catch {
    rollback(storage, previous)
    return { ok: false, error: ERRORS.storage }
  }

  return { ok: true, imported: [...writes.keys()] }
}
