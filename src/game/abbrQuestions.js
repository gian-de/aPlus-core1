import { abbrBank } from "./abbrBank.js"
import { fakeExplanation } from "./abbrFakes.js"
import { magnitude, pickOne, shuffle, unique } from "./model.js"
import { NONE_ID } from "./optionNotes.js"
import { gradeQuestion } from "./questions.js"

export { gradeQuestion }

export const ABBR_STYLES = [
  {
    id: "expand",
    label: "Abbreviation → full name",
    hint: "See “SSH”, pick the exact words — the fakes share its initials.",
  },
  { id: "name", label: "Full name → abbreviation", hint: "See the full name, pick the abbreviation." },
  {
    id: "specs",
    label: "Ports & numbers",
    hint: "Port numbers, Wi-Fi bands, PoE watts, cable speeds. Both directions.",
  },
]

export const ABBR_STYLE_IDS = ABBR_STYLES.map((style) => style.id)

const NONE_LABEL = "None of the above"
const NONE_CHANCE = 0.25

let serial = 0
function nextId(card, kind) {
  serial += 1
  return `${card.id}:${kind}:${serial}`
}

// ---------- shared wording helpers ----------

function listNames(cards) {
  const names = cards.map((card) => card.term)
  if (names.length <= 1) return names[0] ?? ""
  if (names.length === 2) return `${names[0]} and ${names[1]}`
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`
}

function verb(cards, single, plural) {
  return cards.length > 1 ? plural : single
}

function topsOut(cards, value) {
  return `${listNames(cards)} ${verb(cards, "tops out", "top out")} at ${value}.`
}

function reachesAt(cards, value) {
  return `${listNames(cards)} ${verb(cards, "reaches", "reach")} ${value} at top speed.`
}

function provides(cards, value) {
  return `${listNames(cards)} ${verb(cards, "provides", "provide")} ${value}.`
}

function marketedAs(cards, value) {
  return `${listNames(cards)} ${verb(cards, "is", "are")} marketed as ${value}.`
}

const BAND_NOTES = {
  "2.4 GHz": "2.4 GHz: longest range, most interference.",
  "5 GHz": "5 GHz: faster, shorter range.",
  "2.4/5 GHz": "2.4/5 GHz: dual-band.",
  "2.4/5/6 GHz": "2.4/5/6 GHz: adds the clean 6 GHz band.",
}

function useBand(cards, value) {
  if (cards.length === 1) return `${cards[0].term} uses ${value}.`
  return BAND_NOTES[value] ?? `${listNames(cards)} use ${value}.`
}

// ---------- spec fields ----------

const SPEC_FIELDS = {
  wifi: {
    band: { kind: "wifiBand", ask: "Which frequency band does it use?", fact: useBand },
    speed: { kind: "wifiSpeed", ask: "Max theoretical speed?", fact: topsOut },
    gen: { kind: "wifiGen", ask: "Which Wi-Fi generation name?", fact: marketedAs },
  },
  poe: {
    power: { kind: "poePower", ask: "How much power does it provide?", fact: provides },
  },
  cat: {
    speed: { kind: "catSpeed", ask: "Max speed?", fact: topsOut },
    distance: { kind: "catDistance", ask: "Max cable length at top speed?", fact: reachesAt },
  },
}

// gen and power values are unique to one card, so they can be asked in reverse. Cable speeds and
// distances repeat (Cat 6, 6a and 7 all do 10 Gbps), so those only reverse when the value is unique.
const SPEC_REVERSE = {
  wifi: [
    {
      kind: "wifiName",
      field: "gen",
      ask: "Which standard is marketed as this Wi-Fi generation?",
      unique: false,
    },
  ],
  poe: [
    {
      kind: "poeStandard",
      field: "power",
      ask: "Which PoE standard provides this much power?",
      unique: false,
    },
  ],
  cat: [
    {
      kind: "catSpeedReverse",
      field: "speed",
      ask: "Which twisted-pair category tops out at this speed?",
      unique: true,
    },
    {
      kind: "catDistanceReverse",
      field: "distance",
      ask: "Which twisted-pair category reaches this distance at its top speed?",
      unique: true,
    },
  ],
}

function specGroup(group) {
  return abbrBank.groups.get(group) ?? []
}

function hasField(card, field) {
  return card.values[field] != null
}

function valueIsUnique(card, field) {
  return specGroup(card.group).filter((other) => other.values[field] === card.values[field]).length === 1
}

export function abbrKindsFor(card, { difficulty = "easy", styles = ABBR_STYLE_IDS } = {}) {
  const allow = (style) => difficulty === "hard" || styles.includes(style)
  const kinds = []
  if (card.kind === "abbr") {
    if (allow("expand")) kinds.push("expand")
    if (allow("name")) kinds.push("name")
  } else if (card.kind === "port") {
    if (allow("specs")) kinds.push("portOf", "protocolOnPort")
  } else if (card.kind === "spec") {
    if (!allow("specs")) return kinds
    for (const field of Object.keys(SPEC_FIELDS[card.group] ?? {})) {
      if (hasField(card, field)) kinds.push(SPEC_FIELDS[card.group][field].kind)
    }
    for (const reverse of SPEC_REVERSE[card.group] ?? []) {
      if (!hasField(card, reverse.field)) continue
      if (reverse.unique && !valueIsUnique(card, reverse.field)) continue
      kinds.push(reverse.kind)
    }
  }
  return kinds
}

export function abbrPlayableCards({ difficulty = "easy", styles = ABBR_STYLE_IDS, topics = "all" } = {}) {
  return abbrBank.cards.filter(
    (card) =>
      (topics === "all" || topics.includes(card.topicId)) &&
      abbrKindsFor(card, { difficulty, styles }).length > 0,
  )
}

// ---------- option assembly ----------

function buildOptions({ correct, wrong, choices, difficulty, rng, explain, noneRight, noneWrong }) {
  const wantNone = difficulty === "hard" && choices >= 3 && rng() < NONE_CHANCE
  let entries
  if (wantNone && wrong.length >= choices - 1) {
    const noneIsAnswer = rng() < 0.5
    const listed = noneIsAnswer ? wrong.slice(0, choices - 1) : [correct, ...wrong.slice(0, choices - 2)]
    entries = shuffle(
      listed.map((label) => ({ label, correct: !noneIsAnswer && label === correct })),
      rng,
    )
    entries.push({
      id: NONE_ID,
      label: NONE_LABEL,
      correct: noneIsAnswer,
      explanation: noneIsAnswer ? noneRight : noneWrong,
    })
  } else {
    const listed = [correct, ...wrong.slice(0, choices - 1)]
    entries = shuffle(
      listed.map((label) => ({ label, correct: label === correct })),
      rng,
    )
  }
  return entries.map((entry, index) => ({
    id: entry.id ?? `o${index}`,
    label: entry.label,
    correct: entry.correct,
    explanation: entry.explanation ?? explain(entry.label),
  }))
}

function wrongAnswerLine(correct) {
  return `The correct answer is listed above: ${correct}.`
}

// Hard mode puts look-alike abbreviations first (same starting letter), then the rest.
function lookAlikeOrder(card, rivals, rng) {
  const shuffled = shuffle(rivals, rng)
  const first = card.abbr[0].toUpperCase()
  return shuffled.sort(
    (a, b) => Number(b.abbr[0].toUpperCase() === first) - Number(a.abbr[0].toUpperCase() === first),
  )
}

// ---------- abbreviation cards ----------

function abbrRivals(card, difficulty, rng) {
  const topic = abbrBank.topicById.get(card.topicId)
  const rivals = topic.cards.filter((other) => other.kind === "abbr" && other.id !== card.id)
  return difficulty === "hard" ? lookAlikeOrder(card, rivals, rng) : shuffle(rivals, rng)
}

// Picks fake expansions that keep the real expansion's initials (DNS → "Domain Name Server").
// Easy mode prefers single-word swaps (so the other words still match); hard mode prefers
// two-word swaps so more than one word is wrong at once.
function pickFakes(card, difficulty, needed, rng) {
  const pools = card.fakes ?? { single: [], double: [] }
  const chosen = []
  const takeFrom = (pool) => {
    for (const item of shuffle(pool, rng)) {
      if (chosen.length >= needed) return
      if (chosen.some((picked) => picked.text === item.text)) continue
      chosen.push(item)
    }
  }
  if (difficulty === "hard") {
    // Up to two two-word swaps first, then single-word swaps to fill the rest.
    for (const item of shuffle(pools.double, rng).slice(0, Math.max(0, needed - 1))) {
      if (chosen.length >= needed) break
      chosen.push(item)
    }
    takeFrom(pools.single)
    takeFrom(pools.double)
    return chosen
  }
  const byPosition = new Map()
  for (const item of pools.single) {
    if (!byPosition.has(item.position)) byPosition.set(item.position, [])
    byPosition.get(item.position).push(item)
  }
  const positions = shuffle([...byPosition.keys()], rng)
  const buckets = new Map(positions.map((position) => [position, shuffle(byPosition.get(position), rng)]))
  let round = 0
  while (chosen.length < needed && round < 12) {
    for (const position of positions) {
      if (chosen.length >= needed) break
      const pick = buckets.get(position).shift()
      if (pick && !chosen.some((item) => item.text === pick.text)) chosen.push(pick)
    }
    round += 1
  }
  if (chosen.length < needed) takeFrom(pools.double)
  return chosen
}

function expandQuestion(card, ctx) {
  const { difficulty, choices, rng } = ctx
  const needed = Math.max(0, choices - 1)
  const wrong = pickFakes(card, difficulty, needed, rng).map((item) => item.text)
  const explain = (label) => {
    if (label === card.full) return `${card.abbr} stands for ${card.full}. ${card.def}`
    return fakeExplanation(card.full, label)
  }
  const options = buildOptions({
    correct: card.full,
    wrong,
    choices,
    difficulty,
    rng,
    explain,
    noneRight: `None of the listed answers fit — ${card.abbr} stands for ${card.full}.`,
    noneWrong: wrongAnswerLine(card.full),
  })
  return {
    ask: "What does it stand for?",
    prompt: card.abbr,
    promptKind: "term",
    multi: false,
    options,
    notes: [],
  }
}

function nameQuestion(card, ctx) {
  const { difficulty, choices, rng } = ctx
  const topic = abbrBank.topicById.get(card.topicId)
  const owners = new Map(
    topic.cards.filter((other) => other.kind === "abbr").map((other) => [other.abbr, other]),
  )
  const wrong = unique(
    abbrRivals(card, difficulty, rng)
      .map((rival) => rival.abbr)
      .filter((abbr) => abbr !== card.abbr),
  )
  const explain = (label) => {
    const owner = owners.get(label)
    if (!owner) return "Not one of the listed abbreviations."
    if (owner.id === card.id) return `${owner.abbr} stands for ${owner.full}. ${owner.def}`
    return `That's ${owner.full} — ${owner.def}`
  }
  const options = buildOptions({
    correct: card.abbr,
    wrong,
    choices,
    difficulty,
    rng,
    explain,
    noneRight: `None of the listed answers fit — ${card.full} is abbreviated ${card.abbr}.`,
    noneWrong: wrongAnswerLine(card.abbr),
  })
  return {
    ask: "Which abbreviation means this?",
    prompt: card.full,
    promptKind: "sentence",
    multi: false,
    options,
    notes: [],
  }
}

