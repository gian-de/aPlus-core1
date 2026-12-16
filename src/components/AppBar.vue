<script setup>
defineProps({
  title: { type: String, default: "" },
  backLabel: { type: String, default: "" },
})

defineEmits(["back"])
</script>

<template>
  <header class="sticky top-0 z-20 border-b border-line bg-bg/85 pt-safe backdrop-blur-xl">
    <div class="page-wrap grid min-h-12 grid-cols-[1fr_auto_1fr] items-center gap-2 px-page">
      <div class="min-w-0 justify-self-start">
        <button
          v-if="backLabel"
          type="button"
          class="-ml-2 flex min-h-11 items-center gap-0.5 rounded-lg px-2 text-[1.0625rem] text-accent active:opacity-50"
          @click="$emit('back')"
        >
          <svg viewBox="0 0 12 20" class="h-[1.1rem] w-auto shrink-0" aria-hidden="true">
            <path
              d="M10 2 2 10l8 8"
              fill="none"
              stroke="currentColor"
              stroke-width="2.6"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          {{ backLabel }}
        </button>
      </div>
      <h1 class="truncate text-[1.0625rem] font-semibold">{{ title }}</h1>
      <div class="min-w-0 justify-self-end">
        <slot />
      </div>
    </div>
    <slot name="below" />
  </header>
</template>
