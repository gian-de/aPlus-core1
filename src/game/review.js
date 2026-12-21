export function missedItems(log, catalog) {
  if (!Array.isArray(log) || !catalog?.cardById) return []
  const missed = new Map()
  for (const entry of log) {
    if (!entry || typeof entry !== "object") continue
    if (entry.outcome !== "wrong" && entry.outcome !== "skipped") continue
    const card = catalog.cardById.get(entry.cardId)
    if (!card) continue
    missed.set(card.id, { card, entry })
  }
  return [...missed.values()]
}

export function missedCardIds(log, catalog) {
  return missedItems(log, catalog).map(({ card }) => card.id)
}

export function answerLabels(entry, card) {
  if (Array.isArray(entry?.correct) && entry.correct.length) return entry.correct
  if (!entry || !card) return []
  if (entry.kind === "define") return [card.def]
  if (entry.kind === "name") return [card.term]
  if (entry.kind === "tf") {
    if (entry.answer === true) return ["True"]
    if (entry.answer === false) return ["False"]
  }
  return []
}

export function topicBreakdown(log, catalog) {
  if (!Array.isArray(log) || !catalog?.cardById) return []
  const missed = new Set()
  const answered = new Set()
  for (const entry of log) {
    if (!entry || typeof entry !== "object") continue
    if (!catalog.cardById.has(entry.cardId)) continue
    answered.add(entry.cardId)
    if (entry.outcome === "wrong" || entry.outcome === "skipped") missed.add(entry.cardId)
  }

  const rows = []
  for (const domain of catalog.domains) {
    for (const objective of domain.objectives) {
      for (const topic of objective.topics) {
        const missedCount = topic.cards.filter((card) => missed.has(card.id)).length
        if (!missedCount) continue
        rows.push({
          domainId: domain.id,
          domainTitle: domain.title,
          topicId: topic.id,
          topicTitle: topic.title,
          objectiveTitle: objective.title,
          missed: missedCount,
          answered: topic.cards.filter((card) => answered.has(card.id)).length,
          total: topic.cards.length,
        })
      }
    }
  }

  return rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => b.row.missed - a.row.missed || a.index - b.index)
    .map(({ row }) => row)
}
