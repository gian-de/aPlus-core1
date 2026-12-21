<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue"
import AppBar from "./AppBar.vue"
import { formatDuration, remainingSeconds } from "../game/exam.js"

const props = defineProps({
  questions: { type: Array, required: true },
  timed: { type: Boolean, default: false },
  seconds: { type: Number, default: 0 },
})

const emit = defineEmits(["submit"])

const WARN_SECONDS = 300
const TICK_MS = 250

const index = ref(0)
const answers = ref(props.questions.map(() => []))
const dialog = ref(null)
const done = ref(false)
const cancelButton = ref(null)

const total = computed(() => props.questions.length)
const question = computed(() => props.questions[index.value])
const picked = computed(() => answers.value[index.value] ?? [])
const isLast = computed(() => index.value >= total.value - 1)
const canNext = computed(() => !done.value && picked.value.length > 0)
const binary = computed(() => question.value.options.length === 2 && !question.value.multi)
const termPrompt = computed(() => question.value.promptKind === "term")
const answeredCount = computed(() => answers.value.filter((ids) => ids.length > 0).length)
const answeredPct = computed(() =>
  total.value ? Math.min(100, (answeredCount.value / total.value) * 100) : 0,
)

// Derived from a fixed end time so throttled background tabs cannot stretch the clock.
const endsAt = props.timed && props.seconds > 0 ? Date.now() + props.seconds * 1000 : null
const remaining = ref(endsAt === null ? 0 : remainingSeconds(endsAt, Date.now()))
const lowTime = computed(() => endsAt !== null && remaining.value <= WARN_SECONDS)

let timer = 0

const TONES = {
  idle: "bg-card text-ink ring-transparent",
  chosen: "bg-accent/10 text-ink ring-accent",
}

const dialogTitle = computed(() => (dialog.value === "end" ? "End exam now?" : "Submit exam?"))
const dialogBody = computed(() => {
  if (dialog.value === "end") return "Unanswered questions count as skipped."
  const answered = `${answeredCount.value} of ${total.value} answered.`
  return answeredCount.value < total.value
    ? `${answered} Unanswered questions count as skipped.`
    : `${answered} You can't change answers after you submit.`
})
const dialogCancel = computed(() => (dialog.value === "end" ? "Keep going" : "Cancel"))
const dialogConfirm = computed(() => (dialog.value === "end" ? "End exam" : "Submit"))

function tone(option) {
  return picked.value.includes(option.id) ? "chosen" : "idle"
}

function choose(id) {
  if (done.value) return
  const current = picked.value
  if (question.value.multi) {
    answers.value[index.value] = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id]
  } else {
    answers.value[index.value] = [id]
  }
}

function stopTimer() {
  if (timer) {
    clearInterval(timer)
    timer = 0
  }
}

function finish() {
  if (done.value) return
  done.value = true
  dialog.value = null
  stopTimer()
  emit(
    "submit",
    props.questions.map((_, i) => [...(answers.value[i] ?? [])]),
  )
}

function openDialog(kind) {
  if (done.value) return
  dialog.value = kind
}

function cancelDialog() {
  dialog.value = null
}

function primary() {
  if (!canNext.value) return
  if (isLast.value) {
    openDialog("submit")
    return
  }
  index.value += 1
  window.scrollTo(0, 0)
}

function tick() {
  if (endsAt === null) return
  remaining.value = remainingSeconds(endsAt, Date.now())
  if (remaining.value <= 0) finish()
}

function onVisible() {
  if (document.visibilityState === "visible") tick()
}

watch(dialog, async (value) => {
  if (!value) return
  await nextTick()
  cancelButton.value?.focus()
})

function onKey(event) {
  if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return
  if (
    event.target instanceof HTMLInputElement ||
    event.target instanceof HTMLTextAreaElement ||
    event.target instanceof HTMLSelectElement ||
    (event.target instanceof HTMLElement && event.target.isContentEditable)
  ) {
    return
  }
  if (dialog.value) {
    if (event.key === "Escape") {
      event.preventDefault()
      cancelDialog()
    }
    return
  }
  if (done.value) return
  if (/^[1-9]$/.test(event.key)) {
    const option = question.value.options[Number(event.key) - 1]
    if (option) choose(option.id)
    return
  }
  if (event.key === "Enter" && canNext.value) {
    // Also stops a focused button from firing its own click on Enter.
    event.preventDefault()
    primary()
  }
}

