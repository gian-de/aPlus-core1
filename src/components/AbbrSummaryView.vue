<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue"
import { motion } from "motion-v"
import AppBar from "./AppBar.vue"
import ConfettiBurst from "./ConfettiBurst.vue"
import OptionBreakdown from "./OptionBreakdown.vue"
import { abbrBank } from "../game/abbrBank.js"
import { useAbbrKnown } from "../game/abbrStores.js"

const props = defineProps({
  summary: { type: Object, required: true },
  difficulty: { type: String, required: true },
})

const emit = defineEmits(["retry", "retry-missed", "setup", "home"])
const { known, mark, toggle } = useAbbrKnown()

const reviewing = ref(false)
const reviewIndex = ref(0)

const pct = computed(() =>
  props.summary.answered ? Math.round((props.summary.correct / props.summary.answered) * 100) : 0,
)

const rows = computed(() => {
  const byCard = new Map()
  for (const entry of props.summary.log) {
    const card = abbrBank.cardById.get(entry.cardId)
    if (!card) continue
    const row = byCard.get(entry.cardId) ?? { card, right: 0, missed: 0, miss: null }
    if (entry.outcome === "correct") row.right += 1
    else {
      row.missed += 1
      row.miss = entry
    }
    byCard.set(entry.cardId, row)
  }
  return [...byCard.values()]
})

const missed = computed(() => rows.value.filter((row) => row.missed > 0))
const right = computed(() => rows.value.filter((row) => row.missed === 0))
const retryIds = computed(() => missed.value.map((row) => row.card.id).filter((id) => !known.value.has(id)))
const rightUnknown = computed(() => right.value.filter((row) => !known.value.has(row.card.id)))
const reviewItems = computed(() => missed.value.map((row) => ({ card: row.card, entry: row.miss })))

const breakdown = computed(() => {
  const map = new Map()
  for (const row of rows.value) {
    const topic = abbrBank.topicById.get(row.card.topicId)
    const item = map.get(row.card.topicId) ?? {
      topicId: row.card.topicId,
      title: topic?.title ?? "",
      answered: 0,
      missed: 0,
    }
    item.answered += 1
    if (row.missed > 0) item.missed += 1
    map.set(row.card.topicId, item)
  }
  return [...map.values()].filter((item) => item.missed > 0).sort((a, b) => b.missed - a.missed)
})

const headline = computed(() => {
  if (!props.summary.answered) return "No answers yet"
  if (pct.value === 100) return "Perfect round"
  if (pct.value >= 80) return "Strong round"
  if (pct.value >= 50) return "Gaps found"
  return "Lots to review"
})

function cardTitle(card) {
  if (card.kind === "abbr") return `${card.abbr} — ${card.full}`
  if (card.kind === "port") return `${card.protocol} — port ${card.port}`
  return card.term
}

function cardSub(card) {
  if (card.kind === "port") return card.def
  if (card.kind === "spec") return `${Object.values(card.values).join(" · ")} — ${card.def}`
  return card.def
}

function missLine(miss) {
  if (miss.outcome === "skipped") return "You didn't know this one."
  return `You picked: ${miss.picked.length ? miss.picked.join(", ") : "nothing"}`
}

function markAllRight() {
  mark(rightUnknown.value.map((row) => row.card.id))
}

function retryMissed() {
  if (!retryIds.value.length) return
  emit("retry-missed", retryIds.value)
}

const currentItem = computed(() => reviewItems.value[reviewIndex.value] ?? null)
const lastItem = computed(() => reviewIndex.value >= reviewItems.value.length - 1)

watch(reviewItems, (items) => {
  if (reviewIndex.value >= items.length) reviewIndex.value = Math.max(0, items.length - 1)
})

function nextReview() {
  if (lastItem.value) {
    reviewing.value = false
    return
  }
  reviewIndex.value += 1
}

