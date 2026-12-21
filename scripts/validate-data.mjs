// Builds the card catalog outside the browser so a broken card fails loudly
// in the terminal and in CI before it reaches the app's error screen.
import data from "../src/data/index.js"
import { buildCatalog } from "../src/game/catalog.js"

let catalog
try {
  catalog = buildCatalog(data)
} catch (error) {
  console.error(`Card data error: ${error.message}`)
  process.exit(1)
}

const objectives = catalog.domains.reduce((sum, domain) => sum + domain.objectives.length, 0)

console.log("Card data is valid.\n")
for (const domain of catalog.domains) {
  const topics = domain.objectives.flatMap((objective) => objective.topics)
  const cards = topics.flatMap((topic) => topic.cards)
  console.log(
    `  ${domain.id}. ${domain.title} (${domain.weight}%) — ${domain.objectives.length} objectives, ${topics.length} topics, ${cards.length} cards`,
  )
}
console.log(
  `\n${catalog.domains.length} domains, ${objectives} objectives, ${catalog.topics.length} topics, ${catalog.cards.length} cards.`,
)
