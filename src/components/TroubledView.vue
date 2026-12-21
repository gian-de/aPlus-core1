<script setup>
import { computed } from "vue"
import AppBar from "./AppBar.vue"
import NoteCard from "./NoteCard.vue"
import { catalog } from "../game/catalog.js"
import { useTrouble } from "../game/trouble.js"

defineProps({
  backLabel: { type: String, default: "Back" },
})

const emit = defineEmits(["back", "drill"])
const { isTroubled, remove, clear } = useTrouble()

const groups = computed(() =>
  catalog.domains
    .map((domain) => ({
      domain,
      topics: domain.objectives
        .flatMap((objective) => objective.topics)
        .map((topic) => ({ topic, cards: topic.cards.filter((card) => isTroubled(card.id)) }))
        .filter((group) => group.cards.length),
    }))
    .filter((group) => group.topics.length),
)

const count = computed(() => catalog.cards.filter((card) => isTroubled(card.id)).length)

function clearAll() {
  const cards = count.value === 1 ? "1 troubled card" : `all ${count.value} troubled cards`
  if (window.confirm(`Remove ${cards}?`)) clear()
}
</script>

<template>
  <div class="min-h-dvh">
    <AppBar title="Troubled cards" :back-label="backLabel" @back="emit('back')">
      <button
        v-if="count"
        type="button"
        class="-mr-2 flex min-h-11 items-center rounded-lg px-2 text-[1.0625rem] text-accent active:opacity-50"
        @click="clearAll"
      >
        Clear all
      </button>
    </AppBar>

    <main class="page-wrap px-page pt-6 pb-safe">
      <div v-if="!count" class="px-4 pt-16 text-center">
        <p class="text-[1.25rem] font-semibold">No troubled cards</p>
        <p class="mt-2 leading-snug text-ink-2">
          Cards you miss or skip during a round land here. Get one right or mark it known, and it leaves this list.
        </p>
      </div>

      <template v-else>
        <p class="px-4 text-[0.9375rem] text-ink-2">
          {{ count }} {{ count === 1 ? "card" : "cards" }} to review. Get one right in any round and it leaves this list.
        </p>
        <button
          type="button"
          class="mt-4 min-h-[3.25rem] w-full rounded-2xl bg-accent px-4 text-[1.0625rem] font-semibold text-on-accent active:opacity-80"
          @click="emit('drill')"
        >
          Drill troubled cards
        </button>
        <section v-for="group in groups" :key="group.domain.id" class="mt-7">
          <h2 class="section-label">{{ group.domain.id }}. {{ group.domain.title }}</h2>
          <div class="space-y-3">
            <div v-for="item in group.topics" :key="item.topic.id" class="grouped">
              <p class="border-b border-line px-4 py-2 text-[0.8125rem] font-semibold text-ink-2">
                {{ item.topic.title }}
              </p>
              <ul class="divide-y divide-line">
                <li v-for="card in item.cards" :key="card.id" class="flex items-center gap-3 px-4 py-3">
                  <NoteCard :card="card" class="min-w-0 grow" />
                  <button
                    type="button"
                    class="shrink-0 rounded-full bg-fill px-3 py-1.5 text-[0.875rem] font-semibold text-accent active:opacity-60"
                    @click="remove(card.id)"
                  >
                    Remove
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
