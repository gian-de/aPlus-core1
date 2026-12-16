<script setup>
defineProps({
  modelValue: { type: Boolean, required: true },
  label: { type: String, required: true },
  disabled: { type: Boolean, default: false },
})

defineEmits(["update:modelValue"])
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="modelValue"
    :aria-label="label"
    :disabled="disabled"
    class="relative h-[1.9375rem] w-[3.1875rem] shrink-0 rounded-full transition-colors duration-200 disabled:opacity-50"
    :class="modelValue ? 'bg-switch' : 'bg-fill'"
    @click="$emit('update:modelValue', !modelValue)"
  >
    <span
      class="absolute top-0.5 left-0.5 size-[1.6875rem] rounded-full bg-white shadow-[0_3px_8px_rgb(0_0_0/0.15),0_1px_1px_rgb(0_0_0/0.16)] transition-transform duration-200"
      :class="modelValue ? 'translate-x-[1.25rem]' : 'translate-x-0'"
    />
  </button>
</template>
