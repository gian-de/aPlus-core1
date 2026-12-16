<script setup>
defineProps({
  options: { type: Array, required: true },
  modelValue: { type: [String, Number], required: true },
  label: { type: String, required: true },
})

defineEmits(["update:modelValue"])
</script>

<template>
  <div
    role="radiogroup"
    :aria-label="label"
    class="grid auto-cols-fr grid-flow-col gap-0.5 rounded-[0.6rem] bg-fill p-0.5"
  >
    <button
      v-for="option in options"
      :key="option.id"
      type="button"
      role="radio"
      :aria-checked="modelValue === option.id"
      class="min-h-9 rounded-[0.5rem] px-2 text-[0.9375rem] transition-colors duration-150"
      :class="modelValue === option.id ? 'bg-segment font-semibold shadow-sm' : 'font-medium text-ink'"
      @click="$emit('update:modelValue', option.id)"
    >
      {{ option.label }}
    </button>
  </div>
</template>
