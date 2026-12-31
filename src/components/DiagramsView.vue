<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue"
import { useMediaQuery } from "@vueuse/core"
import AppBar from "./AppBar.vue"
import RequestJourneyDiagram from "./diagrams/RequestJourneyDiagram.vue"
import TcpHandshakeDiagram from "./diagrams/TcpHandshakeDiagram.vue"
import OsiModelDiagram from "./diagrams/OsiModelDiagram.vue"
import DhcpDoraDiagram from "./diagrams/DhcpDoraDiagram.vue"
import DnsLookupDiagram from "./diagrams/DnsLookupDiagram.vue"
import { diagrams } from "../data/diagrams.js"

defineEmits(["back"])
const reduce = useMediaQuery("(prefers-reduced-motion: reduce)")

const DIAGRAMS = {
  "request-journey": RequestJourneyDiagram,
  "tcp-handshake": TcpHandshakeDiagram,
  "osi-model": OsiModelDiagram,
  "dhcp-dora": DhcpDoraDiagram,
  "dns-lookup": DnsLookupDiagram,
}

const scroller = ref(null)
const active = ref(0)
const activeId = computed(() => diagrams[active.value].id)

// Cards have different natural heights (the journey diagram is much taller than the handshake), so
// the carousel trims to the active card instead of padding every card to the tallest one.
const slides = ref([])
const heights = ref([])
let observer = null

function measure() {
  heights.value = slides.value.map((el) => (el ? Math.round(el.offsetHeight) : 0))
}

const deckHeight = computed(() => heights.value[active.value] || null)

onMounted(() => {
  measure()
  if (typeof ResizeObserver === "function") {
    observer = new ResizeObserver(measure)
    for (const el of slides.value) if (el) observer.observe(el)
  }
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
})

function go(index, behavior) {
  const el = scroller.value
  const last = diagrams.length - 1
  const target = Math.min(last, Math.max(0, index))
  active.value = target
  if (!el || !el.clientWidth) return
  el.scrollTo({ left: target * el.clientWidth, behavior: behavior ?? (reduce.value ? "auto" : "smooth") })
}

function onScroll() {
  const el = scroller.value
  if (!el || !el.clientWidth) return
  const last = diagrams.length - 1
  active.value = Math.min(last, Math.max(0, Math.round(el.scrollLeft / el.clientWidth)))
}

function jump(event) {
  const index = diagrams.findIndex((diagram) => diagram.id === event.target.value)
  if (index >= 0) go(index)
}
</script>

