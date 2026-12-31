import test from "node:test"
import assert from "node:assert/strict"
import { abbrBank, abbrBankError, ABBR_TOPIC_IDS } from "../src/game/abbrBank.js"
import {
  ABBR_STYLES,
  ABBR_STYLE_IDS,
  abbrKindsFor,
  abbrPlayableCards,
  gradeQuestion,
  makeAbbrQuestion,
} from "../src/game/abbrQuestions.js"
import { useAbbrKnown, useAbbrMastery } from "../src/game/abbrStores.js"
import { useKnown } from "../src/game/known.js"
import { catalog } from "../src/game/catalog.js"
import { abbreviationList } from "../src/game/guide.js"
import { loadSettings, saveSettings } from "../src/game/settings.js"
import { drillEntry, normalizeEntry } from "../src/game/history.js"
import {
  diffPositions,
  fakeExplanation,
  initialsSignature,
  sameInitials,
  tokenChunks,
} from "../src/game/abbrFakes.js"
import { wordSwaps } from "../src/data/abbrFakes.js"

function seeded(seed) {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

function fakeStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
    snapshot: () => Object.fromEntries(data),
  }
}

test("the bank builds without errors and has the two requested sections", () => {
  assert.equal(abbrBankError, null)
  assert.deepEqual(ABBR_TOPIC_IDS, ["network-hardware", "everything-else"])
  assert.deepEqual(
    abbrBank.topics.map((topic) => [topic.id, topic.title, topic.cards.length]),
    [
      ["network-hardware", "Network hardware", 53],
      ["everything-else", "Everything else", 54],
    ],
  )
  assert.equal(abbrBank.cards.length, 107)
  assert.equal(abbrBank.cardById.size, 107)
})

test("every study guide abbreviation is in the quiz exactly once with its guide full name", () => {
  const guide = abbreviationList(catalog)
  const abbrCards = abbrBank.cards.filter((card) => card.kind === "abbr")
  assert.equal(abbrCards.length, guide.length)
  assert.equal(new Set(abbrCards.map((card) => card.abbr)).size, guide.length)
  for (const entry of guide) {
    const matches = abbrCards.filter((card) => card.abbr === entry.abbr)
    assert.equal(matches.length, 1, `${entry.abbr} should appear once`)
    assert.equal(matches[0].full, entry.full, `${entry.abbr} full name`)
    assert.ok(matches[0].def.length > 10, `${entry.abbr} needs a meaning`)
    assert.ok(["network-hardware", "everything-else"].includes(matches[0].topicId), `${entry.abbr} topic`)
  }
  assert.equal(abbrCards.filter((card) => card.topicId === "network-hardware").length, 37)
  assert.equal(abbrCards.filter((card) => card.topicId === "everything-else").length, 36)
})

test("network hardware holds the ports and everything else holds the Wi-Fi, PoE and cable facts", () => {
  const network = abbrBank.topicById.get("network-hardware")
  const other = abbrBank.topicById.get("everything-else")
  const ports = network.cards.filter((card) => card.kind === "port")
  const catalogPorts = catalog.topicById.get("ports").cards
  assert.equal(ports.length, catalogPorts.length)
  for (const source of catalogPorts) {
    const card = ports.find((item) => item.protocol === source.term)
    assert.ok(card, `${source.term} port card`)
    assert.equal(card.port, source.values.port)
    assert.equal(card.full, source.full)
    assert.equal(card.def, source.def)
    assert.equal(card.topicId, "network-hardware")
  }
  assert.equal(ports.find((card) => card.protocol === "SSH").port, "22")
  assert.equal(ports.find((card) => card.protocol === "HTTPS").port, "443")

  const specCards = other.cards.filter((card) => card.kind === "spec")
  assert.equal(specCards.length, 18)
  assert.equal(specCards.filter((card) => card.group === "wifi").length, 8)
  assert.equal(specCards.filter((card) => card.group === "poe").length, 4)
  assert.equal(specCards.filter((card) => card.group === "cat").length, 6)
  assert.equal(other.cards.filter((card) => card.kind === "abbr").length, 36)
  assert.deepEqual(
    ["2.4 GHz", "5 GHz", "2.4/5 GHz", "2.4/5/6 GHz"].every((band) =>
      specCards.some((card) => card.values.band === band),
    ),
    true,
  )
  assert.equal(specCards.find((card) => card.term === "PoE+ (802.3at)").values.power, "25.5 W")
  assert.equal(specCards.find((card) => card.term === "Cat 6a").values.speed, "10 Gbps")
  assert.equal(specCards.find((card) => card.term === "Cat 6a").values.distance, "100 m")
})

