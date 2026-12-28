<script setup>
import { ref } from "vue"

const props = defineProps({
  options: { type: Array, required: true },
  modelValue: { type: [String, Number], required: true },
  label: { type: String, required: true },
})

const emit = defineEmits(["update:modelValue"])
const radios = ref([])

function select(option) {
  if (option.id !== props.modelValue) emit("update:modelValue", option.id)
}

// WAI-ARIA radio group pattern: arrow keys move selection and focus, wrapping at the ends.
function onKeydown(event, index) {
  const last = props.options.length - 1
  let next = null
  if (event.key === "ArrowRight" || event.key === "ArrowDown") next = index === last ? 0 : index + 1
  else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = index === 0 ? last : index - 1
  else if (event.key === "Home") next = 0
  else if (event.key === "End") next = last
  if (next === null) return
  event.preventDefault()
  select(props.options[next])
  radios.value[next]?.focus()
}
</script>

<template>
  <div
    role="radiogroup"
    :aria-label="label"
    class="grid auto-cols-fr grid-flow-col gap-0.5 rounded-[0.6rem] bg-fill p-0.5"
  >
    <button
      v-for="(option, index) in options"
      :key="option.id"
      :ref="(el) => (radios[index] = el)"
      type="button"
      role="radio"
      :aria-checked="modelValue === option.id"
      :tabindex="modelValue === option.id ? 0 : -1"
      class="min-h-9 rounded-[0.5rem] px-2 text-[0.9375rem] transition-colors duration-150"
      :class="modelValue === option.id ? 'bg-segment font-semibold shadow-sm' : 'font-medium text-ink'"
      @click="select(option)"
      @keydown="onKeydown($event, index)"
    >
      {{ option.label }}
    </button>
  </div>
</template>
