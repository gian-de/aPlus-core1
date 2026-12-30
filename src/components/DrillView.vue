<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, watch } from "vue"
import { useMediaQuery } from "@vueuse/core"
import AppBar from "./AppBar.vue"
import ConfettiBurst from "./ConfettiBurst.vue"
import NoteCard from "./NoteCard.vue"
import OptionBreakdown from "./OptionBreakdown.vue"
import { catalog } from "../game/catalog.js"
import { useAbbrKnown } from "../game/abbrStores.js"
import { useKnown } from "../game/known.js"
import { useDrill } from "../game/useDrill.js"
import { NONE_ID } from "../game/questions.js"

const props = defineProps({
  mode: { type: String, required: true },
  difficulty: { type: String, required: true },
  total: { type: Number, default: null },
  draw: { type: Function, required: true },
})

const emit = defineEmits(["done", "exit", "known", "result"])

const reduce = useMediaQuery("(prefers-reduced-motion: reduce)")
const celebrateMs = computed(() => (reduce.value ? 180 : 400))

const {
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
  combo,
} = useDrill({
  draw: props.draw,
  total: props.total,
  celebrateMs,
  onFinish: (summary) => emit("done", summary),
  onExit: () => emit("exit"),
  onKnown: (cardId) => emit("known", cardId),
  onResult: (cardId, outcome) => emit("result", cardId, outcome),
})

const { known } = useKnown()
const { known: abbrKnown } = useAbbrKnown()

const missed = computed(() => score.value.wrong + score.value.skipped)
const correct = computed(() => result.value?.outcome === "correct")
const binary = computed(() => props.mode === "tf")
const isAbbr = computed(() => props.mode === "abbr")
const justMastered = computed(
  () => correct.value && (isAbbr.value ? abbrKnown.value : known.value).has(question.value.cardId),
)

const title = computed(() => {
  const label = binary.value ? "True or false" : isAbbr.value ? "Abbreviations" : "Multiple choice"
  return `${props.difficulty === "hard" ? "Hard" : "Easy"} · ${label}`
})
// Abbreviation questions explain every option inline, so they have no catalog note cards.
const notes = computed(() =>
  isAbbr.value ? [] : question.value.notes.map((id) => catalog.cardById.get(id)).filter(Boolean),
)
const termPrompt = computed(() => question.value.promptKind === "term")

function tone(option) {
  const chosen = picked.value.includes(option.id)
  if (!result.value) return chosen ? "chosen" : "idle"
  if (option.correct) return chosen ? "right" : "reveal"
  return chosen ? "wrong" : "dim"
}

const TONES = {
  idle: "bg-card text-ink ring-transparent",
  chosen: "bg-accent/10 text-ink ring-accent",
  right: "bg-good text-on-good ring-good",
  reveal: "bg-card text-good ring-good",
  wrong: "bg-bad text-on-bad ring-bad",
  dim: "bg-card text-ink-2 ring-transparent opacity-60",
}

const verdict = computed(() => {
  if (!result.value) return ""
  if (result.value.outcome === "skipped") return "Here's the answer"
  return "Not quite"
})

const tfLine = computed(() => {
  if (!binary.value || !result.value) return ""
  return question.value.answer ? "That statement is true." : `That statement is false. ${question.value.truth}`
})

const noneWasRight = computed(() =>
  question.value.options.some((option) => option.id === NONE_ID && option.correct),
)

watch(question, async () => {
  await nextTick()
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
})

function onKey(event) {
  if (event.metaKey || event.ctrlKey || event.altKey) return
  if (event.target instanceof HTMLInputElement) return
  const key = event.key.toLowerCase()
  if (correct.value) return
  if (result.value) {
    if (key === "enter" || key === " ") {
      event.preventDefault()
      next()
    } else if (key === "k") knowIt()
    return
  }
  if (/^[1-9]$/.test(key)) {
    const option = question.value.options[Number(key) - 1]
    if (option) choose(option.id)
  } else if (binary.value && (key === "t" || key === "f")) {
    choose(key === "t" ? "true" : "false")
  } else if (key === "0" || key === "?") {
    dontKnow()
  } else if (key === "enter" && canCheck.value) {
    event.preventDefault()
    submit()
  } else if (key === "k") {
    knowIt()
  }
}

onMounted(() => window.addEventListener("keydown", onKey))
onBeforeUnmount(() => window.removeEventListener("keydown", onKey))
</script>

