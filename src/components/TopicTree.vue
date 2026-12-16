<script setup>
import { ref } from "vue"
import CheckCircle from "./CheckCircle.vue"
import { topicIdsFor } from "../game/catalog.js"

const props = defineProps({
  domains: { type: Array, required: true },
  depth: { type: String, default: "topic" },
  selected: { type: Set, required: true },
  counts: { type: Map, required: true },
})

const emit = defineEmits(["set"])
const expanded = ref(new Set())

function playableIds(node) {
  return topicIdsFor(node).filter((id) => props.counts.get(id)?.total > 0)
}

function stateOf(node) {
  const ids = playableIds(node)
  const hits = ids.filter((id) => props.selected.has(id)).length
  if (!ids.length || hits === 0) return "off"
  return hits === ids.length ? "on" : "mixed"
}

function tally(node) {
  return playableIds(node).reduce(
    (sum, id) => {
      const count = props.counts.get(id)
      return { left: sum.left + count.left, total: sum.total + count.total }
    },
    { left: 0, total: 0 },
  )
}

function toggle(node) {
  const ids = playableIds(node)
  if (ids.length) emit("set", ids, stateOf(node) !== "on")
}

function toggleOpen(id) {
  const next = new Set(expanded.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  expanded.value = next
}
</script>

<template>
  <div class="grouped divide-y divide-line">
    <div v-for="domain in domains" :key="domain.id">
      <div class="flex items-stretch">
        <button
          type="button"
          class="flex min-h-14 min-w-0 grow items-center gap-3 py-2.5 pl-4 text-left active:bg-fill"
          :aria-pressed="stateOf(domain) === 'on'"
          @click="toggle(domain)"
        >
          <CheckCircle :state="stateOf(domain)" />
          <span class="min-w-0">
            <span class="block font-medium leading-snug">
              <span class="text-ink-2 tabular-nums">{{ domain.id }}.</span> {{ domain.title }}
            </span>
            <span class="block text-[0.8125rem] text-ink-2 tabular-nums">
              {{ tally(domain).left }} of {{ tally(domain).total }} left
            </span>
          </span>
        </button>
        <button
          type="button"
          class="grid w-14 shrink-0 place-items-center text-ink-3 active:bg-fill"
          :aria-expanded="expanded.has(domain.id)"
          :aria-label="`${expanded.has(domain.id) ? 'Hide' : 'Show'} ${domain.title} topics`"
          @click="toggleOpen(domain.id)"
        >
          <svg
            viewBox="0 0 14 8"
            class="h-2 w-auto transition-transform duration-200"
            :class="expanded.has(domain.id) ? 'rotate-180' : ''"
            aria-hidden="true"
          >
            <path d="m1.5 1.5 5.5 5 5.5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>

      <div v-if="expanded.has(domain.id)" class="border-t border-line pb-1">
        <template v-for="objective in domain.objectives" :key="objective.id">
          <button
            type="button"
            class="flex min-h-12 w-full items-center gap-3 py-2 pr-4 pl-11 text-left active:bg-fill disabled:opacity-40"
            :disabled="!playableIds(objective).length"
            :aria-pressed="stateOf(objective) === 'on'"
            @click="toggle(objective)"
          >
            <CheckCircle :state="stateOf(objective)" />
            <span
              class="min-w-0 grow leading-snug"
              :class="depth === 'topic' ? 'text-[0.8125rem] font-semibold tracking-wide text-ink-2 uppercase' : ''"
            >
              {{ objective.id }} {{ objective.title }}
            </span>
            <span v-if="depth === 'objective'" class="shrink-0 text-[0.875rem] text-ink-2 tabular-nums">
              {{ tally(objective).left }}
            </span>
          </button>

          <template v-if="depth === 'topic'">
            <button
              v-for="topic in objective.topics"
              :key="topic.id"
              type="button"
              class="flex min-h-11 w-full items-center gap-3 py-2 pr-4 pl-[4.5rem] text-left active:bg-fill disabled:opacity-40"
              :disabled="!counts.get(topic.id)?.total"
              :aria-pressed="selected.has(topic.id)"
              @click="toggle(topic)"
            >
              <CheckCircle :state="counts.get(topic.id)?.total && selected.has(topic.id) ? 'on' : 'off'" />
              <span class="min-w-0 grow leading-snug">{{ topic.title }}</span>
              <span class="shrink-0 text-[0.875rem] text-ink-2 tabular-nums">
                {{ counts.get(topic.id)?.total ? counts.get(topic.id).left : "—" }}
              </span>
            </button>
          </template>
        </template>
      </div>
    </div>
  </div>
</template>