test("card kinds follow the section, card type and unlocked styles", () => {
  const card = (id) => abbrBank.cardById.get(id)
  assert.deepEqual(abbrKindsFor(card("abbr/ssh")), ["expand", "name"])
  assert.deepEqual(abbrKindsFor(card("port/ssh")), ["portOf", "protocolOnPort"])
  assert.deepEqual(abbrKindsFor(card("spec/wifi-802-11ac")), ["wifiBand", "wifiSpeed", "wifiGen", "wifiName"])
  assert.deepEqual(abbrKindsFor(card("spec/wifi-wi-fi-6e")), ["wifiBand", "wifiSpeed"])
  assert.deepEqual(abbrKindsFor(card("spec/poe-poeplus-802-3at")), ["poePower", "poeStandard"])
  // Cat 6a shares 10 Gbps and 100 m with other categories, so it cannot be asked in reverse.
  assert.deepEqual(abbrKindsFor(card("spec/cat-cat-6a")), ["catSpeed", "catDistance"])
  // Cat 8 is the only 40 Gbps / 30 m category, so both reverse kinds are available.
  assert.deepEqual(abbrKindsFor(card("spec/cat-cat-8")), [
    "catSpeed",
    "catDistance",
    "catSpeedReverse",
    "catDistanceReverse",
  ])
  assert.deepEqual(abbrKindsFor(card("abbr/ssh"), { difficulty: "easy", styles: ["expand"] }), ["expand"])
  assert.deepEqual(abbrKindsFor(card("abbr/ssh"), { difficulty: "easy", styles: ["name"] }), ["name"])
  assert.deepEqual(abbrKindsFor(card("abbr/ssh"), { difficulty: "easy", styles: ["specs"] }), [])
  assert.deepEqual(abbrKindsFor(card("port/ssh"), { difficulty: "easy", styles: ["expand", "name"] }), [])
  assert.deepEqual(abbrKindsFor(card("port/ssh"), { difficulty: "easy", styles: ["specs"] }), [
    "portOf",
    "protocolOnPort",
  ])
  // Hard mode ignores the style toggles and unlocks every kind.
  assert.deepEqual(abbrKindsFor(card("abbr/ssh"), { difficulty: "hard", styles: ["specs"] }), [
    "expand",
    "name",
  ])
  assert.deepEqual(abbrKindsFor(card("port/ssh"), { difficulty: "hard", styles: ["expand"] }), [
    "portOf",
    "protocolOnPort",
  ])
})

test("style toggles and sections scope the playable cards", () => {
  const all = abbrPlayableCards({ difficulty: "easy", styles: ABBR_STYLE_IDS, topics: "all" })
  assert.equal(all.length, 107)
  const expandOnly = abbrPlayableCards({ difficulty: "easy", styles: ["expand"], topics: "all" })
  assert.equal(expandOnly.length, 73)
  assert.equal(
    expandOnly.every((card) => card.kind === "abbr"),
    true,
  )
  const nameOnly = abbrPlayableCards({ difficulty: "easy", styles: ["name"], topics: "all" })
  assert.equal(nameOnly.length, 73)
  const specsOnly = abbrPlayableCards({ difficulty: "easy", styles: ["specs"], topics: "all" })
  assert.equal(specsOnly.length, 34)
  assert.equal(
    specsOnly.some((card) => card.kind === "abbr"),
    false,
  )
  assert.equal(
    abbrPlayableCards({ difficulty: "easy", styles: ["specs"], topics: ["network-hardware"] }).length,
    16,
  )
  assert.equal(
    abbrPlayableCards({ difficulty: "easy", styles: ["specs"], topics: ["everything-else"] }).length,
    18,
  )
  assert.equal(
    abbrPlayableCards({ difficulty: "easy", styles: ["expand"], topics: ["everything-else"] }).length,
    36,
  )
  assert.equal(
    abbrPlayableCards({ difficulty: "easy", styles: ["expand"], topics: ["network-hardware"] }).length,
    37,
  )
  assert.equal(abbrPlayableCards({ difficulty: "hard", styles: [], topics: "all" }).length, 107)
  assert.equal(abbrPlayableCards({ difficulty: "easy", styles: ["expand"], topics: [] }).length, 0)
})

