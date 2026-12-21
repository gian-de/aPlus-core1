<script setup>
import { computed, ref, shallowRef } from "vue"
import ExamSetupView from "./ExamSetupView.vue"
import ExamView from "./ExamView.vue"
import ExamResultsView from "./ExamResultsView.vue"
import MissWalkthrough from "./MissWalkthrough.vue"
import { catalog } from "../game/catalog.js"
import { useTrouble } from "../game/trouble.js"
import { useSrs } from "../game/srs.js"
import { useStreak } from "../game/streak.js"
import { useHistory } from "../game/history.js"
import { buildExam, examDurationSeconds, gradeExam } from "../game/exam.js"

const emit = defineEmits(["exit", "retry-missed"])
const { add: addTrouble, remove: removeTrouble } = useTrouble()
const { record: recordSrs } = useSrs()
const { recordToday } = useStreak()
const { addExam } = useHistory()

const phase = ref("setup")
const length = ref(60)
const timed = ref(true)
const seconds = ref(null)
const questions = shallowRef([])
const answers = shallowRef([])
const result = shallowRef(null)
const reviewing = ref(false)
const runKey = ref(0)

const reviewItems = computed(() => {
  if (!result.value) return []
  return result.value.items
    .filter((item) => item.outcome !== "correct")
    .map((item) => ({
      card: catalog.cardById.get(item.question.cardId),
      entry: {
        outcome: item.outcome,
        kind: item.question.kind,
        prompt: item.question.prompt,
        picked: item.pickedLabels,
        correct: item.correctLabels,
      },
    }))
    .filter((row) => row.card)
})

function startExam({ length: count, timed: useTimer }) {
  const built = buildExam(catalog, { length: count })
  if (!built.length) return
  questions.value = built
  answers.value = built.map(() => [])
  length.value = count
  timed.value = useTimer
  seconds.value = examDurationSeconds(count, useTimer)
  result.value = null
  reviewing.value = false
  runKey.value += 1
  phase.value = "run"
}

function submitExam(finalAnswers) {
  if (phase.value !== "run") return
  recordToday()
  const graded = gradeExam(questions.value, finalAnswers, catalog)
  for (const item of graded.items) recordSrs(item.question.cardId, item.outcome)
  addExam(graded)
  const missedIds = [
    ...new Set(
      graded.items
        .filter((item) => item.outcome !== "correct")
        .map((item) => item.question.cardId)
        .filter(Boolean),
    ),
  ]
  if (missedIds.length) addTrouble(missedIds)
  answers.value = finalAnswers
  result.value = graded
  phase.value = "results"
}

function resetToSetup() {
  questions.value = []
  answers.value = []
  result.value = null
  seconds.value = null
  reviewing.value = false
  phase.value = "setup"
}
</script>

<template>
  <div class="min-h-dvh">
    <ExamSetupView v-if="phase === 'setup'" @back="emit('exit')" @start="startExam" />

    <ExamView
      v-else-if="phase === 'run'"
      :key="`exam-${runKey}`"
      :questions="questions"
      :timed="timed"
      :seconds="seconds ?? 0"
      @submit="submitExam"
    />

    <template v-else-if="phase === 'results' && result">
      <ExamResultsView
        :result="result"
        @retry-missed="emit('retry-missed', $event)"
        @review="reviewing = true"
        @new-exam="resetToSetup"
        @home="emit('exit')"
      />
      <MissWalkthrough
        v-if="reviewing"
        :items="reviewItems"
        @close="reviewing = false"
        @got-it="removeTrouble"
      />
    </template>
  </div>
</template>
