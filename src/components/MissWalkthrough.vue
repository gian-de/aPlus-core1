<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue"
import AppBar from "./AppBar.vue"
import NoteCard from "./NoteCard.vue"
import OptionBreakdown from "./OptionBreakdown.vue"
import { catalog } from "../game/catalog.js"
import { answerLabels } from "../game/review.js"

const props = defineProps({
  items: { type: Array, required: true },
})

const emit = defineEmits(["close", "got-it"])

const index = ref(0)
const total = computed(() => props.items.length)
const current = computed(() => props.items[index.value] ?? null)
const last = computed(() => index.value >= total.value - 1)
const topicTitle = computed(() =>
  current.value ? (catalog.topicById.get(current.value.card.topicId)?.title ?? "") : "",
)
const answers = computed(() =>
  current.value ? (answerLabels(current.value.entry, current.value.card) ?? []) : [],
)
const pickedLine = computed(() => {
  const picked = current.value?.entry?.picked ?? []
  return picked.length ? picked.join(", ") : "nothing"
})

watch(total, (count) => {
  if (!count) return
  if (index.value >= count) index.value = count - 1
})

function next() {
  if (!total.value) return
  if (last.value) {
    emit("close")
    return
  }
  index.value += 1
}

function previous() {
  if (index.value > 0) index.value -= 1
}

function gotIt() {
  if (!current.value) return
  emit("got-it", current.value.card.id)
  next()
}

function onKey(event) {
  if (event.metaKey || event.ctrlKey || event.altKey) return
  if (event.target instanceof HTMLElement && event.target.isContentEditable) return
  if (event.key === "Escape") {
    event.preventDefault()
    emit("close")
  } else if (event.key === "ArrowRight") {
    event.preventDefault()
    next()
  } else if (event.key === "ArrowLeft") {
    event.preventDefault()
    previous()
  }
}

onMounted(() => {
  window.addEventListener("keydown", onKey)
  if (!total.value) emit("close")
})

onBeforeUnmount(() => window.removeEventListener("keydown", onKey))
</script>

<template>
  <div v-if="current" class="fixed inset-0 z-50 overflow-y-auto bg-bg">
    <AppBar title="Review misses" back-label="Score" @back="$emit('close')">
      <span class="text-[0.9375rem] text-ink-2 tabular-nums">{{ index + 1 }} of {{ total }}</span>
    </AppBar>

    <main class="page-wrap px-page pt-5 pb-safe">
      <p class="truncate px-1 text-[0.8125rem] font-semibold tracking-wide text-ink-2 uppercase">
        {{ topicTitle }}
      </p>

      <section class="mt-2 rounded-2xl bg-card p-4">
        <p class="text-[0.8125rem] font-medium text-ink-3">The question</p>
        <p class="mt-0.5 text-[1.0625rem] leading-snug font-medium">{{ current.entry.prompt }}</p>
        <div class="mt-3 space-y-1 border-t border-line pt-3 text-[0.9375rem] leading-snug">
          <p v-if="current.entry.outcome === 'skipped'" class="font-medium text-warn">
            You didn't know this one.
          </p>
          <p v-else class="font-medium text-bad">You picked: {{ pickedLine }}</p>
          <p v-if="answers.length" class="font-medium text-good">
            Correct answer: {{ answers.join(", ") }}
          </p>
        </div>
        <OptionBreakdown
          v-if="current.entry.kind !== 'tf' && current.entry.options?.length"
          :options="current.entry.options"
          :picked="current.entry.pickedIds ?? []"
        />
      </section>

      <section class="mt-3 rounded-2xl bg-card p-4">
        <NoteCard :card="current.card" />
      </section>

      <div class="mt-5 grid gap-2.5">
        <button
          type="button"
          class="min-h-12 w-full rounded-2xl bg-accent px-4 text-[1.0625rem] font-semibold text-on-accent active:opacity-80"
          @click="gotIt"
        >
          Got it now
        </button>
        <div class="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            class="min-h-12 rounded-2xl bg-card px-4 text-[1.0625rem] font-medium text-ink active:opacity-70 disabled:text-ink-3 disabled:opacity-50"
            :disabled="index === 0"
            @click="previous"
          >
            Previous
          </button>
          <button
            type="button"
            class="min-h-12 rounded-2xl bg-fill px-4 text-[1.0625rem] font-semibold text-accent active:opacity-70"
            @click="next"
          >
            {{ last ? "Done" : "Next" }}
          </button>
        </div>
      </div>

      <p class="mt-6 hidden text-center text-[0.8125rem] text-ink-3 pointer-fine:block">
        ← → move · Esc close
      </p>
    </main>
  </div>
</template>