test("every generated question is well formed in easy and hard mode", () => {
  const kinds = new Set()
  const noneByDifficulty = { easy: 0, hard: 0 }
  const totals = { easy: 0, hard: 0 }
  for (const difficulty of ["easy", "hard"]) {
    for (const [cardIndex, card] of abbrBank.cards.entries()) {
      for (let trial = 0; trial < 24; trial += 1) {
        const rng = seeded(1000 + cardIndex * 7919 + trial * 104729 + (difficulty === "hard" ? 13 : 0))
        const question = makeAbbrQuestion(card, { difficulty, choices: 4, rng })
        assert.ok(question, `${card.id} should make a question`)
        kinds.add(question.kind)
        totals[difficulty] += 1
        assert.equal(typeof question.id, "string")
        assert.equal(question.cardId, card.id)
        assert.equal(question.topicId, card.topicId)
        assert.equal(question.domainId, "abbr")
        assert.equal(question.topicTitle, abbrBank.topicById.get(card.topicId).title)
        assert.ok(question.ask.length > 0)
        assert.ok(question.prompt.length > 0)
        assert.ok(["term", "sentence"].includes(question.promptKind))
        assert.equal(question.multi, false)
        assert.deepEqual(question.notes, [])
        assert.ok(question.options.length >= 2 && question.options.length <= 4, `${card.id} option count`)
        const labels = question.options.map((option) => option.label)
        assert.equal(
          new Set(labels).size,
          labels.length,
          `${card.id} duplicate option labels: ${labels.join(" | ")}`,
        )
        assert.equal(
          question.options.filter((option) => option.correct).length,
          1,
          `${card.id} ${question.kind} correct count`,
        )
        for (const option of question.options) {
          assert.equal(typeof option.id, "string")
          assert.ok(option.label.length > 0)
          assert.ok(
            option.explanation && option.explanation.length > 5,
            `${card.id} ${question.kind}: ${option.label} explanation`,
          )
        }
        const hasNone = labels.includes("None of the above")
        if (hasNone) noneByDifficulty[difficulty] += 1
        if (difficulty === "easy")
          assert.equal(hasNone, false, `easy question must not offer None of the above (${card.id})`)
        if (hasNone) {
          const noneOption = question.options.find((option) => option.label === "None of the above")
          assert.equal(noneOption.id, "none")
          assert.equal(typeof noneOption.explanation, "string")
          if (noneOption.correct) {
            assert.match(noneOption.explanation, /^None of the listed answers fit — /)
            assert.equal(question.options.filter((option) => option.correct).length, 1)
          } else {
            assert.match(noneOption.explanation, /The correct answer is listed above: /)
            assert.ok(
              question.options.some((option) => option.correct && option.label !== "None of the above"),
            )
          }
        }
      }
    }
  }
  assert.deepEqual([...kinds].sort(), [
    "catDistance",
    "catDistanceReverse",
    "catSpeed",
    "catSpeedReverse",
    "expand",
    "name",
    "poePower",
    "poeStandard",
    "portOf",
    "protocolOnPort",
    "wifiBand",
    "wifiGen",
    "wifiName",
    "wifiSpeed",
  ])
  assert.equal(noneByDifficulty.easy, 0)
  assert.ok(
    noneByDifficulty.hard > totals.hard * 0.1,
    `hard should offer None of the above sometimes (${noneByDifficulty.hard}/${totals.hard})`,
  )
})

test("easy mode never shows None of the above across many seeds and every choice count", () => {
  for (const choices of [2, 3, 4, 5, 6]) {
    for (const card of abbrBank.cards) {
      for (let trial = 0; trial < 6; trial += 1) {
        const question = makeAbbrQuestion(card, {
          difficulty: "easy",
          choices,
          rng: seeded(card.id.length * 31 + choices * 17 + trial),
        })
        assert.equal(
          question.options.some((option) => option.label === "None of the above"),
          false,
        )
        assert.ok(question.options.length <= choices)
        assert.equal(question.options.filter((option) => option.correct).length, 1)
        assert.equal(new Set(question.options.map((option) => option.label)).size, question.options.length)
      }
    }
  }
})

test("hard mode respects the answer choice count and None of the above semantics", () => {
  for (const choices of [2, 3, 4, 5, 6]) {
    let sawNoneCorrect = 0
    let sawNoneWrong = 0
    for (const card of abbrBank.cards) {
      for (let trial = 0; trial < 10; trial += 1) {
        const question = makeAbbrQuestion(card, {
          difficulty: "hard",
          choices,
          rng: seeded(card.id.length * 53 + choices * 29 + trial * 7),
        })
        assert.ok(
          question.options.length <= choices,
          `${card.id} choices=${choices} got ${question.options.length}`,
        )
        const none = question.options.find((option) => option.label === "None of the above")
        if (!none) continue
        assert.ok(choices >= 3, "None of the above needs at least 3 choices")
        assert.equal(question.options.length, choices, "None of the above fills the last slot")
        assert.equal(question.options.filter((option) => option.correct).length, 1)
        if (none.correct) sawNoneCorrect += 1
        else sawNoneWrong += 1
      }
    }
    if (choices >= 3) {
      assert.ok(sawNoneCorrect > 0, `choices=${choices} should sometimes make None of the above the answer`)
      assert.ok(sawNoneWrong > 0, `choices=${choices} should sometimes keep the real answer listed`)
    }
  }
})