onMounted(() => {
  window.addEventListener("keydown", onKey)
  document.addEventListener("visibilitychange", onVisible)
  if (endsAt !== null) {
    tick()
    if (!done.value) timer = window.setInterval(tick, TICK_MS)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKey)
  document.removeEventListener("visibilitychange", onVisible)
  stopTimer()
})
</script>

<template>
  <div class="min-h-dvh">
    <AppBar title="Mock exam" back-label="End" @back="openDialog('end')" />

    <div class="h-1 bg-fill" aria-hidden="true">
      <div class="h-full bg-accent transition-[width] duration-200" :style="{ width: `${answeredPct}%` }" />
    </div>

    <main class="page-wrap px-page pt-5 pb-safe">
      <div class="flex items-center justify-between gap-3">
        <div class="min-w-0">
          <p class="text-[0.9375rem] font-semibold tabular-nums">Question {{ index + 1 }} of {{ total }}</p>
          <p class="mt-0.5 truncate text-[0.8125rem] font-medium tracking-wide text-ink-2 uppercase">
            {{ question.topicTitle }}
          </p>
        </div>
        <span
          v-if="endsAt !== null"
          class="inline-flex shrink-0 items-center rounded-full px-3 py-1 font-mono text-[0.9375rem] font-semibold tabular-nums"
          :class="lowTime ? 'bg-bad/10 text-bad motion-safe:animate-pulse' : 'bg-card text-ink'"
          role="timer"
          :aria-label="`Time left: ${formatDuration(remaining)}`"
        >
          {{ formatDuration(remaining) }}
        </span>
        <span
          v-else
          class="inline-flex shrink-0 items-center rounded-full bg-card px-3 py-1 text-[0.9375rem] font-semibold text-ink-2"
        >
          Untimed
        </span>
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

      <div :key="question.id" class="mt-6 gap-2.5" :class="binary ? 'grid grid-cols-2' : 'flex flex-col'">
        <button
          v-for="(option, optionIndex) in question.options"
          :key="option.id"
          type="button"
          class="flex min-h-14 w-full items-center gap-3 rounded-2xl px-4 py-3 text-[1.0625rem] leading-snug ring-2 ring-inset active:scale-[0.99]"
          :class="[
            TONES[tone(option)],
            binary ? 'min-h-20 justify-center text-[1.25rem] font-semibold' : 'text-left',
          ]"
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
              <path
                d="m3.5 8.5 3 3 6-7"
                fill="none"
                stroke="currentColor"
                stroke-width="2.4"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
          <span class="min-w-0 grow">{{ option.label }}</span>
          <span
            v-if="!binary"
            class="hidden shrink-0 font-mono text-[0.8125rem] opacity-50 pointer-fine:inline"
          >
            {{ optionIndex + 1 }}
          </span>
        </button>
      </div>

      <button
        type="button"
        class="mt-4 min-h-[3.25rem] w-full rounded-2xl bg-accent px-4 text-[1.0625rem] font-semibold text-on-accent active:opacity-80 disabled:bg-fill disabled:text-ink-3"
        :disabled="!canNext"
        @click="primary"
      >
        {{ isLast ? "Submit exam" : "Next" }}
      </button>

      <p class="mt-6 hidden text-center text-[0.8125rem] text-ink-3 pointer-fine:block">
        1–{{ Math.min(question.options.length, 9) }} answer · Enter {{ isLast ? "submit" : "next" }}
      </p>
    </main>

    <div
      v-if="dialog"
      class="fixed inset-0 z-50 grid place-items-center bg-black/40 px-6 py-8"
      @click.self="cancelDialog"
    >
      <div
        class="w-full max-w-sm rounded-2xl bg-card p-5 shadow-[0_20px_60px_rgb(0_0_0/0.25)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="exam-dialog-title"
        aria-describedby="exam-dialog-body"
      >
        <h2 id="exam-dialog-title" class="text-center text-[1.0625rem] font-semibold">
          {{ dialogTitle }}
        </h2>
        <p id="exam-dialog-body" class="mt-1.5 text-center text-[0.9375rem] leading-snug text-ink-2">
          {{ dialogBody }}
        </p>
        <div class="mt-5 grid gap-2.5">
          <button
            ref="cancelButton"
            type="button"
            class="min-h-12 w-full rounded-2xl bg-accent px-4 text-[1.0625rem] font-semibold text-on-accent active:opacity-80"
            @click="cancelDialog"
          >
            {{ dialogCancel }}
          </button>
          <button
            type="button"
            class="min-h-12 w-full rounded-2xl bg-fill px-4 text-[1.0625rem] font-semibold text-bad active:opacity-70"
            @click="finish"
          >
            {{ dialogConfirm }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
