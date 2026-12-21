<script setup>
import { computed, ref } from "vue"
import AppBar from "./AppBar.vue"
import SegmentedControl from "./SegmentedControl.vue"
import SwitchToggle from "./SwitchToggle.vue"
import { EXAM_LENGTHS, PASS_SCORE, examDurationSeconds } from "../game/exam.js"

const emit = defineEmits(["back", "start"])

const length = ref(60)
const timed = ref(true)

const lengthOptions = EXAM_LENGTHS.map((count) => ({ id: count, label: String(count) }))
const timeLine = computed(() =>
  timed.value ? `${examDurationSeconds(length.value, true) / 60} minutes` : "No countdown",
)

const rules = [
  "Weighted by the official exam domains: 13%, 23%, 25%, 11%, and 28%.",
  "Every card is eligible, including cards you marked known.",
  "No hints or feedback until you submit. Each answer locks in once you move on.",
  `Scaled score from 100 to 900. ${PASS_SCORE} is the unofficial pass estimate.`,
]

function start() {
  emit("start", { length: length.value, timed: timed.value })
}
</script>

<template>
  <div class="min-h-dvh">
    <AppBar title="Mock exam" back-label="Home" @back="emit('back')" />

    <main class="page-wrap px-page pt-5 pb-8">
      <h1 class="text-large-title">Mock exam</h1>
      <p class="mt-2 text-[0.9375rem] leading-snug text-ink-2">
        A full-length run built like the real Core 1 exam: weighted by domain, with no feedback until the end.
        Answers lock in as you go.
      </p>

      <section class="mt-7">
        <h2 class="section-label">Questions</h2>
        <SegmentedControl v-model="length" :options="lengthOptions" label="Questions" />
        <p class="section-note">{{ length }} questions. Hard style throughout.</p>
      </section>

      <section class="mt-7">
        <h2 class="section-label">Timer</h2>
        <div class="grouped flex min-h-14 items-center gap-3 px-4 py-2.5">
          <div class="min-w-0 grow">
            <p class="font-medium leading-snug">Timer</p>
            <p class="text-[0.8125rem] leading-snug text-ink-2 tabular-nums">{{ timeLine }}</p>
          </div>
          <SwitchToggle v-model="timed" label="Timer" />
        </div>
        <p class="section-note">
          {{
            timed
              ? "One minute per question. When time runs out, the exam submits what you have."
              : "Work at your own pace. Nothing is submitted until you say so."
          }}
        </p>
      </section>

      <section class="mt-7">
        <h2 class="section-label">How it works</h2>
        <ul class="grouped divide-y divide-line">
          <li
            v-for="rule in rules"
            :key="rule"
            class="flex items-start gap-3 px-4 py-3 text-[0.9375rem] leading-snug"
          >
            <span class="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-ink-3" aria-hidden="true" />
            <span class="min-w-0">{{ rule }}</span>
          </li>
        </ul>
      </section>
    </main>

    <div class="sticky bottom-0 z-10 border-t border-line bg-bg/85 pt-3 pb-safe backdrop-blur-xl">
      <div class="page-wrap px-page">
        <button
          type="button"
          class="min-h-[3.25rem] w-full rounded-2xl bg-accent px-4 text-[1.0625rem] font-semibold text-on-accent active:opacity-80"
          @click="start"
        >
          Start exam
        </button>
        <p class="mt-2 text-center text-[0.8125rem] text-ink-2 tabular-nums">
          {{ length }} questions · {{ timeLine }}
        </p>
      </div>
    </div>
  </div>
</template>