test("port questions ask both directions and use ports from the network hardware section", () => {
  const ssh = abbrBank.cardById.get("port/ssh")
  for (let trial = 0; trial < 40; trial += 1) {
    const question = makeAbbrQuestion(ssh, {
      difficulty: "easy",
      styles: ["specs"],
      choices: 4,
      rng: seeded(trial + 5),
    })
    assert.ok(["portOf", "protocolOnPort"].includes(question.kind))
    const correct = question.options.find((option) => option.correct)
    if (question.kind === "portOf") {
      assert.equal(question.ask, "Which port does it use?")
      assert.equal(question.prompt, "SSH")
      assert.equal(correct.label, "22")
      assert.equal(
        question.options.some((option) => option.label === "None of the above"),
        false,
      )
    } else {
      assert.equal(question.ask, "Which protocol uses this port?")
      assert.equal(question.prompt, "22")
      assert.equal(correct.label, "SSH")
    }
  }
  const https = abbrBank.cardById.get("port/https")
  const question = makeAbbrQuestion(https, {
    difficulty: "easy",
    styles: ["specs"],
    choices: 4,
    rng: seeded(99),
  })
  const labels = question.options.map((option) => option.label)
  assert.ok(question.kind === "portOf" ? labels.includes("443") : labels.includes("HTTPS"))
})

test("spec questions explain every option and the correct answer is right", () => {
  const cases = [
    ["spec/wifi-802-11ac", "wifiName", "Wi-Fi 5", "802.11ac", "802.11ax"],
    ["spec/poe-poe-802-3af", "poeStandard", "15.4 W", "PoE (802.3af)", "PoE+ (802.3at)"],
    ["spec/cat-cat-8", "catSpeedReverse", "40 Gbps", "Cat 8", "Cat 6a"],
  ]
  for (const [id, kind, prompt, correctLabel, decoy] of cases) {
    const card = abbrBank.cardById.get(id)
    const rng = seeded(20261230 + id.length * 97)
    let found = false
    for (let trial = 0; trial < 80 && !found; trial += 1) {
      const question = makeAbbrQuestion(card, { difficulty: "hard", choices: 4, rng })
      if (question.kind !== kind) continue
      found = true
      assert.equal(question.prompt, prompt, `${id} prompt`)
      assert.equal(question.promptKind, "term")
      const correct = question.options.find((option) => option.correct)
      // Hard mode may hide the right answer behind None of the above.
      if (correct.id !== "none") assert.equal(correct.label, correctLabel)
      assert.ok(
        question.options.some((option) => option.label === decoy || option.label === "None of the above"),
      )
      assert.ok(question.options.every((option) => option.explanation.length > 5))
    }
    assert.ok(found, `${id} should produce a ${kind} question`)
  }
})

test("gradeQuestion grades abbreviation questions correctly", () => {
  const card = abbrBank.cardById.get("abbr/ssh")
  const question = makeAbbrQuestion(card, {
    difficulty: "easy",
    styles: ["expand"],
    choices: 4,
    rng: seeded(1),
  })
  const right = question.options.find((option) => option.correct)
  const wrong = question.options.find((option) => !option.correct)
  assert.equal(gradeQuestion(question, [right.id]).outcome, "correct")
  assert.equal(gradeQuestion(question, [wrong.id]).outcome, "wrong")
  assert.equal(gradeQuestion(question, []).outcome, "wrong")
})

test("the fake-expansion word swaps are single words that keep the same starting letter", () => {
  const entries = Object.entries(wordSwaps)
  assert.ok(entries.length > 80, `expected a broad swap table, got ${entries.length}`)
  for (const [word, swaps] of entries) {
    assert.match(word, /^[a-z]+$/, `swap key "${word}" should be a single lowercase word`)
    assert.ok(Array.isArray(swaps) && swaps.length >= 1, `"${word}" needs at least one swap`)
    for (const swap of swaps) {
      assert.match(swap, /^[a-z]+$/, `swap "${swap}" for "${word}" should be a single word`)
      assert.equal(swap[0], word[0], `"${swap}" should start with the same letter as "${word}"`)
      assert.notEqual(swap, word, `"${word}" should not swap to itself`)
    }
    assert.equal(new Set(swaps).size, swaps.length, `duplicate swaps for "${word}"`)
  }
  for (const reserved of ["ip", "ata", "dimm", "3", "45", "of", "and", "version"]) {
    assert.equal(reserved in wordSwaps, false, `"${reserved}" should never be swapped`)
  }
})