function previousReview() {
  if (reviewIndex.value > 0) reviewIndex.value -= 1
}

function onKey(event) {
  if (!reviewing.value) return
  if (event.metaKey || event.ctrlKey || event.altKey) return
  if (event.key === "Escape") {
    event.preventDefault()
    reviewing.value = false
  } else if (event.key === "ArrowRight") {
    event.preventDefault()
    nextReview()
  } else if (event.key === "ArrowLeft") {
    event.preventDefault()
    previousReview()
  }
}

onMounted(() => window.addEventListener("keydown", onKey))
onBeforeUnmount(() => window.removeEventListener("keydown", onKey))
</script>

<template>
  <div class="min-h-dvh">
    <AppBar title="Score" back-label="Home" @back="$emit('home')" />

    <main class="page-wrap px-page pt-6 pb-safe">
      <motion.div
        :initial="{ opacity: 0, scale: 0.96 }"
        :animate="{ opacity: 1, scale: 1 }"
        :transition="{ type: 'spring', stiffness: 260, damping: 24 }"
        class="rounded-3xl bg-card p-6 text-center"
      >
        <p class="text-[0.8125rem] font-semibold tracking-wide text-ink-2 uppercase">
          {{ headline }} · Abbreviations
        </p>
        <p class="mt-1 text-[3.5rem] leading-none font-bold tracking-tight tabular-nums">
          {{ summary.correct }}<span class="text-ink-3">/{{ summary.answered }}</span>
        </p>
        <p class="mt-2 text-ink-2 tabular-nums">
          {{ pct }}% · {{ summary.wrong }} wrong · {{ summary.skipped }} didn't know
        </p>
        <p v-if="summary.bestCombo >= 2" class="mt-1 text-[0.875rem] text-ink-2 tabular-nums">
          Best run: {{ summary.bestCombo }} in a row <span aria-hidden="true">🔥</span>
        </p>
        <p v-if="summary.endedEarly && summary.total" class="mt-1 text-[0.8125rem] text-ink-3">
          Ended after {{ summary.answered }} of {{ summary.total }}
        </p>
      </motion.div>

      <div v-if="missed.length" class="mt-5 grid gap-2.5">
        <button
          v-if="retryIds.length"
          type="button"
          class="min-h-[3.25rem] rounded-2xl bg-accent px-4 text-[1.0625rem] font-semibold text-on-accent active:opacity-80"
          @click="retryMissed"
        >
          Retry missed ({{ retryIds.length }})
        </button>
        <button
          type="button"
          class="min-h-[3.25rem] rounded-2xl bg-card px-4 text-[1.0625rem] font-semibold text-accent active:opacity-70"
          @click="reviewing = true"
        >
          Review misses
        </button>
        <div class="grid gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            class="min-h-11 rounded-2xl bg-card px-4 text-[0.9375rem] font-medium text-accent active:opacity-70"
            @click="$emit('retry')"
          >
            Run it again
          </button>
          <button
            type="button"
            class="min-h-11 rounded-2xl bg-card px-4 text-[0.9375rem] font-medium text-accent active:opacity-70"
            @click="$emit('setup')"
          >
            Change settings
          </button>
        </div>
      </div>
      <div v-else class="mt-5 grid gap-2.5 sm:grid-cols-2">
        <button
          type="button"
          class="min-h-[3.25rem] rounded-2xl bg-accent px-4 text-[1.0625rem] font-semibold text-on-accent active:opacity-80"
          @click="$emit('retry')"
        >
          Run it again
        </button>
        <button
          type="button"
          class="min-h-[3.25rem] rounded-2xl bg-card px-4 text-[1.0625rem] font-semibold text-accent active:opacity-70"
          @click="$emit('setup')"
        >
          Change settings
        </button>
      </div>

      <section v-if="breakdown.length" class="mt-8">
        <h2 class="section-label">Section breakdown</h2>
        <ul class="grouped divide-y divide-line">
          <li
            v-for="row in breakdown"
            :key="row.topicId"
            class="flex items-baseline justify-between gap-3 px-4 py-2.5"
          >
            <span class="min-w-0 leading-snug">{{ row.title }}</span>
            <span class="shrink-0 text-[0.875rem] text-ink-2 tabular-nums">
              {{ row.missed }} missed of {{ row.answered }} answered
            </span>
          </li>
        </ul>
      </section>

      <section v-if="missed.length" class="mt-8">
        <h2
          class="flex items-center gap-1.5 px-4 pb-1.5 text-[0.8125rem] font-semibold tracking-[0.02em] text-bad uppercase"
        >
          <svg viewBox="0 0 20 20" class="size-4" aria-hidden="true">
            <circle cx="10" cy="10" r="10" fill="currentColor" />
            <path d="m6.5 6.5 7 7m0-7-7 7" stroke="var(--card)" stroke-width="2.2" stroke-linecap="round" />
          </svg>
          Got wrong · {{ missed.length }}
        </h2>
        <ul class="grouped divide-y divide-line">
          <li v-for="row in missed" :key="row.card.id" class="flex items-start gap-3 px-4 py-3.5">
            <div class="min-w-0 grow">
              <p class="text-[1.0625rem] leading-snug font-semibold">{{ cardTitle(row.card) }}</p>
              <p class="mt-0.5 text-[0.9375rem] leading-snug text-ink-2">{{ cardSub(row.card) }}</p>
              <p
                class="mt-1.5 text-[0.875rem] leading-snug"
                :class="row.miss.outcome === 'skipped' ? 'text-warn' : 'text-bad'"
              >
                {{ missLine(row.miss) }}
              </p>
            </div>
            <button
              type="button"
              class="shrink-0 rounded-full px-3 py-1.5 text-[0.875rem] font-semibold"
              :class="known.has(row.card.id) ? 'bg-good text-on-good' : 'bg-fill text-accent'"
              :aria-pressed="known.has(row.card.id)"
              @click="toggle(row.card.id)"
            >
              {{ known.has(row.card.id) ? "Known" : "Know it" }}
            </button>
          </li>
        </ul>
      </section>

      <section v-if="right.length" class="mt-8">
        <div class="flex items-end justify-between gap-3 px-4 pb-1.5">
          <h2
            class="flex items-center gap-1.5 text-[0.8125rem] font-semibold tracking-[0.02em] text-good uppercase"
          >
            <svg viewBox="0 0 20 20" class="size-4" aria-hidden="true">
              <circle cx="10" cy="10" r="10" fill="currentColor" />
              <path
                d="m6 10.5 2.6 2.6L14 7.5"
                fill="none"
                stroke="var(--card)"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            Got right · {{ right.length }}
          </h2>
          <button
            v-if="rightUnknown.length"
            type="button"
            class="text-[0.9375rem] text-accent active:opacity-50"
            @click="markAllRight"
          >
            Mark all known
          </button>
        </div>
        <ul class="grouped divide-y divide-line">
          <li v-for="row in right" :key="row.card.id" class="flex items-center gap-3 px-4 py-3">
            <div class="min-w-0 grow">
              <p class="font-medium leading-snug">{{ cardTitle(row.card) }}</p>
              <p class="line-clamp-2 text-[0.875rem] leading-snug text-ink-2">{{ cardSub(row.card) }}</p>
            </div>
            <button
              type="button"
              class="shrink-0 rounded-full px-3 py-1.5 text-[0.875rem] font-semibold"
              :class="known.has(row.card.id) ? 'bg-good text-on-good' : 'bg-fill text-accent'"
              :aria-pressed="known.has(row.card.id)"
              @click="toggle(row.card.id)"
            >
              {{ known.has(row.card.id) ? "Known" : "Know it" }}
            </button>
          </li>
        </ul>
        <p class="section-note">Known cards stop showing up. Only mark the ones you didn't guess.</p>
      </section>
    </main>

    <div v-if="reviewing && currentItem" class="fixed inset-0 z-50 overflow-y-auto bg-bg">
      <AppBar title="Review misses" back-label="Score" @back="reviewing = false">
        <span class="text-[0.9375rem] text-ink-2 tabular-nums"
          >{{ reviewIndex + 1 }} of {{ reviewItems.length }}</span
        >
      </AppBar>

      <main class="page-wrap px-page pt-5 pb-safe">
        <p class="truncate px-1 text-[0.8125rem] font-semibold tracking-wide text-ink-2 uppercase">
          {{ abbrBank.topicById.get(currentItem.card.topicId)?.title }}
        </p>

        <section class="mt-2 rounded-2xl bg-card p-4">
          <p class="text-[0.8125rem] font-medium text-ink-3">The question</p>
          <p class="mt-0.5 text-[0.9375rem] font-medium text-ink-2">{{ currentItem.entry.ask }}</p>
          <p class="mt-0.5 text-[1.0625rem] leading-snug font-medium">{{ currentItem.entry.prompt }}</p>
          <div class="mt-3 space-y-1 border-t border-line pt-3 text-[0.9375rem] leading-snug">
            <p v-if="currentItem.entry.outcome === 'skipped'" class="font-medium text-warn">
              You didn't know this one.
            </p>
            <p v-else class="font-medium text-bad">
              You picked:
              {{ currentItem.entry.picked.length ? currentItem.entry.picked.join(", ") : "nothing" }}
            </p>
            <p v-if="currentItem.entry.correct.length" class="font-medium text-good">
              Correct answer: {{ currentItem.entry.correct.join(", ") }}
            </p>
          </div>
          <OptionBreakdown
            v-if="currentItem.entry.options?.length"
            :options="currentItem.entry.options"
            :picked="currentItem.entry.pickedIds ?? []"
          />
        </section>

        <section class="mt-3 rounded-2xl bg-card p-4">
          <p class="text-[1.0625rem] leading-snug font-semibold">{{ cardTitle(currentItem.card) }}</p>
          <p class="mt-1 text-[0.9375rem] leading-snug text-ink-2">{{ cardSub(currentItem.card) }}</p>
        </section>

        <div class="mt-5 grid gap-2.5">
          <button
            type="button"
            class="min-h-12 w-full rounded-2xl bg-accent px-4 text-[1.0625rem] font-semibold text-on-accent active:opacity-80"
            @click="nextReview"
          >
            Got it now
          </button>
          <button
            type="button"
            class="min-h-12 w-full rounded-2xl bg-card px-4 text-[1.0625rem] font-semibold"
            :class="known.has(currentItem.card.id) ? 'text-good' : 'text-accent'"
            :aria-pressed="known.has(currentItem.card.id)"
            @click="toggle(currentItem.card.id)"
          >
            {{ known.has(currentItem.card.id) ? "Known ✓" : "Mark as known" }}
          </button>
          <div class="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              class="min-h-12 rounded-2xl bg-card px-4 text-[1.0625rem] font-medium text-ink active:opacity-70 disabled:text-ink-3 disabled:opacity-50"
              :disabled="reviewIndex === 0"
              @click="previousReview"
            >
              Previous
            </button>
            <button
              type="button"
              class="min-h-12 rounded-2xl bg-fill px-4 text-[1.0625rem] font-semibold text-accent active:opacity-70"
              @click="nextReview"
            >
              {{ lastItem ? "Done" : "Next" }}
            </button>
          </div>
        </div>

        <p class="mt-6 hidden text-center text-[0.8125rem] text-ink-3 pointer-fine:block">
          ← → move · Esc close
        </p>
      </main>
    </div>

    <ConfettiBurst v-if="pct === 100 && summary.answered > 0" :count="44" />
  </div>
</template>