// ---------- port cards ----------

function portCards() {
  return abbrBank.topicById.get("network-hardware").cards.filter((card) => card.kind === "port")
}

function portOfQuestion(card, ctx) {
  const { difficulty, choices, rng } = ctx
  const pool = portCards()
  const owners = new Map(pool.map((other) => [other.port, other]))
  const rivals = shuffle(
    pool.filter((other) => other.id !== card.id),
    rng,
  )
  const wrong = unique(rivals.map((rival) => rival.port).filter((port) => port !== card.port))
  const explain = (label) => {
    const owner = owners.get(label)
    if (!owner) return "Not a port used by the listed protocols."
    if (owner.id === card.id) return `${owner.protocol} uses port ${owner.port}. ${owner.def}`
    return `Port ${owner.port} is ${owner.protocol} (${owner.full}): ${owner.def}`
  }
  const options = buildOptions({
    correct: card.port,
    wrong,
    choices,
    difficulty,
    rng,
    explain,
    noneRight: `None of the listed answers fit — ${card.protocol} uses port ${card.port}.`,
    noneWrong: wrongAnswerLine(card.port),
  })
  return {
    ask: "Which port does it use?",
    prompt: card.protocol,
    promptKind: "term",
    multi: false,
    options,
    notes: [],
  }
}

