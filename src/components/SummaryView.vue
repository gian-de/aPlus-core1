<script setup>
import { computed, ref } from "vue"
import { motion } from "motion-v"
import AppBar from "./AppBar.vue"
import ConfettiBurst from "./ConfettiBurst.vue"
import NoteCard from "./NoteCard.vue"
import MissWalkthrough from "./MissWalkthrough.vue"
import { catalog } from "../game/catalog.js"
import { useKnown } from "../game/known.js"
import { useTrouble } from "../game/trouble.js"
import { missedCardIds, missedItems, topicBreakdown } from "../game/review.js"

const props = defineProps({
  summary: { type: Object, required: true },
  mode: { type: String, required: true },
  difficulty: { type: String, required: true },
})

const emit = defineEmits(["retry", "retry-missed", "setup", "home"])
const { known, toggle, mark } = useKnown()
const { remove: removeTrouble, isTroubled } = useTrouble()

const reviewing = ref(false)
const items = computed(() => missedItems(props.summary.log, catalog))
const retryIds = computed(() =>
  missedCardIds(props.summary.log, catalog).filter((id) => !known.value.has(id) && isTroubled(id)),
)
const breakdown = computed(() => topicBreakdown(props.summary.log, catalog))

const breakdownGroups = computed(() => {
  const groups = new Map()
  for (const row of breakdown.value) {
    if (!groups.has(row.domainId)) {
      groups.set(row.domainId, { domainId: row.domainId, domainTitle: row.domainTitle, rows: [] })
    }
    groups.get(row.domainId).rows.push(row)
  }
  return [...groups.values()]
})

const pct = computed(() =>
  props.summary.answered ? Math.round((props.summary.correct / props.summary.answered) * 100) : 0,
)

const cards = computed(() => {
  const byCard = new Map()
  for (const entry of props.summary.log) {
    const row = byCard.get(entry.cardId) ?? { card: catalog.cardById.get(entry.cardId), right: 0, missed: 0, miss: null }
    if (entry.outcome === "correct") row.right += 1
    else {
      row.missed += 1
      row.miss = entry
    }
    byCard.set(entry.cardId, row)
  }
  return [...byCard.values()].filter((row) => row.card)
})

function missLine(miss) {
  if (miss.outcome === "skipped") return "You didn't know this one."
  if (miss.kind === "tf") return `You said ${miss.picked[0] ?? "nothing"} to “${miss.prompt}”`
  return `You picked: ${miss.picked.join(", ")}`
}

const missed = computed(() => cards.value.filter((row) => row.missed > 0))
const right = computed(() => cards.value.filter((row) => row.missed === 0))
const rightUnknown = computed(() => right.value.filter((row) => !known.value.has(row.card.id)))

const headline = computed(() => {
  if (!props.summary.answered) return "No answers yet"
  if (pct.value === 100) return "Perfect round"
  if (pct.value >= 80) return "Strong round"
  if (pct.value >= 50) return "Gaps found"
  return "Lots to review"
})

function markAllRight() {
  const ids = rightUnknown.value.map((row) => row.card.id)
  mark(ids)
  removeTrouble(ids)
}

function toggleKnown(cardId) {
  toggle(cardId)
  if (known.value.has(cardId)) removeTrouble(cardId)
}

function retryMissed() {
  if (!retryIds.value.length) return
  emit("retry-missed", retryIds.value)
}

function gotIt(cardId) {
  removeTrouble(cardId)
}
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
        <p class="text-[0.8125rem] font-semibold tracking-wide text-ink-2 uppercase">{{ headline }}</p>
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

      <div v-if="items.length" class="mt-5 grid gap-2.5">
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

      <section v-if="breakdownGroups.length" class="mt-8">
        <h2 class="section-label">Topic breakdown</h2>
        <div class="space-y-3">
          <div v-for="group in breakdownGroups" :key="group.domainId">
            <h3 class="section-label pt-1">{{ group.domainId }}. {{ group.domainTitle }}</h3>
            <ul class="grouped divide-y divide-line">
              <li
                v-for="row in group.rows"
                :key="row.topicId"
                class="flex items-baseline justify-between gap-3 px-4 py-2.5"
              >
                <span class="min-w-0 leading-snug">{{ row.topicTitle }}</span>
                <span class="shrink-0 text-[0.875rem] text-ink-2 tabular-nums">
                  {{ row.missed }} missed of {{ row.total }}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section v-if="missed.length" class="mt-8">
        <h2 class="flex items-center gap-1.5 px-4 pb-1.5 text-[0.8125rem] font-semibold tracking-[0.02em] text-bad uppercase">
          <svg viewBox="0 0 20 20" class="size-4" aria-hidden="true">
            <circle cx="10" cy="10" r="10" fill="currentColor" />
            <path d="m6.5 6.5 7 7m0-7-7 7" stroke="var(--card)" stroke-width="2.2" stroke-linecap="round" />
          </svg>
          Got wrong · {{ missed.length }}
        </h2>
        <ul class="grouped divide-y divide-line">
          <li v-for="row in missed" :key="row.card.id" class="flex items-start gap-3 px-4 py-3.5">
            <div class="min-w-0 grow">
              <NoteCard :card="row.card" />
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
              @click="toggleKnown(row.card.id)"
            >
              {{ known.has(row.card.id) ? "Known" : "Know it" }}
            </button>
          </li>
        </ul>
      </section>

      <section v-if="right.length" class="mt-8">
        <div class="flex items-end justify-between gap-3 px-4 pb-1.5">
          <h2 class="flex items-center gap-1.5 text-[0.8125rem] font-semibold tracking-[0.02em] text-good uppercase">
            <svg viewBox="0 0 20 20" class="size-4" aria-hidden="true">
              <circle cx="10" cy="10" r="10" fill="currentColor" />
              <path d="m6 10.5 2.6 2.6L14 7.5" fill="none" stroke="var(--card)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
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
              <p class="font-medium leading-snug">
                {{ row.card.term
                }}<span v-if="row.card.full" class="font-normal text-ink-2"> — {{ row.card.abbr === row.card.term ? row.card.full : `${row.card.abbr}: ${row.card.full}` }}</span>
              </p>
              <p class="line-clamp-2 text-[0.875rem] leading-snug text-ink-2">{{ row.card.def }}</p>
            </div>
            <button
              type="button"
              class="shrink-0 rounded-full px-3 py-1.5 text-[0.875rem] font-semibold"
              :class="known.has(row.card.id) ? 'bg-good text-on-good' : 'bg-fill text-accent'"
              :aria-pressed="known.has(row.card.id)"
              @click="toggleKnown(row.card.id)"
            >
              {{ known.has(row.card.id) ? "Known" : "Know it" }}
            </button>
          </li>
        </ul>
        <p class="section-note">Known cards stop showing up. Only mark the ones you didn't guess.</p>
      </section>
    </main>

    <MissWalkthrough
      v-if="reviewing"
      :items="items"
      @close="reviewing = false"
      @got-it="gotIt"
    />

    <ConfettiBurst v-if="pct === 100 && summary.answered > 0" :count="44" />
  </div>
</template>
