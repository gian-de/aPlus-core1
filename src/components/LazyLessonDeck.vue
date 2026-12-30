<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue"
import LessonDeck from "./LessonDeck.vue"

defineProps({
  lesson: { type: Object, required: true },
})

const root = ref(null)
const shown = ref(false)
let observer = null

// Mount a deck only when it is about to scroll into view. The placeholder matches LessonDeck's
// card height (min(70dvh, 36rem), min 20rem) plus its 44px controls row, so layout and
// jump-to-lesson positions stay identical. Once shown, the deck stays mounted.
onMounted(() => {
  if (typeof IntersectionObserver === "undefined") {
    shown.value = true
    return
  }
  observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      shown.value = true
      observer?.disconnect()
      observer = null
    },
    { rootMargin: "900px 0px" },
  )
  if (root.value) observer.observe(root.value)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
})
</script>

<template>
  <div ref="root">
    <LessonDeck v-if="shown" :lesson="lesson" />
    <div v-else aria-hidden="true">
      <div class="h-[min(70dvh,36rem)] min-h-[20rem] w-full rounded-3xl border border-line bg-card"></div>
      <div class="mt-3 h-11"></div>
    </div>
  </div>
</template>
