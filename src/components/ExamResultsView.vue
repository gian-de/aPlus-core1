<script setup>
import { computed } from "vue"
import { motion } from "motion-v"
import AppBar from "./AppBar.vue"
import ConfettiBurst from "./ConfettiBurst.vue"
import NoteCard from "./NoteCard.vue"
import OptionBreakdown from "./OptionBreakdown.vue"
import { catalog } from "../game/catalog.js"
import { PASS_SCORE, SCALE_MAX } from "../game/exam.js"
import { useKnown } from "../game/known.js"
import { useTrouble } from "../game/trouble.js"

const props = defineProps({
  result: { type: Object, required: true },
})

const emit = defineEmits(["retry-missed", "review", "new-exam", "home"])
const { known } = useKnown()
const { isTroubled } = useTrouble()

const missed = computed(() => props.result.items.filter((item) => item.outcome !== "correct"))
const missedCount = computed(() => missed.value.length)

const missedIds = computed(() => {
  const seen = new Set()
  const ids = []
  for (const item of missed.value) {
    const id = item.question.cardId
    if (!id || seen.has(id)) continue
    seen.add(id)
    ids.push(id)
  }
  return ids
})

const retryIds = computed(() => missedIds.value.filter((id) => isTroubled(id) && !known.value.has(id)))

const missedRows = computed(() =>
  missed.value.map((item, index) => ({
    key: item.question.id ?? `miss-${index}`,
    topicTitle: item.question.topicTitle,
    ask: item.question.ask,
    prompt: item.question.prompt,
    outcome: item.outcome,
    picked: item.pickedLabels ?? [],
    correct: item.correctLabels ?? [],
    kind: item.question.kind,
    options: item.question.options ?? [],
    pickedIds: (item.pickedLabels ?? [])
      .map((label) => item.question.options.find((o) => o.label === label)?.id)
      .filter(Boolean),
    card: catalog.cardById.get(item.question.cardId) ?? null,
  })),
)

function domainPct(domain) {
  if (!domain.total) return 0
  const value = Number(domain.pct)
  if (!Number.isFinite(value)) return 0
  return Math.min(100, Math.max(0, Math.round(value)))
}

function retryMissed() {
  if (!retryIds.value.length) return
  emit("retry-missed", retryIds.value)
}
</script>

