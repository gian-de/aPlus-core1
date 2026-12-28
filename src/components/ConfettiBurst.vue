<script setup>
import { useMediaQuery } from "@vueuse/core"

const props = defineProps({
  count: { type: Number, default: 28 },
})

const reduce = useMediaQuery("(prefers-reduced-motion: reduce)")

// Burgundy / wine confetti that still pops on the dark background.
const COLORS = ["#d97086", "#b23a56", "#7e1f3b", "#f0a35c", "#f7edee", "#a5547e", "#e58fa0", "#c94a66"]

function rand(min, max) {
  return min + Math.random() * (max - min)
}

const pieces = Array.from({ length: Math.max(0, Math.round(props.count)) }, () => ({
  left: rand(0, 100),
  width: rand(6, 11),
  height: rand(8, 16),
  color: COLORS[Math.floor(Math.random() * COLORS.length)],
  duration: rand(1.6, 2.6),
  delay: rand(0, 0.35),
  dx: rand(-120, 120),
  spin: rand(360, 900),
}))

function pieceStyle(piece) {
  return {
    left: `${piece.left.toFixed(2)}%`,
    width: `${piece.width.toFixed(1)}px`,
    height: `${piece.height.toFixed(1)}px`,
    backgroundColor: piece.color,
    animationDuration: `${piece.duration.toFixed(2)}s`,
    animationDelay: `${piece.delay.toFixed(2)}s`,
    "--dx": `${piece.dx.toFixed(0)}px`,
    "--spin": `${piece.spin.toFixed(0)}deg`,
  }
}
</script>

<template>
  <div v-if="!reduce" class="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
    <span
      v-for="(piece, index) in pieces"
      :key="index"
      class="confetti-piece absolute top-0 rounded-[2px]"
      :style="pieceStyle(piece)"
    />
  </div>
</template>

<style scoped>
.confetti-piece {
  opacity: 0;
  animation-name: confetti-fall;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
  will-change: transform, opacity;
}

@keyframes confetti-fall {
  0% {
    transform: translate3d(0, -12vh, 0) rotate(0deg);
    opacity: 1;
  }
  85% {
    opacity: 1;
  }
  100% {
    transform: translate3d(var(--dx), 108vh, 0) rotate(var(--spin));
    opacity: 0;
  }
}
</style>