test("every abbreviation has same-initial fake expansions for easy and hard decoys", () => {
  const abbrCards = abbrBank.cards.filter((card) => card.kind === "abbr")
  const realFulls = new Set(abbrCards.map((card) => card.full.toLowerCase()))
  const everyFake = []
  for (const card of abbrCards) {
    const { single, double } = card.fakes
    everyFake.push(...single, ...double)
    assert.ok(single.length >= 4, `${card.abbr} needs at least 4 single-word swaps (has ${single.length})`)
    assert.ok(single.length + double.length >= 5, `${card.abbr} needs at least 5 fakes for 6 choices`)
    const swappablePositions = new Set(single.map((fake) => fake.position))
    if (swappablePositions.size >= 2) {
      assert.ok(double.length >= 3, `${card.abbr} should have double-word swaps too (has ${double.length})`)
    }
    const seen = new Set([card.full.toLowerCase()])
    for (const fake of [...single, ...double]) {
      const key = fake.text.toLowerCase()
      assert.equal(
        key === card.full.toLowerCase(),
        false,
        `${card.abbr}: "${fake.text}" matches the real expansion`,
      )
      assert.equal(realFulls.has(key), false, `${card.abbr}: "${fake.text}" is another real expansion`)
      assert.equal(seen.has(key), false, `${card.abbr}: duplicate fake "${fake.text}"`)
      seen.add(key)
      assert.equal(
        sameInitials(card.full, fake.text),
        true,
        `${card.abbr}: "${fake.text}" should keep the initials of "${card.full}"`,
      )
      assert.deepEqual(initialsSignature(fake.text), initialsSignature(card.full), `${card.abbr} signature`)
      assert.equal(
        tokenChunks(fake.text).length,
        tokenChunks(card.full).length,
        `${card.abbr}: word count should match`,
      )
    }
    for (const fake of single) {
      const changed = diffPositions(card.full, fake.text)
      assert.deepEqual(changed, [fake.position], `${card.abbr}: single swap "${fake.text}" changes one word`)
    }
    for (const fake of double) {
      const changed = diffPositions(card.full, fake.text)
      assert.equal(changed.length, 2, `${card.abbr}: double swap "${fake.text}" changes two words`)
    }
  }
  // No fake may repeat a word ("Dual Inline Module Module", "System as a System").
  for (const fake of everyFake) {
    const words = fake.text.toLowerCase().match(/[a-z0-9]+/g)
    assert.equal(new Set(words).size, words.length, `"${fake.text}" repeats a word`)
  }
  // The user's FTP example: one-word swaps like Folder / Transmission must be in the pool.
  const ftp = abbrBank.cardById.get("abbr/ftp")
  assert.equal(ftp.full, "File Transfer Protocol")
  const ftpFakes = [...ftp.fakes.single, ...ftp.fakes.double].map((fake) => fake.text)
  for (const expected of [
    "Folder Transfer Protocol",
    "File Transmission Protocol",
    "Folder Transmission Protocol",
    "Fast Transfer Protocol",
    "File Transport Protocol",
  ]) {
    assert.ok(ftpFakes.includes(expected), `FTP fakes should include "${expected}"`)
  }
  assert.ok(
    ftp.fakes.single.some(
      (fake) => diffPositions(ftp.full, fake.text).length === 1 && fake.text !== ftp.full,
    ),
    "FTP has single-word swaps",
  )
})

test("fake explanations point out the changed word or give the real expansion", () => {
  const dns = abbrBank.cardById.get("abbr/dns")
  assert.equal(
    fakeExplanation(dns.full, "Domain Name Server"),
    "Almost — “System” belongs there, not “Server.”",
  )
  assert.equal(
    fakeExplanation(dns.full, "Direct Name System"),
    "Almost — “Domain” belongs there, not “Direct.”",
  )
  assert.equal(
    fakeExplanation(dns.full, "Direct Network Server"),
    "Not the real expansion — it should read “Domain Name System.”",
  )
  assert.equal(
    fakeExplanation(dns.full, dns.full),
    "Not the real expansion — it should read “Domain Name System.”",
  )
})

