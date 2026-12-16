<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from "vue"
import { useMediaQuery } from "@vueuse/core"
import AppBar from "./AppBar.vue"
import { catalog } from "../game/catalog.js"
import { buildGuide } from "../game/guide.js"

defineEmits(["back"])

const sections = buildGuide(catalog)
const active = ref(sections[0].id)
const bar = ref(null)
const chipRow = ref(null)
const reduce = useMediaQuery("(prefers-reduced-motion: reduce)")

let jumping = false
let jumpTimer = 0
let frame = 0

function barHeight() {
  return bar.value?.$el.getBoundingClientRect().height ?? 0
}

function sectionEl(id) {
  return document.getElementById(`guide-${id}`)
}

function jump(id) {
  const el = sectionEl(id)
  if (!el) return
  active.value = id
  jumping = true
  clearTimeout(jumpTimer)
  // Smooth scrolling passes over other sections; hold the tapped one until it lands.
  jumpTimer = setTimeout(() => {
    jumping = false
  }, 900)
  const top = el.getBoundingClientRect().top + window.scrollY - barHeight() - 12
  window.scrollTo({ top: Math.max(0, top), behavior: reduce.value ? "auto" : "smooth" })
}

function trackActive() {
  frame = 0
  if (jumping) return
  const line = barHeight() + 24
  let current = sections[0].id
  for (const section of sections) {
    const el = sectionEl(section.id)
    if (el && el.getBoundingClientRect().top <= line) current = section.id
  }
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
  active.value = atBottom ? sections.at(-1).id : current
}

function onScroll() {
  if (!frame) frame = requestAnimationFrame(trackActive)
}

watch(active, (id) => {
  const row = chipRow.value
  const chip = row?.querySelector(`[data-id="${id}"]`)
  if (!chip) return
  row.scrollTo({
    left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2,
    behavior: reduce.value ? "auto" : "smooth",
  })
})

function cellClass(section, column, index) {
  if (index === 0) {
    return section.columns[0].key === "term"
      ? "font-semibold"
      : "font-semibold whitespace-nowrap text-accent tabular-nums"
  }
  if (column.key === "term") return "font-semibold"
  if (column.key === "full") return "text-[0.875rem] text-ink-2"
  if (column.key === "def") return ""
  return "whitespace-nowrap tabular-nums"
}

onMounted(() => window.addEventListener("scroll", onScroll, { passive: true }))
onBeforeUnmount(() => {
  window.removeEventListener("scroll", onScroll)
  cancelAnimationFrame(frame)
  clearTimeout(jumpTimer)
})
</script>

<template>
  <div class="min-h-dvh">
    <AppBar ref="bar" title="Study guide" back-label="Home" @back="$emit('back')">
      <template #below>
        <nav aria-label="Study guide sections" class="page-wrap">
          <div
            ref="chipRow"
            class="flex gap-2 overflow-x-auto px-page pt-0.5 pb-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <button
              v-for="section in sections"
              :key="section.id"
              type="button"
              :data-id="section.id"
              class="min-h-9 shrink-0 rounded-full px-3.5 text-[0.9375rem] font-medium active:opacity-70"
              :class="active === section.id ? 'bg-accent text-on-accent' : 'bg-fill text-ink'"
              :aria-current="active === section.id ? 'location' : undefined"
              @click="jump(section.id)"
            >
              {{ section.label }}
            </button>
          </div>
        </nav>
      </template>
    </AppBar>

    <main class="page-wrap px-page pt-5 pb-safe">
      <section v-for="section in sections" :id="`guide-${section.id}`" :key="section.id" class="mt-8 first:mt-0">
        <h2 class="px-4 pb-2 text-[1.25rem] leading-tight font-bold tracking-tight">{{ section.title }}</h2>

        <div v-if="section.kind === 'table'" class="grouped overflow-x-auto">
          <table class="w-full text-left text-[0.9375rem] leading-snug">
            <thead>
              <tr class="border-b border-line">
                <th
                  v-for="column in section.columns"
                  :key="column.key"
                  scope="col"
                  class="px-3 py-2 text-[0.75rem] font-medium tracking-[0.02em] whitespace-nowrap text-ink-2 uppercase first:pl-4 last:pr-4"
                >
                  {{ column.label }}
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-line">
              <tr v-for="row in section.rows" :key="row.id">
                <td
                  v-for="(cell, index) in row.cells"
                  :key="section.columns[index].key"
                  class="px-3 py-2.5 align-top first:pl-4 last:pr-4"
                  :class="cellClass(section, section.columns[index], index)"
                >
                  {{ cell }}
                  <span
                    v-if="row.sub && section.columns[index].key === 'term'"
                    class="block text-[0.8125rem] font-normal text-ink-2"
                  >
                    {{ row.sub }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else class="grouped">
          <template v-for="group in section.groups" :key="group.letter">
            <p class="bg-card-2 px-4 py-1 text-[0.8125rem] font-semibold text-ink-2">{{ group.letter }}</p>
            <ul class="divide-y divide-line">
              <li v-for="entry in group.entries" :key="`${entry.abbr}-${entry.full}`" class="flex gap-2 px-4 py-2.5 leading-snug">
                <span class="w-24 shrink-0 font-semibold">{{ entry.abbr }}</span>
                <span class="text-ink-3" aria-hidden="true">—</span>
                <span class="min-w-0 text-ink-2">{{ entry.full }}</span>
              </li>
            </ul>
          </template>
        </div>

        <p v-if="section.note" class="section-note">{{ section.note }}</p>
      </section>
    </main>
  </div>
</template>
