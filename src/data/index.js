import mobile from "./1-mobile.js"
import networking from "./2-networking.js"
import hardware from "./3-hardware.js"
import virtualization from "./4-virtualization.js"
import troubleshooting from "./5-troubleshooting.js"
import gapTopics from "./gapTopics.js"

export const exam = {
  code: "220-1201",
  title: "A+ Core 1",
}

// Gap-fill topics are appended to their objectives; existing topics and cards stay untouched.
const baseDomains = [mobile, networking, hardware, virtualization, troubleshooting]

export default baseDomains.map((domain) => ({
  ...domain,
  objectives: domain.objectives.map((objective) => {
    const extras = gapTopics.filter((entry) => entry.objectiveId === objective.id).map((entry) => entry.topic)
    return extras.length ? { ...objective, topics: [...objective.topics, ...extras] } : objective
  }),
}))