<template>
  <div class="min-h-dvh">
    <AppBar title="Diagrams" back-label="Home" @back="$emit('back')" />

    <main class="mx-auto w-full max-w-3xl px-page pt-5 pb-safe">
      <h1 class="text-large-title">Diagrams</h1>
      <p class="mt-2 text-[0.9375rem] leading-snug text-ink-2">
        Quick visual references. Swipe left or right, or jump straight to the diagram you want to look at.
      </p>

      <div
        class="grouped mt-5 flex flex-col gap-0.5 px-4 py-1.5 sm:min-h-14 sm:flex-row sm:items-center sm:gap-3"
      >
        <label for="diagram-jump" class="shrink-0 pt-1 text-[0.9375rem] font-medium sm:pt-0">
          Jump to a diagram
        </label>
        <select
          id="diagram-jump"
          :value="activeId"
          aria-label="Jump to a diagram"
          class="min-h-11 w-full min-w-0 rounded-lg bg-transparent pr-9 text-[0.9375rem] font-medium text-ink sm:flex-1"
          @change="jump"
        >
          <option v-for="(diagram, index) in diagrams" :key="diagram.id" :value="diagram.id">
            {{ index + 1 }} · {{ diagram.title }}
          </option>
        </select>
      </div>
      <p class="section-note" role="status" aria-live="polite">
        Showing {{ active + 1 }} of {{ diagrams.length }} · {{ diagrams[active].title }}
      </p>

      <div
        ref="scroller"
        class="mt-4 flex snap-x snap-mandatory items-start overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-3xl transition-[height] duration-200 ease-out [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        :style="deckHeight ? { height: `${deckHeight}px` } : {}"
        tabindex="0"
        role="group"
        aria-roledescription="carousel"
        aria-label="Diagrams"
        @scroll.passive="onScroll"
        @keydown.right.prevent="go(active + 1)"
        @keydown.left.prevent="go(active - 1)"
      >
        <article
          v-for="(diagram, index) in diagrams"
          :key="diagram.id"
          :ref="(el) => (slides[index] = el)"
          class="w-full flex-[0_0_100%] snap-center"
          role="group"
          aria-roledescription="slide"
          :aria-label="`Diagram ${index + 1} of ${diagrams.length}: ${diagram.title}`"
        >
          <div class="flex w-full flex-col rounded-3xl border border-line bg-card p-4 sm:p-6">
            <header class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="text-[0.75rem] font-semibold tracking-wide text-accent uppercase">
                  {{ diagram.kicker }}
                </p>
                <h2 class="mt-1 text-[1.4375rem] leading-tight font-bold tracking-tight sm:text-[1.625rem]">
                  {{ diagram.title }}
                </h2>
              </div>
              <span
                class="shrink-0 rounded-full bg-fill px-2.5 py-1 text-[0.8125rem] font-semibold text-ink-2 tabular-nums"
              >
                {{ index + 1 }} / {{ diagrams.length }}
              </span>
            </header>
            <p class="mt-1.5 text-[0.9375rem] leading-snug text-ink-2">{{ diagram.subtitle }}</p>

            <div class="mt-4 flex items-center justify-center">
              <div :class="diagram.frame === 'portrait' ? 'mx-auto w-full max-w-[480px]' : 'w-full'">
                <component :is="DIAGRAMS[diagram.id]" />
              </div>
            </div>

            <p class="mt-4 rounded-xl bg-fill px-3.5 py-3 text-[0.875rem] leading-snug text-ink-2">
              <span class="font-semibold text-ink">Exam tip · </span>{{ diagram.tip }}
            </p>
          </div>
        </article>
      </div>

      <div class="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          class="grid size-11 shrink-0 place-items-center rounded-full bg-card text-accent active:opacity-60 disabled:text-ink-3 disabled:opacity-50"
          :disabled="active === 0"
          aria-label="Previous diagram"
          @click="go(active - 1)"
        >
          <svg viewBox="0 0 12 20" class="h-4 w-auto" aria-hidden="true">
            <path
              d="M10 2 2 10l8 8"
              fill="none"
              stroke="currentColor"
              stroke-width="2.6"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>

        <div class="flex min-w-0 flex-1 flex-wrap items-center justify-center">
          <button
            v-for="(diagram, index) in diagrams"
            :key="diagram.id"
            type="button"
            class="grid h-11 place-items-center px-1"
            :aria-label="`Go to diagram ${index + 1}: ${diagram.title}`"
            :aria-current="active === index ? 'true' : undefined"
            @click="go(index)"
          >
            <span
              class="rounded-full transition-all duration-200"
              :class="active === index ? 'h-2 w-5 bg-accent' : 'h-2 w-2 bg-ink-3'"
            />
          </button>
        </div>

        <button
          type="button"
          class="grid size-11 shrink-0 place-items-center rounded-full bg-card text-accent active:opacity-60 disabled:text-ink-3 disabled:opacity-50"
          :disabled="active >= diagrams.length - 1"
          aria-label="Next diagram"
          @click="go(active + 1)"
        >
          <svg viewBox="0 0 12 20" class="h-4 w-auto" aria-hidden="true">
            <path
              d="M2 2l8 8-8 8"
              fill="none"
              stroke="currentColor"
              stroke-width="2.6"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      </div>
      <p class="mt-3 hidden text-center text-[0.8125rem] text-ink-3 pointer-fine:block">
        Swipe, tap the arrows, or use ← → keys
      </p>
    </main>
  </div>
</template>