test("expand questions offer only same-initial fakes in easy and hard mode", () => {
  const abbrCards = abbrBank.cards.filter((card) => card.kind === "abbr")
  const realFulls = new Set(abbrCards.map((card) => card.full.toLowerCase()))
  const totals = { easy: 0, hard: 0 }
  const hardDoubles = { seen: 0, total: 0 }
  for (const difficulty of ["easy", "hard"]) {
    for (const [index, card] of abbrCards.entries()) {
      const rng = seeded(7000 + index * 101 + (difficulty === "hard" ? 53 : 0))
      for (let trial = 0; trial < 16; trial += 1) {
        const question = makeAbbrQuestion(card, { difficulty, styles: ["expand"], choices: 4, rng })
        // Hard mode ignores the style switches and mixes expand + name questions; check the expand ones.
        if (question.kind !== "expand") {
          assert.equal(difficulty, "hard")
          continue
        }
        totals[difficulty] += 1
        // Every card has at least 5 fakes, so choices=4 always fills 4 options.
        assert.equal(question.options.length, 4, `${card.abbr} ${difficulty} options`)
        const correct = question.options.find((option) => option.correct)
        const none = question.options.find((option) => option.label === "None of the above")
        const listed = question.options.filter((option) => option.label !== "None of the above")
        const fakes = listed.filter((option) => option.label !== card.full)
        for (const option of listed) {
          assert.equal(
            sameInitials(option.label, card.full),
            true,
            `${card.abbr} ${difficulty}: "${option.label}" must share the initials of "${card.full}"`,
          )
          assert.deepEqual(initialsSignature(option.label), initialsSignature(card.full))
        }
        for (const fake of fakes) {
          assert.equal(
            realFulls.has(fake.label.toLowerCase()),
            false,
            `${card.abbr}: "${fake.label}" is not a real expansion`,
          )
          assert.equal(fake.correct, false)
          const changed = diffPositions(card.full, fake.label)
          assert.ok(changed.length >= 1)
          if (difficulty === "easy") {
            assert.equal(changed.length, 1, `easy decoys change exactly one word: "${fake.label}"`)
            assert.match(fake.explanation, /^Almost — “.+?” belongs there, not “.+\.”$/)
          } else {
            if (changed.length === 1) assert.match(fake.explanation, /^Almost — /)
            else assert.match(fake.explanation, /^Not the real expansion — it should read “/)
            hardDoubles.total += 1
            if (changed.length === 2) hardDoubles.seen += 1
          }
        }
        if (correct.id !== "none") {
          assert.equal(correct.label, card.full)
          assert.match(
            correct.explanation,
            new RegExp(`^${card.abbr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} stands for `),
          )
          if (difficulty === "easy") {
            assert.equal(
              listed.length,
              4,
              "easy: the real expansion plus three fakes, never None of the above",
            )
            assert.equal(fakes.length, 3)
          } else if (none) {
            assert.equal(listed.length, 3, "hard with None listed: the real expansion plus two fakes")
            assert.equal(fakes.length, 2)
            assert.match(none.explanation, /^The correct answer is listed above: /)
          } else {
            assert.equal(listed.length, 4, "hard without None: the real expansion plus three fakes")
            assert.equal(fakes.length, 3)
          }
        } else {
          assert.equal(correct.label, "None of the above")
          assert.equal(listed.length, 3, "None of the above: three fakes are listed")
          assert.equal(fakes.length, 3)
          assert.match(correct.explanation, /^None of the listed answers fit — /)
          assert.ok(correct.explanation.includes(card.full))
        }
      }
    }
  }
  assert.ok(totals.easy > 1000 && totals.hard > 400, JSON.stringify(totals))
  assert.ok(
    hardDoubles.seen > hardDoubles.total * 0.2,
    `hard mode should often include two-word swaps (${hardDoubles.seen}/${hardDoubles.total})`,
  )
})

test("DNS easy mode mixes one-word-changed fakes like Domain Name Server and Direct Name System", () => {
  const dns = abbrBank.cardById.get("abbr/dns")
  assert.equal(dns.full, "Domain Name System")
  assert.deepEqual(initialsSignature(dns.full), ["D", "N", "S"])
  const rng = seeded(20261230)
  const seen = new Set()
  for (let trial = 0; trial < 80; trial += 1) {
    const question = makeAbbrQuestion(dns, { difficulty: "easy", styles: ["expand"], choices: 4, rng })
    const correct = question.options.find((option) => option.correct)
    assert.equal(correct.label, "Domain Name System")
    for (const option of question.options) {
      if (option.correct) continue
      seen.add(option.label)
      assert.match(
        option.label,
        /^(Direct|Dynamic|Digital|Data|Domain) (Name|Network|Node|Naming) (System|Server|Service|Software|Scheme)$/,
      )
      assert.equal(sameInitials(option.label, "Domain Name System"), true)
      const changed = diffPositions("Domain Name System", option.label)
      assert.equal(changed.length, 1, `easy DNS decoy changes one word: ${option.label}`)
    }
    assert.equal(question.options.length, 4)
  }
  assert.ok(seen.has("Domain Name Server"), "DNS should offer Domain Name Server as a decoy")
  assert.ok(
    seen.has("Direct Name System") ||
      seen.has("Dynamic Name System") ||
      seen.has("Digital Name System") ||
      seen.has("Data Name System"),
    "DNS should offer a changed-first-word decoy",
  )
  assert.ok(
    seen.has("Domain Network System") || seen.has("Domain Node System") || seen.has("Domain Naming System"),
    "DNS should offer a changed-middle-word decoy",
  )
  assert.equal(seen.has("Domain Name System"), false, "the real expansion must not appear as a decoy")
  // Other abbreviations' real names like POP3 or SMB must never show up as options any more.
  for (const foreign of [
    "Post Office Protocol version 3",
    "Server Message Block",
    "Digital Subscriber Line",
  ]) {
    assert.equal(seen.has(foreign), false, `"${foreign}" should not be a DNS decoy`)
  }
})

