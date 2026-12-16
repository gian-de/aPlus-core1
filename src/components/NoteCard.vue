<script setup>
import { computed } from "vue"
import { catalog } from "../game/catalog.js"

const props = defineProps({
  card: { type: Object, required: true },
})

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
    <p class="text-[1.0625rem] font-semibold leading-snug">
      {{ card.term
      }}<span v-if="card.full && card.abbr === card.term" class="font-normal text-ink-2"> — {{ card.full }}</span>
    </p>
    <p v-if="card.full && card.abbr !== card.term" class="text-[0.9375rem] leading-snug text-ink-2">
      {{ card.abbr }} — {{ card.full }}
    </p>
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
    <p class="mt-1 text-[0.9375rem] leading-snug text-ink-2">{{ card.def }}</p>
  </div>
</template>
