import { computed, ref, shallowRef } from "vue"
import { gradeQuestion } from "./questions.js"

export function useDrill({ draw, total = null, onFinish, onExit, onKnown }) {
  const question = shallowRef(draw())
  const picked = ref([])
  const result = ref(null)
  const score = ref({ correct: 0, wrong: 0, skipped: 0 })
  const log = ref([])

  const answered = computed(() => score.value.correct + score.value.wrong + score.value.skipped)
  const position = computed(() => Math.min(answered.value + (result.value ? 0 : 1), total ?? Infinity))
  const canCheck = computed(() => question.value?.multi && picked.value.length > 0 && !result.value)

  function record(outcome) {
    const { cardId, kind, prompt, options } = question.value
    const pickedLabels = options.filter((option) => picked.value.includes(option.id)).map((option) => option.label)
    score.value = { ...score.value, [outcome]: score.value[outcome] + 1 }
    log.value = [...log.value, { cardId, outcome, kind, prompt, picked: outcome === "skipped" ? [] : pickedLabels }]
  }

  function finish(endedEarly) {
    onFinish({ ...score.value, answered: answered.value, total, endedEarly, log: log.value })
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
    if (graded.outcome === "correct") {
      advance()
      return
    }
    result.value = graded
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
    if (result.value) advance()
  }

  function knowIt() {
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
