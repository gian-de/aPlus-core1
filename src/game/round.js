import { kindsFor, makeQuestion } from "./questions.js"
import { makeStatement, statementForms } from "./trivia.js"
import { shuffle } from "./model.js"

export function inScope(card, topics) {
  return topics === "all" || topics.includes(card.topicId)
}

export function canPlay(card, catalog, { mode, difficulty, styles }) {
  const topic = catalog.topicById.get(card.topicId)
  if (mode === "tf") return statementForms(card, topic).length > 0
  return kindsFor(card, topic, { difficulty, styles }).length > 0
}

export function playableCards(catalog, config) {
  return catalog.cards.filter((card) => inScope(card, config.topics) && canPlay(card, catalog, config))
}

// Deals every playable card once in random order, then reshuffles. Known cards are skipped at deal time.
export function createDealer(cards, { isKnown = () => false, rng = Math.random } = {}) {
  let queue = []
  let last = null

  function refill() {
    queue = shuffle(
      cards.filter((card) => !isKnown(card.id)),
      rng,
    )
    if (queue.length > 1 && queue[0].id === last) queue.push(queue.shift())
  }

  return {
    next() {
      while (queue.length && isKnown(queue[0].id)) queue.shift()
      if (!queue.length) refill()
      const card = queue.shift() ?? null
      if (card) last = card.id
      return card
    },
    remaining() {
      return cards.filter((card) => !isKnown(card.id)).length
    },
  }
}

export function makeCardQuestion(card, catalog, { mode, difficulty, styles, choices, rng = Math.random }) {
  if (mode === "tf") return makeStatement(card, { catalog, difficulty, rng })
  return makeQuestion(card, { catalog, difficulty, styles, choices, rng })
}