function protocolOnPortQuestion(card, ctx) {
  const { difficulty, choices, rng } = ctx
  const pool = portCards()
  const owners = new Map(pool.map((other) => [other.protocol, other]))
  const rivals = shuffle(
    pool.filter((other) => other.id !== card.id),
    rng,
  )
  if (difficulty === "hard") {
    const anchor = magnitude(card.port)
    rivals.sort((a, b) => closeness(a.port, anchor) - closeness(b.port, anchor))
  }
  const wrong = unique(rivals.map((rival) => rival.protocol).filter((protocol) => protocol !== card.protocol))
  const explain = (label) => {
    const owner = owners.get(label)
    if (!owner) return "Not one of the listed protocols."
    return `${owner.protocol} (${owner.full}) uses port ${owner.port}. ${owner.def}`
  }
  const options = buildOptions({
    correct: card.protocol,
    wrong,
    choices,
    difficulty,
    rng,
    explain,
    noneRight: `None of the listed answers fit — port ${card.port} is ${card.protocol} (${card.full}).`,
    noneWrong: wrongAnswerLine(card.protocol),
  })
  return {
    ask: "Which protocol uses this port?",
    prompt: card.port,
    promptKind: "term",
    multi: false,
    options,
    notes: [],
  }
}

function closeness(value, anchor) {
  const other = magnitude(value)
  if (anchor == null || other == null) return Number.MAX_SAFE_INTEGER
  return Math.abs(Math.log(other + 1) - Math.log(anchor + 1))
}

