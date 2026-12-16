<script setup>
import { computed } from "vue"
import AppBar from "./AppBar.vue"
import { catalog } from "../game/catalog.js"
import { useKnown } from "../game/known.js"

defineProps({
  backLabel: { type: String, default: "Back" },
})

defineEmits(["back"])
const { known, unmark, clear } = useKnown()

const groups = computed(() =>
  catalog.domains
    .map((domain) => ({
      domain,
      topics: domain.objectives
        .flatMap((objective) => objective.topics)
        .map((topic) => ({ topic, cards: topic.cards.filter((card) => known.value.has(card.id)) }))
        .filter((group) => group.cards.length),
    }))
    .filter((group) => group.topics.length),
)

const count = computed(() => catalog.cards.filter((card) => known.value.has(card.id)).length)

function restoreAll() {
  const cards = count.value === 1 ? "the known card" : `all ${count.value} known cards`
  if (window.confirm(`Put ${cards} back into rounds?`)) clear()
}
</script>

<template>
  <div class="min-h-dvh">
    <AppBar title="Known list" :back-label="backLabel" @back="$emit('back')">
      <button
        v-if="count"
        type="button"
        class="-mr-2 flex min-h-11 items-center rounded-lg px-2 text-[1.0625rem] text-accent active:opacity-50"
        @click="restoreAll"
      >
        Restore all
      </button>
    </AppBar>

    <main class="page-wrap px-page pt-6 pb-safe">
      <div v-if="!count" class="px-4 pt-16 text-center">
        <p class="text-[1.25rem] font-semibold">Nothing marked known yet</p>
        <p class="mt-2 leading-snug text-ink-2">
          Tap “Know it” during a round, or mark cards on the score screen. They'll stop showing up until you restore them here.
        </p>
      </div>

      <template v-else>
        <p class="px-4 text-[0.9375rem] text-ink-2">
          {{ count }} {{ count === 1 ? "card" : "cards" }} hidden from every round. Restore any you want to drill again.
        </p>
        <section v-for="group in groups" :key="group.domain.id" class="mt-7">
          <h2 class="section-label">{{ group.domain.id }}. {{ group.domain.title }}</h2>
          <div class="space-y-3">
            <div v-for="item in group.topics" :key="item.topic.id" class="grouped">
              <p class="border-b border-line px-4 py-2 text-[0.8125rem] font-semibold text-ink-2">
                {{ item.topic.title }}
              </p>
              <ul class="divide-y divide-line">
                <li v-for="card in item.cards" :key="card.id" class="flex items-center gap-3 px-4 py-3">
                  <div class="min-w-0 grow">
                    <p class="font-medium leading-snug">{{ card.term }}</p>
                    <p class="text-[0.875rem] leading-snug text-ink-2">{{ card.def }}</p>
                  </div>
                  <button
                    type="button"
                    class="shrink-0 rounded-full bg-fill px-3 py-1.5 text-[0.875rem] font-semibold text-accent active:opacity-60"
                    @click="unmark(card.id)"
                  >
                    Restore
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </template>
    </main>
  </div>
</template>
