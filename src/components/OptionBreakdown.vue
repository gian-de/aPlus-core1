<script setup>
defineProps({
  options: { type: Array, required: true },
  picked: { type: Array, default: () => [] },
})
</script>

<template>
  <ul data-testid="option-breakdown" class="mt-3 space-y-2.5 border-t border-line pt-3">
    <li
      v-for="(option, index) in options"
      :key="option.id"
      :data-correct="option.correct ? 'true' : 'false'"
      class="flex gap-2.5 text-[0.9375rem] leading-snug"
    >
      <span
        class="mt-0.5 w-4 shrink-0 font-mono text-[0.8125rem] font-bold"
        :class="option.correct ? 'text-good' : 'text-ink-3'"
        aria-hidden="true"
      >
        {{ String.fromCharCode(65 + index) }}
      </span>
      <div class="min-w-0">
        <p class="font-medium" :class="option.correct ? 'text-ink' : 'text-ink-2'">
          {{ option.label }}
          <span
            v-if="option.correct"
            class="ml-1.5 rounded-full bg-good/10 px-1.5 py-0.5 text-[0.6875rem] font-semibold tracking-wide text-good uppercase"
          >
            Correct
          </span>
          <span
            v-else-if="picked.includes(option.id)"
            class="ml-1.5 rounded-full bg-bad/10 px-1.5 py-0.5 text-[0.6875rem] font-semibold tracking-wide text-bad uppercase"
          >
            Your pick
          </span>
        </p>
        <p v-if="option.explanation" class="mt-0.5 text-[0.875rem] leading-snug text-ink-2">
          {{ option.explanation }}
        </p>
      </div>
    </li>
  </ul>
</template>
