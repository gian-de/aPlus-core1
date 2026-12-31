<script setup>
import { computed, nextTick, ref } from "vue"
import AppBar from "./AppBar.vue"
import LazyLessonDeck from "./LazyLessonDeck.vue"
import { lessons, sections } from "../data/followAlong/index.js"

const emit = defineEmits(["back"])

// Starts empty so the placeholder is shown; picking any lesson (even the first) fires change.
const jumpId = ref("")
const query = ref("")
const needle = computed(() => query.value.trim().toLowerCase())

// Lowercase every lesson and card once so each keystroke only runs substring checks.
const searchIndex = sections.map((section) => ({
  section,
  lessons: section.lessons.map((lesson) => ({
    lesson,
    title: lesson.title.toLowerCase(),
    code: String(lesson.code).toLowerCase(),
    cards: lesson.cards.map((card) => ({
      card,
      haystack: `${card.title}\n${card.bullets.join("\n")}`.toLowerCase(),
    })),
  })),
}))

// Copies keep the imported lesson data untouched while cards are filtered out.
const filteredSections = computed(() => {
  if (!needle.value) return sections
  const found = []
  for (const entry of searchIndex) {
    const matchedLessons = []
    for (const item of entry.lessons) {
      if (item.title.includes(needle.value) || item.code.includes(needle.value)) {
        matchedLessons.push(item.lesson)
        continue
      }
      const cards = item.cards.filter((card) => card.haystack.includes(needle.value)).map((card) => card.card)
      if (cards.length) matchedLessons.push({ ...item.lesson, cards })
    }
    if (matchedLessons.length) found.push({ ...entry.section, lessons: matchedLessons })
  }
  return found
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
  // Jump instantly: a long smooth scroll would mount every deck it passes on the way.
  document.getElementById(`lesson-${id}`)?.scrollIntoView({ behavior: "auto", block: "start" })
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

      <div
        class="grouped mt-3 flex flex-col gap-0.5 px-4 py-1.5 sm:min-h-14 sm:flex-row sm:items-center sm:gap-3"
      >
        <label for="follow-along-jump" class="shrink-0 pt-1 text-[0.9375rem] font-medium sm:pt-0">
          Jump to a lesson
        </label>
        <select
          id="follow-along-jump"
          v-model="jumpId"
          aria-label="Jump to a lesson"
          class="min-h-11 w-full min-w-0 rounded-lg bg-transparent pr-9 text-[0.9375rem] font-medium text-ink sm:flex-1"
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
            <LazyLessonDeck :key="lesson.id + ':' + needle" :lesson="lesson" />
          </section>
        </section>

        <p class="mt-9 text-center text-[0.8125rem] text-ink-3">End of the notes.</p>
      </template>
    </main>
  </div>
</template>
