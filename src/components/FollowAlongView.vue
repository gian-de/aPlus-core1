<script setup>
import { ref } from "vue"
import { useMediaQuery } from "@vueuse/core"
import AppBar from "./AppBar.vue"
import LessonDeck from "./LessonDeck.vue"
import { lessons, sections } from "../data/followAlong/index.js"

const emit = defineEmits(["back"])
const reduce = useMediaQuery("(prefers-reduced-motion: reduce)")

// Starts empty so the placeholder is shown; picking any lesson (even the first) fires change.
const jumpId = ref("")

function codeLabel(code) {
  return code === "start" ? "Start" : code
}

function sectionTitle(section) {
  return section.id === "0" ? section.title : `${section.id}.0 ${section.title}`
}

function jump() {
  const id = jumpId.value
  if (!id) return
  document.getElementById(`lesson-${id}`)?.scrollIntoView({
    behavior: reduce.value ? "auto" : "smooth",
    block: "start",
  })
}
</script>

<template>
  <div class="min-h-dvh">
    <AppBar title="Follow Along Notes" back-label="Home" @back="emit('back')" />

    <main class="page-wrap px-page pt-5 pb-safe">
      <h1 class="text-large-title">Follow Along Notes</h1>
      <p class="mt-2 text-[0.9375rem] leading-snug text-ink-2">
        Clean notes from all {{ lessons.length }} Professor Messer A+ Core 1 lessons. Swipe left or right
        inside a lesson; scroll down for the next video.
      </p>
      <p class="mt-2 text-[0.8125rem] leading-relaxed text-ink-2">
        Summarized from Professor Messer's free 220-1201 course. Not affiliated with CompTIA or Professor
        Messer.
      </p>

      <div class="grouped mt-5 flex min-h-14 items-center gap-3 px-4 py-1.5">
        <label for="follow-along-jump" class="shrink-0 text-[0.9375rem] font-medium">
          Jump to a lesson
        </label>
        <select
          id="follow-along-jump"
          v-model="jumpId"
          aria-label="Jump to a lesson"
          class="min-h-11 min-w-0 flex-1 rounded-lg bg-transparent text-[0.9375rem] font-medium text-ink"
          @change="jump"
        >
          <option value="" disabled>Pick a lesson…</option>
          <optgroup v-for="section in sections" :key="section.id" :label="section.title">
            <option v-for="lesson in section.lessons" :key="lesson.id" :value="lesson.id">
              {{ codeLabel(lesson.code) }} · {{ lesson.title }}
            </option>
          </optgroup>
        </select>
      </div>

      <section v-for="section in sections" :key="section.id" class="mt-8">
        <div class="flex items-baseline justify-between gap-3 px-4 pb-1">
          <h2 class="text-[0.8125rem] tracking-[0.02em] text-ink-2 uppercase">
            {{ sectionTitle(section) }}
          </h2>
          <p class="shrink-0 text-[0.8125rem] text-ink-3 tabular-nums">
            {{ section.lessons.length }} {{ section.lessons.length === 1 ? "lesson" : "lessons" }}
          </p>
        </div>

        <section
          v-for="lesson in section.lessons"
          :id="`lesson-${lesson.id}`"
          :key="lesson.id"
          class="mt-6 scroll-mt-20"
        >
          <div class="flex items-start gap-2.5 px-1 pb-2.5">
            <span
              class="mt-0.5 shrink-0 rounded-full bg-fill px-2.5 py-0.5 font-mono text-[0.75rem] leading-relaxed font-semibold text-ink-2"
            >
              {{ codeLabel(lesson.code) }}
            </span>
            <h3 class="min-w-0 grow text-[1.0625rem] leading-snug font-semibold">{{ lesson.title }}</h3>
            <span class="mt-1 shrink-0 text-[0.8125rem] text-ink-3 tabular-nums">
              {{ lesson.cards.length }} {{ lesson.cards.length === 1 ? "note" : "notes" }}
            </span>
          </div>
          <LessonDeck :lesson="lesson" />
        </section>
      </section>

      <p class="mt-9 text-center text-[0.8125rem] text-ink-3">End of the notes.</p>
    </main>
  </div>
</template>
