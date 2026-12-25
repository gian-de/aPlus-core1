import { computed, onBeforeUnmount, ref, shallowRef } from "vue"
import { gradeQuestion } from "./questions.js"

export function useDrill({ draw, total = null, onFinish, onExit, onKnown, onResult, celebrateMs = 400 }) {
  const question = shallowRef(draw())
  const picked = ref([])
  const result = ref(null)
  const score = ref({ correct: 0, wrong: 0, skipped: 0 })
  const combo = ref(0)
  const bestCombo = ref(0)
  const log = ref([])
  let holdToken = 0
  let holdTimer = 0

  const answered = computed(() => score.value.correct + score.value.wrong + score.value.skipped)
  const position = computed(() => Math.min(answered.value + (result.value ? 0 : 1), total ?? Infinity))
  const canCheck = computed(() => question.value?.multi && picked.value.length > 0 && !result.value)

  function holdDelay() {
    if (typeof celebrateMs === "number") return celebrateMs
    if (celebrateMs && typeof celebrateMs === "object" && "value" in celebrateMs) return celebrateMs.value
    return 400
  }

  function cancelHold() {
    holdToken += 1
    if (holdTimer) clearTimeout(holdTimer)
    holdTimer = 0
  }

  function holdThen(done) {
    const token = ++holdToken
    holdTimer = setTimeout(() => {
      holdTimer = 0
      if (token !== holdToken) return
      done()
    }, holdDelay())
  }

  onBeforeUnmount(cancelHold)

  function record(outcome) {
    const { cardId, kind, prompt, options, topicId, domainId } = question.value
    const pickedLabels = options.filter((option) => picked.value.includes(option.id)).map((option) => option.label)
    const correctLabels = options.filter((option) => option.correct).map((option) => option.label)
    score.value = { ...score.value, [outcome]: score.value[outcome] + 1 }
    if (outcome === "correct") {
      combo.value += 1
      if (combo.value > bestCombo.value) bestCombo.value = combo.value
    } else if (outcome === "wrong" || outcome === "skipped") {
      combo.value = 0
    }
    log.value = [
      ...log.value,
      {
        cardId,
        outcome,
        kind,
        prompt,
        picked: outcome === "skipped" ? [] : pickedLabels,
        pickedIds: outcome === "skipped" ? [] : [...picked.value],
        correct: correctLabels,
        options: (question.value.options ?? []).map((o) => ({
          id: o.id,
          label: o.label,
          correct: Boolean(o.correct),
          explanation: o.explanation ?? "",
        })),
        topicId: topicId ?? null,
        domainId: domainId ?? null,
      },
    ]
    onResult?.(cardId, outcome)
  }

  function finish(endedEarly) {
    onFinish({ ...score.value, answered: answered.value, total, endedEarly, bestCombo: bestCombo.value, log: log.value })
  }

  function advance() {
    if (total != null && answered.value >= total) {
      finish(false)
      return
    }
    const next = draw()
    if (!next) {
      finish(false)
      return
    }
    question.value = next
    picked.value = []
    result.value = null
  }

  function submit() {
    if (result.value || !picked.value.length) return
    const graded = gradeQuestion(question.value, picked.value)
    record(graded.outcome)
    result.value = graded
    if (graded.outcome === "correct") holdThen(advance)
  }

  function choose(id) {
    if (result.value) return
    if (question.value.multi) {
      picked.value = picked.value.includes(id)
        ? picked.value.filter((item) => item !== id)
        : [...picked.value, id]
      return
    }
    picked.value = [id]
    submit()
  }

  function dontKnow() {
    if (result.value) return
    record("skipped")
    result.value = { outcome: "skipped", picked: [] }
  }

  function next() {
    if (result.value && result.value.outcome !== "correct") advance()
  }

  function knowIt() {
    if (result.value?.outcome === "correct") return
    onKnown(question.value.cardId)
    if (result.value) {
      advance()
      return
    }
    const replacement = draw()
    if (!replacement) {
      if (answered.value) finish(false)
      else onExit()
      return
    }
    question.value = replacement
    picked.value = []
  }

  function quit() {
    cancelHold()
    if (answered.value === 0) {
      onExit()
      return
    }
    finish(true)
  }

  return {
    question,
    picked,
    result,
    score,
    combo,
    bestCombo,
    answered,
    position,
    canCheck,
    choose,
    submit,
    dontKnow,
    next,
    knowIt,
    quit,
  }
}
