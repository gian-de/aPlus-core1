<script setup>
import { computed, ref } from "vue"

const props = defineProps({
  lesson: { type: Object, required: true },
})

const scroller = ref(null)
const active = ref(0)

const cards = computed(() => props.lesson.cards ?? [])
const code = computed(() => (props.lesson.code === "start" ? "START" : props.lesson.code))
const dense = computed(() => cards.value.length > 9)

function onScroll() {
  const el = scroller.value
  if (!el || !el.clientWidth) return
  const last = Math.max(0, cards.value.length - 1)
  active.value = Math.min(last, Math.max(0, Math.round(el.scrollLeft / el.clientWidth)))
}

function go(i) {
  const el = scroller.value
  if (!el) return
  const last = Math.max(0, cards.value.length - 1)
  const target = Math.min(last, Math.max(0, i))
  el.scrollTo({ left: target * el.clientWidth, behavior: "smooth" })
}
</script>

<template>
  <div>
    <div
      ref="scroller"
      class="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-3xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      tabindex="0"
      role="group"
      aria-roledescription="carousel"
      :aria-label="lesson.title + ' notes'"
      @scroll.passive="onScroll"
      @keydown.right.prevent="go(active + 1)"
      @keydown.left.prevent="go(active - 1)"
    >
      <article
        v-for="(card, index) in cards"
        :key="index"
        class="flex h-[min(70dvh,36rem)] min-h-[20rem] w-full flex-[0_0_100%] snap-center flex-col rounded-3xl border border-line bg-card p-5 text-left sm:p-6"
        role="group"
        aria-roledescription="slide"
        :aria-label="`Note ${index + 1} of ${cards.length}`"
      >
        <div class="flex items-center justify-between gap-3">
          <span
            class="rounded-full bg-accent/10 px-2.5 py-1 text-[0.75rem] font-semibold tracking-wide text-accent uppercase"
          >
            {{ code }}
          </span>
          <span class="shrink-0 text-[0.8125rem] font-medium text-ink-2 tabular-nums">
            {{ active + 1 }} / {{ cards.length }}
          </span>
        </div>

        <h4 class="mt-3.5 text-[1.5rem] leading-tight font-bold tracking-tight sm:text-[1.75rem]">
          {{ card.title }}
        </h4>

        <ul class="mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto pr-1 text-[1.0625rem] leading-snug">
          <li v-for="(bullet, bulletIndex) in card.bullets" :key="bulletIndex" class="flex gap-2">
            <span class="shrink-0 text-accent" aria-hidden="true">•</span>
            <span class="min-w-0">{{ bullet }}</span>
          </li>
        </ul>

        <div class="mt-4 flex items-center justify-between gap-3 text-[0.8125rem] text-ink-3">
          <p class="min-w-0 truncate">{{ lesson.title }}</p>
          <p v-if="cards.length > 1" class="hidden shrink-0 pointer-fine:inline">swipe →</p>
        </div>
      </article>
    </div>

    <div class="mt-3 flex items-center justify-between gap-2">
      <button
        type="button"
        class="grid size-11 shrink-0 place-items-center rounded-full bg-card text-accent active:opacity-60 disabled:text-ink-3 disabled:opacity-50"
        :disabled="active === 0"
        aria-label="Previous note"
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
          v-for="(card, index) in cards"
          :key="index"
          type="button"
          class="grid h-11 place-items-center"
          :class="dense ? 'px-0.5' : 'px-1'"
          :aria-label="`Go to note ${index + 1}`"
          :aria-current="active === index ? 'true' : undefined"
          @click="go(index)"
        >
          <span
            class="rounded-full transition-all duration-200"
            :class="[
              active === index ? 'bg-accent' : 'bg-ink-3',
              dense ? 'h-1.5' : 'h-2',
              active === index ? (dense ? 'w-4' : 'w-5') : dense ? 'w-1.5' : 'w-2',
            ]"
          />
        </button>
      </div>

      <button
        type="button"
        class="grid size-11 shrink-0 place-items-center rounded-full bg-card text-accent active:opacity-60 disabled:text-ink-3 disabled:opacity-50"
        :disabled="active >= cards.length - 1"
        aria-label="Next note"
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
  </div>
</template>