<template>
  <div class="min-h-dvh">
    <AppBar title="Exam score" back-label="Home" @back="emit('home')" />

    <main class="page-wrap px-page pt-6 pb-safe">
      <motion.div
        :initial="{ opacity: 0, scale: 0.96 }"
        :animate="{ opacity: 1, scale: 1 }"
        :transition="{ type: 'spring', stiffness: 260, damping: 24 }"
        class="rounded-3xl bg-card p-6 text-center"
      >
        <p class="text-[0.8125rem] font-semibold tracking-wide text-ink-2 uppercase">
          Estimated scaled score
        </p>
        <p class="mt-1 text-[3.5rem] leading-none font-bold tracking-tight tabular-nums">
          {{ result.scaled }}<span class="text-ink-3"> / {{ SCALE_MAX }}</span>
        </p>
        <p class="mt-3 text-[0.9375rem] font-semibold" :class="result.passed ? 'text-good' : 'text-bad'">
          {{ result.passed ? `Above the ${PASS_SCORE} pass line` : `Below the ${PASS_SCORE} pass line` }}
        </p>
        <p class="mt-1.5 text-ink-2 tabular-nums">
          {{ result.correct }} of {{ result.total }} correct · {{ result.pct }}%
        </p>
        <p class="mt-0.5 text-ink-2 tabular-nums">
          {{ result.wrong }} wrong · {{ result.skipped }} not answered
        </p>
        <p class="mt-4 border-t border-line pt-3 text-[0.8125rem] leading-relaxed text-ink-3">
          Unofficial estimate. The real exam uses weighted scoring — {{ PASS_SCORE }} is the passing scaled
          score.
        </p>
      </motion.div>

      <div v-if="missedCount" class="mt-5 grid gap-2.5">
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
          @click="emit('review')"
        >
          Review misses
        </button>
        <div class="grid gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            class="min-h-11 rounded-2xl bg-card px-4 text-[0.9375rem] font-medium text-accent active:opacity-70"
            @click="emit('new-exam')"
          >
            New exam
          </button>
          <button
            type="button"
            class="min-h-11 rounded-2xl bg-card px-4 text-[0.9375rem] font-medium text-accent active:opacity-70"
            @click="emit('home')"
          >
            Home
          </button>
        </div>
      </div>
      <div v-else class="mt-5 grid gap-2.5 sm:grid-cols-2">
        <button
          type="button"
          class="min-h-[3.25rem] rounded-2xl bg-accent px-4 text-[1.0625rem] font-semibold text-on-accent active:opacity-80"
          @click="emit('new-exam')"
        >
          New exam
        </button>
        <button
          type="button"
          class="min-h-[3.25rem] rounded-2xl bg-card px-4 text-[1.0625rem] font-semibold text-accent active:opacity-70"
          @click="emit('home')"
        >
          Home
        </button>
      </div>

      <section class="mt-8">
        <h2 class="section-label">Score by domain</h2>
        <div class="grouped divide-y divide-line">
          <div v-for="domain in result.byDomain" :key="domain.id" class="px-4 py-3">
            <div class="flex items-baseline justify-between gap-3">
              <p class="min-w-0 font-medium leading-snug">
                <span class="text-ink-2 tabular-nums">{{ domain.id }}.</span> {{ domain.title }}
              </p>
              <p class="shrink-0 text-[0.875rem] text-ink-2 tabular-nums">
                {{ domain.correct }}/{{ domain.total }}
              </p>
            </div>
            <div
              class="mt-2 h-1.5 overflow-hidden rounded-full bg-fill"
              role="progressbar"
              :aria-valuemin="0"
              :aria-valuemax="100"
              :aria-valuenow="domainPct(domain)"
              :aria-label="`${domain.title} score`"
            >
              <div
                class="h-full rounded-full bg-accent transition-[width] duration-500"
                :style="{ width: `${domainPct(domain)}%` }"
                aria-hidden="true"
              />
            </div>
            <div class="mt-1.5 flex items-baseline justify-between gap-3 text-[0.8125rem] tabular-nums">
              <span class="text-ink-2">{{ domain.weight }}% of the exam</span>
              <span class="font-semibold text-ink">{{ domainPct(domain) }}%</span>
            </div>
          </div>
        </div>
      </section>

      <section v-if="missedCount" class="mt-8">
        <h2
          class="flex items-center gap-1.5 px-4 pb-1.5 text-[0.8125rem] font-semibold tracking-[0.02em] text-bad uppercase"
        >
          <svg viewBox="0 0 20 20" class="size-4 shrink-0" aria-hidden="true">
            <circle cx="10" cy="10" r="10" fill="currentColor" />
            <path d="m6.5 6.5 7 7m0-7-7 7" stroke="var(--card)" stroke-width="2.2" stroke-linecap="round" />
          </svg>
          Missed questions · {{ missedCount }}
        </h2>
        <div class="space-y-3">
          <article v-for="row in missedRows" :key="row.key" class="rounded-2xl bg-card p-4">
            <p class="truncate text-[0.8125rem] font-semibold tracking-wide text-ink-2 uppercase">
              {{ row.topicTitle }}
            </p>
            <p class="mt-1.5 text-[0.9375rem] font-medium text-ink-2">{{ row.ask }}</p>
            <p class="mt-0.5 text-[1.0625rem] leading-snug font-semibold">{{ row.prompt }}</p>
            <div class="mt-2 space-y-1 text-[0.9375rem] leading-snug">
              <p v-if="row.outcome === 'skipped'" class="font-medium text-warn">
                You didn't answer this one.
              </p>
              <p v-else class="font-medium text-bad">Your answer: {{ row.picked.join(", ") }}</p>
              <p v-if="row.correct.length" class="font-medium text-good">
                Correct answer: {{ row.correct.join(", ") }}
              </p>
            </div>
            <OptionBreakdown v-if="row.kind !== 'tf'" :options="row.options" :picked="row.pickedIds" />
            <div v-if="row.card" class="mt-3 border-t border-line pt-3">
              <NoteCard :card="row.card" />
            </div>
          </article>
        </div>
      </section>
    </main>

    <ConfettiBurst v-if="result.passed" :count="48" />
  </div>
</template>
