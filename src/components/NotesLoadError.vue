<script setup>
import AppBar from "./AppBar.vue"

defineProps({
  error: { type: [Object, String], default: null },
})

const emit = defineEmits(["back", "retry"])
</script>

<template>
  <div class="min-h-dvh">
    <AppBar title="Follow Along Notes" back-label="Home" @back="emit('back')" />

    <main class="page-wrap px-page pt-14 pb-safe text-center">
      <p class="text-[0.8125rem] font-semibold tracking-wide text-accent uppercase">Follow Along Notes</p>
      <h1 class="mt-1 text-[1.375rem] leading-snug font-semibold">The notes didn't load</h1>
      <p class="mx-auto mt-2 max-w-sm text-[0.9375rem] leading-snug text-ink-2">
        Something interrupted the download — usually a new version just went out or the connection dropped.
        Reload to try again; your progress is saved.
      </p>
      <div class="mx-auto mt-6 grid max-w-sm gap-2.5">
        <button
          type="button"
          class="min-h-12 w-full rounded-2xl bg-accent px-4 text-[1.0625rem] font-semibold text-on-accent active:opacity-80"
          @click="emit('retry')"
        >
          Reload and try again
        </button>
        <button
          type="button"
          class="min-h-12 w-full rounded-2xl bg-card px-4 text-[1.0625rem] font-semibold text-accent active:opacity-70"
          @click="emit('back')"
        >
          Back to Home
        </button>
      </div>
    </main>
  </div>
</template>