test("reverse 'which abbreviation' questions still use real abbreviations", () => {
  const dns = abbrBank.cardById.get("abbr/dns")
  const rng = seeded(99)
  for (let trial = 0; trial < 30; trial += 1) {
    const question = makeAbbrQuestion(dns, { difficulty: "easy", styles: ["name"], choices: 4, rng })
    assert.equal(question.kind, "name")
    assert.equal(question.prompt, "Domain Name System")
    const correct = question.options.find((option) => option.correct)
    assert.equal(correct.label, "DNS")
    for (const option of question.options) {
      if (option.correct) continue
      const owner = abbrBank.cards.find((card) => card.kind === "abbr" && card.abbr === option.label)
      assert.ok(owner, `"${option.label}" should be a real abbreviation`)
      assert.notEqual(option.label, "DNS")
    }
  }
})

test("abbr known store is separate from the catalog known list", () => {
  const abbr = useAbbrKnown()
  const main = useKnown()
  abbr.clear()
  main.clear()
  abbr.mark("abbr/ssh")
  abbr.mark(["port/https", "spec/cat-cat-8"])
  assert.equal(abbr.isKnown("abbr/ssh"), true)
  assert.equal(abbr.known.value.size, 3)
  assert.equal(main.known.value.size, 0)
  assert.equal(main.isKnown("abbr/ssh"), false)
  abbr.toggle("abbr/ssh")
  assert.equal(abbr.isKnown("abbr/ssh"), false)
  abbr.unmark("port/https")
  assert.equal(abbr.known.value.size, 1)
  abbr.clear()
  assert.equal(abbr.known.value.size, 0)
  main.clear()
})

test("abbr mastery counts consecutive corrects per card and resets on wrong or skipped", () => {
  const { progress, record, reset } = useAbbrMastery()
  reset()
  assert.equal(record("abbr/ssh", "correct", 2), false)
  assert.deepEqual(progress.value, { "abbr/ssh": 1 })
  assert.equal(record("abbr/ssh", "correct", 2), true)
  assert.deepEqual(progress.value, {})
  assert.equal(record("port/ssh", "correct", 3), false)
  assert.equal(record("port/ssh", "correct", 3), false)
  assert.equal(record("port/ssh", "wrong", 3), false)
  assert.equal(Object.hasOwn(progress.value, "port/ssh"), false)
  assert.equal(record("port/ssh", "correct", 3), false)
  assert.equal(progress.value["port/ssh"], 1)
  assert.equal(record("port/ssh", "skipped", 3), false)
  assert.deepEqual(progress.value, {})
  assert.equal(record("abbr/tcp", "correct", 99), false)
  assert.equal(record("abbr/tcp", "correct", 99), false)
  assert.equal(record("abbr/tcp", "correct", 99), false)
  assert.equal(record("abbr/tcp", "correct", 99), true, "invalid threshold falls back to 4")
  reset()
  assert.deepEqual(progress.value, {})
})

test("abbr stores persist under their own localStorage keys and tolerate bad storage", async () => {
  const store = fakeStorage()
  globalThis.localStorage = store
  try {
    const mod = await import("../src/game/abbrStores.js?persist")
    const known = mod.useAbbrKnown()
    const mastery = mod.useAbbrMastery()
    known.clear()
    known.mark("abbr/ssh")
    mastery.reset()
    mastery.record("abbr/ssh", "correct", 4)
    assert.deepEqual(JSON.parse(store.getItem("aplus-core1-abbr-known")), ["abbr/ssh"])
    assert.deepEqual(JSON.parse(store.getItem("aplus-core1-abbr-mastery")), { "abbr/ssh": 1 })
    assert.equal(store.getItem("aplus-core1-known"), null)
    assert.equal(store.getItem("aplus-core1-mastery"), null)
    assert.equal(store.getItem("aplus-core1-abbr-known").includes("card-1"), false)
  } finally {
    delete globalThis.localStorage
  }

  for (const [name, initial] of [
    ["corrupt", "{not json"],
    ["array", "[]"],
    ["numbers", JSON.stringify(["abbr/ssh", 5, null, "port/https"])],
  ]) {
    globalThis.localStorage = fakeStorage({ "aplus-core1-abbr-known": initial })
    try {
      const mod = await import(`../src/game/abbrStores.js?known-${name}`)
      const { known } = mod.useAbbrKnown()
      const expected = name === "numbers" ? ["abbr/ssh", "port/https"] : []
      assert.deepEqual([...known.value], expected, name)
    } finally {
      delete globalThis.localStorage
    }
  }

  const blocked = {
    getItem() {
      throw new Error("blocked")
    },
    setItem() {
      throw new Error("blocked")
    },
  }
  globalThis.localStorage = blocked
  try {
    const mod = await import("../src/game/abbrStores.js?blocked")
    const known = mod.useAbbrKnown()
    const mastery = mod.useAbbrMastery()
    known.mark("abbr/ssh")
    assert.equal(known.isKnown("abbr/ssh"), true)
    assert.equal(mastery.record("abbr/ssh", "correct", 2), false)
    assert.equal(mastery.progress.value["abbr/ssh"], 1)
  } finally {
    delete globalThis.localStorage
  }
})

