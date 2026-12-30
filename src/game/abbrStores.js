import { createKnownStore } from "./known.js"
import { createMasteryStore } from "./mastery.js"

// Abbreviation study guide state lives apart from the main 665-card catalog, so known counts on
// Home, the Known list, troubled cards, SRS and mock exams stay catalog-only.
export const useAbbrKnown = createKnownStore("aplus-core1-abbr-known")
export const useAbbrMastery = createMasteryStore("aplus-core1-abbr-mastery")