// ---------- spec cards (Wi-Fi, PoE, cable categories) ----------

function specForwardQuestion(card, field, ctx) {
  const { difficulty, choices, rng } = ctx
  const config = SPEC_FIELDS[card.group][field]
  const group = specGroup(card.group).filter((other) => hasField(other, field))
  const value = card.values[field]
  const wrong = unique(
    group.filter((other) => other.values[field] !== value).map((other) => other.values[field]),
  )
  const ordered = difficulty === "hard" ? sortByCloseness(value, wrong) : shuffle(wrong, rng)
  const holdersOf = (label) => group.filter((other) => other.values[field] === label)
  const explain = (label) => {
    if (label === value) return `${config.fact([card], label)} ${card.def}`
    return config.fact(holdersOf(label), label)
  }
  const options = buildOptions({
    correct: value,
    wrong: ordered,
    choices,
    difficulty,
    rng,
    explain,
    noneRight: `None of the listed answers fit — ${config.fact([card], value)}`,
    noneWrong: wrongAnswerLine(value),
  })
  return {
    ask: config.ask,
    prompt: card.term,
    promptKind: "term",
    multi: false,
    options,
    notes: [],
  }
}

function specReverseQuestion(card, reverse, ctx) {
  const { difficulty, choices, rng } = ctx
  const config = SPEC_FIELDS[card.group][reverse.field]
  const pool = specGroup(card.group).filter((other) => hasField(other, reverse.field))
  const value = card.values[reverse.field]
  const owners = new Map(pool.map((other) => [other.term, other]))
  const rivals = shuffle(
    pool.filter((other) => other.id !== card.id),
    rng,
  )
  if (difficulty === "hard") {
    const anchor = magnitude(value)
    rivals.sort(
      (a, b) => closeness(a.values[reverse.field], anchor) - closeness(b.values[reverse.field], anchor),
    )
  }
  const wrong = unique(rivals.map((rival) => rival.term).filter((term) => term !== card.term))
  const explain = (label) => {
    const owner = owners.get(label)
    if (!owner) return "Not one of the listed choices."
    return `${config.fact([owner], owner.values[reverse.field])} ${owner.def}`
  }
  const options = buildOptions({
    correct: card.term,
    wrong,
    choices,
    difficulty,
    rng,
    explain,
    noneRight: `None of the listed answers fit — ${config.fact([card], value)}`,
    noneWrong: wrongAnswerLine(card.term),
  })
  return {
    ask: reverse.ask,
    prompt: value,
    promptKind: "term",
    multi: false,
    options,
    notes: [],
  }
}

function sortByCloseness(target, values) {
  const anchor = magnitude(target)
  if (anchor == null) return values
  return [...values].sort((a, b) => closeness(a, anchor) - closeness(b, anchor))
}

// ---------- builders ----------

const BUILDERS = {
  expand: expandQuestion,
  name: nameQuestion,
  portOf: portOfQuestion,
  protocolOnPort: protocolOnPortQuestion,
  wifiBand: (card, ctx) => specForwardQuestion(card, "band", ctx),
  wifiSpeed: (card, ctx) => specForwardQuestion(card, "speed", ctx),
  wifiGen: (card, ctx) => specForwardQuestion(card, "gen", ctx),
  wifiName: (card, ctx) => specReverseQuestion(card, SPEC_REVERSE.wifi[0], ctx),
  poePower: (card, ctx) => specForwardQuestion(card, "power", ctx),
  poeStandard: (card, ctx) => specReverseQuestion(card, SPEC_REVERSE.poe[0], ctx),
  catSpeed: (card, ctx) => specForwardQuestion(card, "speed", ctx),
  catDistance: (card, ctx) => specForwardQuestion(card, "distance", ctx),
  catSpeedReverse: (card, ctx) => specReverseQuestion(card, SPEC_REVERSE.cat[0], ctx),
  catDistanceReverse: (card, ctx) => specReverseQuestion(card, SPEC_REVERSE.cat[1], ctx),
}

export function makeAbbrQuestion(
  card,
  { difficulty = "easy", styles = ABBR_STYLE_IDS, choices = 4, rng = Math.random } = {},
) {
  if (!card) return null
  const kinds = abbrKindsFor(card, { difficulty, styles })
  if (!kinds.length) return null
  const kind = pickOne(kinds, rng)
  const builder = BUILDERS[kind]
  const built = builder(card, { difficulty, choices, rng })
  const topic = abbrBank.topicById.get(card.topicId)
  return {
    id: nextId(card, kind),
    kind,
    cardId: card.id,
    topicId: card.topicId,
    domainId: "abbr",
    topicTitle: topic?.title ?? "",
    ...built,
  }
}