<template>
  <div class="min-h-dvh">
    <AppBar :title="title" back-label="End" @back="quit">
      <button
        type="button"
        class="-mr-2 flex min-h-11 items-center rounded-lg px-2 text-[1.0625rem] text-accent active:opacity-50 disabled:opacity-40"
        :disabled="correct"
        @click="knowIt"
      >
        Know it
      </button>
    </AppBar>

    <div v-if="total" class="h-1 bg-fill" aria-hidden="true">
      <div
        class="h-full transition-[width,background-color] duration-200"
        :class="correct ? 'bg-good' : 'bg-accent'"
        :style="{ width: `${(answered / total) * 100}%` }"
      />
    </div>

    <main class="page-wrap px-page pt-5 pb-safe">
      <div class="text-[0.8125rem] text-ink-2">
        <p class="flex items-baseline justify-end gap-2.5 tabular-nums whitespace-nowrap">
          <template v-if="total">
            <span>
              <span class="font-semibold text-good">{{ score.correct }}</span> right
              <span class="text-ink-3" aria-hidden="true"> · </span>
              <span class="font-semibold text-bad">{{ missed }}</span> wrong
            </span>
            <span class="font-medium text-ink">{{ position }} of {{ total }}</span>
          </template>
          <template v-else>
            <span class="text-good">{{ score.correct }} right</span>
            <span class="text-ink-3" aria-hidden="true">·</span>
            <span>{{ missed }} missed</span>
          </template>
        </p>
        <div class="mt-1 flex items-center justify-between gap-2">
          <p class="min-w-0 truncate font-medium tracking-wide uppercase">{{ question.topicTitle }}</p>
          <p
            v-if="combo >= 2"
            class="shrink-0 rounded-full bg-good/10 px-2.5 py-0.5 text-[0.8125rem] font-semibold text-good tabular-nums"
            role="status"
          >
            <span aria-hidden="true">🔥</span> {{ combo }} in a row
          </p>
        </div>
      </div>

      <p class="mt-5 text-[0.9375rem] font-medium text-ink-2">{{ question.ask }}</p>
      <h2
        class="mt-1"
        :class="
          termPrompt
            ? 'text-[2rem] leading-tight font-bold tracking-tight'
            : 'text-[1.375rem] leading-snug font-semibold'
        "
      >
        {{ question.prompt }}
      </h2>

      <div v-if="correct" class="mt-3 flex flex-wrap items-center gap-2">
        <p
          class="correct-pop inline-flex items-center gap-1.5 rounded-full bg-good px-3 py-1 text-[0.9375rem] font-semibold text-on-good"
          role="status"
        >
          <svg viewBox="0 0 16 16" class="size-4" aria-hidden="true">
            <path
              d="m3.2 8.3 3.1 3.1 6.5-7"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          Correct
        </p>
        <p
          v-if="justMastered"
          class="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-[0.9375rem] font-semibold text-accent"
          role="status"
        >
          Added to Known
        </p>
      </div>

      <div
        :key="question.id"
        class="mt-6 gap-2.5"
        :class="binary ? 'grid grid-cols-2' : 'flex flex-col'"
      >
        <button
          v-for="(option, index) in question.options"
          :key="option.id"
          type="button"
          class="flex min-h-14 w-full items-center gap-3 rounded-2xl px-4 py-3 text-[1.0625rem] leading-snug ring-2 ring-inset active:scale-[0.99] disabled:active:scale-100"
          :class="[TONES[tone(option)], binary ? 'min-h-20 justify-center text-[1.25rem] font-semibold' : 'text-left']"
          :disabled="Boolean(result)"
          :aria-pressed="picked.includes(option.id)"
          @click="choose(option.id)"
        >
          <span
            v-if="question.multi"
            class="grid size-5 shrink-0 place-items-center rounded-md border-[1.5px]"
            :class="picked.includes(option.id) ? 'border-current bg-current' : 'border-ink-3'"
            aria-hidden="true"
          >
            <svg v-if="picked.includes(option.id)" viewBox="0 0 16 16" class="size-3 text-card">
              <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
          <span class="min-w-0 grow">{{ option.label }}</span>
          <span v-if="!binary" class="hidden shrink-0 font-mono text-[0.8125rem] opacity-50 pointer-fine:inline">{{ index + 1 }}</span>
        </button>
      </div>

      <template v-if="!result">
        <button
          v-if="question.multi"
          type="button"
          class="mt-4 min-h-[3.25rem] w-full rounded-2xl bg-accent px-4 text-[1.0625rem] font-semibold text-on-accent active:opacity-80 disabled:bg-fill disabled:text-ink-3"
          :disabled="!canCheck"
          @click="submit"
        >
          Check
        </button>
        <button
          type="button"
          class="mt-3 min-h-12 w-full rounded-2xl bg-fill px-4 font-medium text-ink-2 active:opacity-70"
          @click="dontKnow"
        >
          I don't know
        </button>
      </template>

      <template v-else-if="!correct">
        <section class="mt-5 rounded-2xl bg-card p-4" role="status">
          <p class="font-semibold" :class="result.outcome === 'skipped' ? 'text-warn' : 'text-bad'">{{ verdict }}</p>
          <p v-if="tfLine" class="mt-1 leading-snug">{{ tfLine }}</p>
          <p v-else-if="noneWasRight" class="mt-1 leading-snug">None of the listed answers fit.</p>
          <OptionBreakdown v-if="!binary" :options="question.options" :picked="picked" />
          <div v-if="notes.length" class="mt-3 space-y-3 border-t border-line pt-3">
            <NoteCard v-for="card in notes" :key="card.id" :card="card" />
          </div>
        </section>
        <button
          type="button"
          class="mt-4 min-h-[3.25rem] w-full rounded-2xl bg-accent px-4 text-[1.0625rem] font-semibold text-on-accent active:opacity-80"
          @click="next"
        >
          {{ total && answered >= total ? "See score" : "Next" }}
        </button>
      </template>

      <p class="mt-6 hidden text-center text-[0.8125rem] text-ink-3 pointer-fine:block">
        <template v-if="binary">T / F</template><template v-else>1–{{ question.options.length }}</template>
        answer · 0 don't know · Enter next · K know it
      </p>
    </main>

    <ConfettiBurst v-if="correct && combo > 0 && combo % 5 === 0" :key="question.id" :count="24" />
  </div>
</template>
