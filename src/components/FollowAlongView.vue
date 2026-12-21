<script setup>
import { computed, nextTick, ref } from "vue"
import { useMediaQuery } from "@vueuse/core"
import AppBar from "./AppBar.vue"
import LessonDeck from "./LessonDeck.vue"
import { lessons, sections } from "../data/followAlong/index.js"

const emit = defineEmits(["back"])
const reduce = useMediaQuery("(prefers-reduced-motion: reduce)")

// Starts empty so the placeholder is shown; picking any lesson (even the first) fires change.
const jumpId = ref("")
const query = ref("")
const needle = computed(() => query.value.trim().toLowerCase())

function matchesNeedle(text) {
  return text.toLowerCase().includes(needle.value)
}

// Copies keep the imported lesson data untouched while cards are filtered out.
const filteredSections = computed(() => {
  if (!needle.value) return sections
  return sections
    .map((section) => {
      const lessons = section.lessons
        .map((lesson) => {
          if (matchesNeedle(lesson.title) || matchesNeedle(lesson.code)) return { ...lesson }
          const cards = lesson.cards.filter(
            (card) => matchesNeedle(card.title) || card.bullets.some((bullet) => matchesNeedle(bullet)),
          )
          return cards.length ? { ...lesson, cards } : null
        })
        .filter(Boolean)
      return lessons.length ? { ...section, lessons } : null
    })
    .filter(Boolean)
})

const matchSummary = computed(() => {
  let lessonCount = 0
  let cardCount = 0
  for (const section of filteredSections.value) {
    lessonCount += section.lessons.length
    for (const lesson of section.lessons) cardCount += lesson.cards.length
  }
  return { lessons: lessonCount, cards: cardCount }
})

function codeLabel(code) {
  return code === "start" ? "Start" : code
}

function sectionTitle(section) {
  return section.id === "0" ? section.title : `${section.id}.0 ${section.title}`
}

async function jump() {
  const id = jumpId.value
  if (!id) return
  if (query.value) {
    query.value = ""
    await nextTick()
  }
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
        <label for="follow-search" class="shrink-0 text-[0.9375rem] font-medium">Search</label>
        <input
          id="follow-search"
          v-model="query"
          type="search"
          placeholder="Ports, acronyms, cables…"
          aria-label="Search Follow Along Notes"
          autocomplete="off"
          class="min-h-11 min-w-0 flex-1 rounded-lg bg-transparent text-[0.9375rem] font-medium text-ink placeholder:text-ink-3"
          @keydown.esc.prevent="query = ''"
        />
        <button
          v-if="query"
          type="button"
          class="shrink-0 min-h-11 rounded-lg px-2 text-[0.9375rem] font-medium text-accent active:opacity-50"
          @click="query = ''"
        >
          Clear
        </button>
      </div>
      <p v-if="needle && filteredSections.length" class="section-note">
        {{ matchSummary.lessons }} {{ matchSummary.lessons === 1 ? "lesson" : "lessons" }} ·
        {{ matchSummary.cards }} {{ matchSummary.cards === 1 ? "note" : "notes" }} match “{{ query.trim() }}”
      </p>

      <div class="grouped mt-3 flex min-h-14 items-center gap-3 px-4 py-1.5">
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

      <div v-if="needle && filteredSections.length === 0" class="px-4 pt-12 text-center">
        <p class="text-[1.25rem] font-semibold">No notes match “{{ query.trim() }}”</p>
        <p class="mt-2 leading-snug text-ink-2">Try a port number, acronym, or cable name.</p>
        <button
          type="button"
          class="mt-4 min-h-11 rounded-2xl bg-fill px-4 font-medium text-accent active:opacity-70"
          @click="query = ''"
        >
          Clear search
        </button>
      </div>
      <template v-else>
        <section v-for="section in filteredSections" :key="section.id" class="mt-8">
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
            <LessonDeck :key="lesson.id + ':' + needle" :lesson="lesson" />
          </section>
        </section>

        <p class="mt-9 text-center text-[0.8125rem] text-ink-3">End of the notes.</p>
      </template>
    </main>
  </div>
</template>
