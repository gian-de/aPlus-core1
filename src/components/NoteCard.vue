<script setup>
import { computed } from "vue"
import { catalog } from "../game/catalog.js"
import { displayTerm } from "../game/model.js"

const props = defineProps({
  card: { type: Object, required: true },
})

const heading = computed(() => displayTerm(props.card))
const acronym = computed(() =>
  props.card.full && props.card.abbr !== props.card.term ? `${props.card.abbr} (${props.card.full})` : "",
)
const explanation = computed(() => props.card.why || props.card.def)

const facts = computed(() => {
  const topic = catalog.topicById.get(props.card.topicId)
  return Object.entries(props.card.values).map(([key, value]) => ({
    key,
    label: topic.fields[key].label,
    value,
  }))
})
</script>

<template>
  <div>
    <p class="text-[1.0625rem] font-semibold leading-snug">{{ heading }}</p>
    <p v-if="acronym" class="text-[0.9375rem] leading-snug text-ink-2">{{ acronym }}</p>
    <div v-if="facts.length" class="mt-1.5 flex flex-wrap gap-1.5">
      <span
        v-for="fact in facts"
        :key="fact.key"
        class="rounded-md bg-fill px-2 py-0.5 text-[0.8125rem]"
      >
        <span class="text-ink-2">{{ fact.label }}</span>
        <span class="ml-1 font-semibold">{{ fact.value }}</span>
      </span>
    </div>
    <p class="mt-1 text-[0.9375rem] leading-snug text-ink-2">{{ explanation }}</p>
  </div>
</template>