test("settings add abbr defaults without changing mc or tf defaults", () => {
  const settings = loadSettings()
  assert.deepEqual(settings.abbr.easy, {
    topics: "all",
    styles: [...ABBR_STYLE_IDS],
    count: 10,
    choices: 4,
  })
  assert.deepEqual(settings.abbr.hard, { topics: "all", count: 10, choices: 4 })
  assert.equal(settings.lastLevel.abbr, "easy")
  assert.deepEqual(settings.mc.easy.styles, ["define", "name", "specs"])
  assert.equal(settings.tf.easy.count, "endless")
  assert.deepEqual(ABBR_STYLE_IDS, ["expand", "name", "specs"])
  assert.equal(ABBR_STYLES.length, 3)
})

test("settings normalize abbr sections, styles, count, choices and last level", () => {
  const saved = saveSettings({
    abbr: {
      easy: {
        topics: ["network-hardware", "network-hardware", 7, "everything-else"],
        styles: ["specs", "bogus", "specs"],
        count: 9999,
        choices: 2,
      },
      hard: { topics: "nope", count: 0, choices: 9 },
    },
    lastLevel: { mc: "easy", tf: "easy", abbr: "hard" },
  })
  assert.deepEqual(saved.abbr.easy, {
    topics: ["network-hardware", "everything-else"],
    styles: ["specs"],
    count: 200,
    choices: 2,
  })
  assert.deepEqual(saved.abbr.hard, { topics: "all", count: 10, choices: 4 })
  assert.equal(saved.lastLevel.abbr, "hard")

  const bogusStyles = saveSettings({
    abbr: { easy: { styles: ["define", "name-only"] } },
    lastLevel: { abbr: "expert" },
  })
  // Main-catalog style ids are not valid for the abbreviation quiz, so it falls back to every abbr style.
  assert.deepEqual(bogusStyles.abbr.easy.styles, [...ABBR_STYLE_IDS])
  assert.equal(bogusStyles.lastLevel.abbr, "easy")

  const store = fakeStorage()
  globalThis.localStorage = store
  try {
    const persisted = saveSettings({
      ...loadSettings(),
      abbr: { easy: { count: 20, styles: ["name"] }, hard: { count: 30 } },
    })
    assert.equal(persisted.abbr.easy.count, 20)
    assert.equal(loadSettings().abbr.easy.count, 20)
    assert.deepEqual(loadSettings().abbr.easy.styles, ["name"])
    assert.equal(loadSettings().abbr.hard.count, 30)
  } finally {
    delete globalThis.localStorage
  }
})

test("history keeps abbreviation rounds labelled as abbr", () => {
  const summary = {
    correct: 3,
    wrong: 1,
    skipped: 0,
    answered: 4,
    total: 4,
    log: [{ cardId: "abbr/ssh", outcome: "wrong" }],
  }
  const entry = drillEntry(
    summary,
    { mode: "abbr", difficulty: "hard", total: 4 },
    new Date("2026-12-30T10:00:00Z"),
  )
  assert.equal(entry.mode, "abbr")
  assert.equal(entry.difficulty, "hard")
  assert.equal(entry.pct, 75)
  assert.deepEqual(entry.results, [{ cardId: "abbr/ssh", outcome: "wrong" }])
  assert.equal(normalizeEntry(entry).mode, "abbr")
  assert.equal(normalizeEntry({ ...entry, mode: "abbr" }).mode, "abbr")
  assert.equal(drillEntry(summary, { mode: "mystery" }).mode, "mc")
  assert.equal(normalizeEntry({ ...entry, mode: "mystery" }).mode, "mc")
})
