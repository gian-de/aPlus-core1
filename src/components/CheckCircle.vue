<script setup>
defineProps({
  state: { type: String, default: "off" },
})
</script>

<template>
  <span
    class="grid size-[1.375rem] shrink-0 place-items-center rounded-full border-[1.5px]"
    :class="state === 'off' ? 'border-ink-3' : 'border-accent bg-accent text-on-accent'"
    aria-hidden="true"
  >
    <svg v-if="state === 'on'" viewBox="0 0 16 16" class="size-3">
      <path
        d="m3.5 8.5 3 3 6-7"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
    <span v-else-if="state === 'mixed'" class="h-[2px] w-2.5 rounded-full bg-current" />
  </span>
</template>
