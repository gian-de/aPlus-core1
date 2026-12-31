<script setup>
import { computed } from "vue"
import { motion } from "motion-v"
import { catalog } from "../game/catalog.js"
import { exam } from "../data/index.js"
import { useKnown } from "../game/known.js"
import { useTrouble } from "../game/trouble.js"
import { dayKey, activeStreak, useStreak } from "../game/streak.js"
import { useHistory } from "../game/history.js"
import { usePlan, daysUntil, answeredOn, GOAL_OPTIONS } from "../game/plan.js"
import { useSrs, dueCardIds } from "../game/srs.js"

defineProps({
  canInstall: { type: Boolean, default: false },
  offlineReady: { type: Boolean, default: false },
  isInstalled: { type: Boolean, default: false },
})

const emit = defineEmits(["mode", "guide", "diagrams", "exam", "notes", "known", "troubled", "review-due", "history", "install"])
const { known } = useKnown()
const { isTroubled } = useTrouble()
const { streak } = useStreak()
const { history } = useHistory()
const { plan, setExamDate, setDailyGoal } = usePlan()
const { srs } = useSrs()
const today = dayKey()
const dueCards = computed(() =>
  dueCardIds(srs.value, today).filter((id) => catalog.cardById.has(id) && !known.value.has(id)),
)
const streakNow = computed(() => activeStreak(streak.value, today))
const streakBest = computed(() => streak.value.best ?? 0)
const daysLeft = computed(() => (plan.value.examDate ? daysUntil(plan.value.examDate, today) : null))
const doneToday = computed(() => answeredOn(history.value, today))
const planPct = computed(() => Math.min(100, Math.round((doneToday.value / plan.value.dailyGoal) * 100)))
const goalOptions = computed(() =>
  GOAL_OPTIONS.includes(plan.value.dailyGoal)
    ? GOAL_OPTIONS
    : [...GOAL_OPTIONS, plan.value.dailyGoal].sort((a, b) => a - b),
)

const modes = [
  {
    id: "guide",
    title: "Study guide",
    detail: "Ports, Wi-Fi, cables, and abbreviations laid out to scan.",
    tint: "bg-ink",
    icon: "text-bg",
    wide: true,
  },
  {
    id: "diagrams",
    title: "Diagrams",
    detail: "Request journey, TCP handshake, OSI layers, DHCP DORA and DNS — swipe through them.",
    tint: "bg-warn",
    icon: "text-bg",
    wide: true,
  },
  {
    id: "exam",
    title: "Mock exam",
    detail: "Timed, domain-weighted, 30/60/90 questions. No hints until the end.",
    tint: "bg-accent",
    icon: "text-bg",
    wide: true,
  },
  {
    id: "mc",
    title: "Multiple choice",
    detail: "Pick the right answer. Easy lets you aim at exact topics.",
    tint: "bg-ink-2",
    icon: "text-bg",
  },
  {
    id: "tf",
    title: "True or false",
    detail: "Endless statements. Fast taps to find what you don't know.",
    tint: "bg-ink-3",
    icon: "text-bg",
  },
  {
    id: "abbr",
    title: "Abbreviations",
    detail: "Acronyms, port numbers, Wi-Fi bands, PoE watts and cable speeds. Easy or hard.",
    tint: "bg-teal",
    icon: "text-bg",
    wide: true,
  },
  {
    id: "notes",
    title: "Follow Along Notes",
    detail: "Professor Messer's lessons as swipeable notes. Scroll for the next video.",
    tint: "bg-indigo",
    icon: "text-bg",
    wide: true,
  },
]

function openCard(id) {
  if (id === "guide") emit("guide")
  else if (id === "diagrams") emit("diagrams")
  else if (id === "exam") emit("exam")
  else if (id === "notes") emit("notes")
  else emit("mode", id)
}

const knownCount = computed(() => catalog.cards.filter((card) => known.value.has(card.id)).length)
const troubledCount = computed(() => catalog.cards.filter((card) => isTroubled(card.id)).length)

const domains = computed(() =>
  catalog.domains.map((domain) => {
    const cards = catalog.cards.filter((card) => card.domainId === domain.id)
    const done = cards.filter((card) => known.value.has(card.id)).length
    return { ...domain, total: cards.length, done, pct: cards.length ? (done / cards.length) * 100 : 0 }
  }),
)
</script>

<template>
  <main class="page-wrap px-page pt-safe pb-safe">
    <header class="pt-10">
      <p class="text-[0.8125rem] font-semibold tracking-wide text-accent uppercase">
        CompTIA {{ exam.code }}
      </p>
      <h1 class="text-large-title mt-0.5">{{ exam.title }}</h1>
      <p class="mt-1 text-[0.9375rem] text-ink-2">
        {{ catalog.cards.length - knownCount }} of {{ catalog.cards.length }} cards left to learn
      </p>
      <p
        v-if="streakNow > 0"
        class="mt-3 inline-flex max-w-full flex-wrap items-center gap-x-1.5 rounded-full bg-card px-3 py-1 text-[0.8125rem]"
      >
        <span aria-hidden="true">🔥</span>
        <span class="font-semibold tabular-nums">{{ streakNow }}-day streak</span>
        <span v-if="streakBest > streakNow" class="text-ink-3 tabular-nums">· best {{ streakBest }}</span>
      </p>
      <p
        v-else
        class="mt-3 inline-flex max-w-full items-center gap-1.5 rounded-full bg-card px-3 py-1 text-[0.8125rem] text-ink-2"
      >
        <span aria-hidden="true">🌱</span>
        <span>Finish a round or exam to start a streak</span>
      </p>
    </header>

    <div class="mt-6 grid gap-3 sm:grid-cols-2">
      <motion.button
        v-for="(mode, index) in modes"
        :key="mode.id"
        type="button"
        :initial="{ opacity: 0, y: 12 }"
        :animate="{ opacity: 1, y: 0 }"
        :transition="{ delay: index * 0.05, duration: 0.25 }"
        :whilePress="{ scale: 0.98 }"
        class="flex w-full min-w-0 items-start gap-4 rounded-3xl bg-card p-5 text-left"
        :class="{ 'sm:col-span-2': mode.wide }"
        @click="openCard(mode.id)"
      >
        <span
          class="grid size-11 shrink-0 place-items-center rounded-xl"
          :class="[mode.tint, mode.icon ?? 'text-white']"
          aria-hidden="true"
        >
          <svg v-if="mode.id === 'guide'" viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 6.5C10.3 5.2 7.9 4.5 4 4.5v13c3.9 0 6.3.7 8 2 1.7-1.3 4.1-2 8-2v-13c-3.9 0-6.3.7-8 2Z" />
            <path d="M12 6.5v13" />
          </svg>
          <svg v-else-if="mode.id === 'diagrams'" viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2.5" y="3.5" width="7" height="6" rx="1.8" />
            <rect x="14.5" y="3.5" width="7" height="6" rx="1.8" />
            <rect x="8.5" y="14" width="7" height="6.5" rx="1.8" />
            <path d="M9.5 6.5h5M6 9.5v4.5h2.5M18 9.5V14h-2.5" />
          </svg>
          <svg v-else-if="mode.id === 'exam'" viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="13.5" r="7.5" />
            <path d="M12 2.5v3.5M9.5 2.5h5" />
            <path d="M12 9.5v4l2.75 1.75" />
          </svg>
          <svg v-else-if="mode.id === 'mc'" viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <circle cx="5" cy="6.5" r="1.6" fill="currentColor" stroke="none" />
            <circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none" />
            <circle cx="5" cy="17.5" r="1.6" fill="currentColor" stroke="none" />
            <path d="M9.5 6.5H20M9.5 12H20M9.5 17.5H20" />
          </svg>
          <svg v-else-if="mode.id === 'abbr'" viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="m3 18 4.5-12L12 18" />
            <path d="M4.6 13.8h5.8" />
            <path d="M15 9.5c3.4-1.2 5.5.4 5.5 3.4V18" />
            <path d="M20.5 13.5c-4.4-1-6.4.6-6.4 2.6 0 1.6 1.3 2.4 3 2.4 1.7 0 3.4-1.3 3.4-3.2" />
          </svg>
          <svg v-else-if="mode.id === 'notes'" viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="5" y="3.5" width="15" height="17" rx="2.5" />
            <path d="M5 8h-2M5 12h-2M5 16h-2" />
            <path d="M10 9h6M10 13h6M10 17h3.5" />
          </svg>
          <svg v-else viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="m3.5 12.5 3 3 5.5-7" />
            <path d="m14.5 8.5 6 6M20.5 8.5l-6 6" />
          </svg>
        </span>
        <span class="min-w-0 grow">
          <span class="block text-[1.25rem] font-semibold leading-tight">{{ mode.title }}</span>
          <span class="mt-1 block text-[0.9375rem] leading-snug text-ink-2">{{ mode.detail }}</span>
        </span>
      </motion.button>
    </div>

    <section class="mt-7">
      <h2 class="section-label">Exam plan</h2>
      <div class="grouped divide-y divide-line">
        <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3">
          <div class="min-w-0">
            <p class="font-medium">Exam date</p>
            <input
              type="date"
              :value="plan.examDate"
              aria-label="Exam date"
              class="mt-1 min-h-11 rounded-xl bg-fill px-3 text-[0.9375rem] font-medium text-ink"
              @change="setExamDate($event.target.value)"
            />
          </div>
          <p class="shrink-0 text-right text-[0.875rem]">
            <span v-if="daysLeft === null" class="text-ink-2">No date set</span>
            <span v-else-if="daysLeft > 0" class="font-semibold tabular-nums">
              {{ daysLeft }} {{ daysLeft === 1 ? "day" : "days" }} to go
            </span>
            <span v-else-if="daysLeft === 0" class="font-semibold text-good">Exam is today!</span>
            <span v-else class="text-ink-2 tabular-nums">{{ Math.abs(daysLeft) }} days ago</span>
          </p>
        </div>
        <div class="px-4 py-3">
          <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <div class="min-w-0">
              <p class="font-medium">Daily goal</p>
              <select
                :value="plan.dailyGoal"
                aria-label="Daily question goal"
                class="mt-1 min-h-11 rounded-xl bg-fill py-2 pr-9 pl-3 text-[0.9375rem] font-medium text-ink"
                @change="setDailyGoal(Number($event.target.value))"
              >
                <option v-for="opt in goalOptions" :key="opt" :value="opt">{{ opt }} questions</option>
              </select>
            </div>
            <p class="shrink-0 text-right">
              <span class="block font-semibold tabular-nums">{{ doneToday }}/{{ plan.dailyGoal }}</span>
              <span class="block text-[0.8125rem] text-ink-2">today</span>
            </p>
          </div>
          <div
            class="mt-2 h-1.5 overflow-hidden rounded-full bg-fill"
            role="progressbar"
            :aria-valuemin="0"
            :aria-valuemax="100"
            :aria-valuenow="planPct"
            aria-label="Daily goal progress"
          >
            <div
              class="h-full rounded-full bg-accent transition-[width] duration-500"
              :style="{ width: `${planPct}%` }"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
      <p class="section-note">
        Set your exam date and a daily question goal. Progress counts every question you answer today.
      </p>
    </section>

    <section class="mt-9">
      <h2 class="section-label">Progress by domain</h2>
      <div class="grouped divide-y divide-line">
        <div v-for="domain in domains" :key="domain.id" class="px-4 py-3">
          <div class="flex items-baseline justify-between gap-3">
            <p class="min-w-0 font-medium leading-snug">
              <span class="text-ink-2 tabular-nums">{{ domain.id }}.</span> {{ domain.title }}
            </p>
            <p class="shrink-0 text-[0.875rem] text-ink-2 tabular-nums">{{ domain.done }}/{{ domain.total }}</p>
          </div>
          <div
            class="mt-2 h-1.5 overflow-hidden rounded-full bg-fill"
            role="progressbar"
            :aria-valuemin="0"
            :aria-valuemax="100"
            :aria-valuenow="Math.round(domain.pct)"
            :aria-label="`${domain.title} progress`"
          >
            <div
              class="h-full rounded-full bg-accent transition-[width] duration-500"
              :style="{ width: `${domain.pct}%` }"
              aria-hidden="true"
            />
          </div>
          <p class="mt-1.5 text-[0.8125rem] text-ink-2">{{ domain.weight }}% of the exam</p>
        </div>
      </div>
      <p class="section-note">A card counts once you mark it known.</p>
      <div class="grouped mt-3">
        <button
          type="button"
          class="flex min-h-12 w-full items-center gap-3 px-4 py-3 text-left active:bg-fill"
          @click="emit('history')"
        >
          <span class="grow font-medium">Progress & history</span>
          <span class="text-ink-2 tabular-nums">{{ history.length }}</span>
          <svg viewBox="0 0 8 14" class="h-3.5 w-auto text-ink-3" aria-hidden="true">
            <path d="m1.5 1.5 5 5.5-5 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>
      <p class="section-note">Recent sessions and weakest topics.</p>
    </section>

    <section class="mt-7">
      <div class="grouped divide-y divide-line">
        <button
          type="button"
          class="flex min-h-12 w-full items-center gap-3 px-4 py-3 text-left active:bg-fill"
          @click="emit('known')"
        >
          <span class="grow font-medium">Known list</span>
          <span class="text-ink-2 tabular-nums">{{ knownCount }}</span>
          <svg viewBox="0 0 8 14" class="h-3.5 w-auto text-ink-3" aria-hidden="true">
            <path d="m1.5 1.5 5 5.5-5 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          class="flex min-h-12 w-full items-center gap-3 px-4 py-3 text-left active:bg-fill"
          @click="emit('troubled')"
        >
          <span class="grow font-medium">Troubled cards</span>
          <span class="text-ink-2 tabular-nums">{{ troubledCount }}</span>
          <svg viewBox="0 0 8 14" class="h-3.5 w-auto text-ink-3" aria-hidden="true">
            <path d="m1.5 1.5 5 5.5-5 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>
      <p class="section-note">Known cards stay out of every round. Troubled cards leave once you get one right.</p>
    </section>

    <section class="mt-7">
      <div class="grouped">
        <button
          type="button"
          class="flex min-h-12 w-full items-center gap-3 px-4 py-3 text-left active:bg-fill disabled:opacity-50 disabled:active:bg-transparent"
          :disabled="!dueCards.length"
          @click="emit('review-due', dueCards)"
        >
          <span class="grow font-medium">Due for review</span>
          <span class="text-ink-2 tabular-nums">{{ dueCards.length }}</span>
          <svg viewBox="0 0 8 14" class="h-3.5 w-auto text-ink-3" aria-hidden="true">
            <path d="m1.5 1.5 5 5.5-5 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>
      <p class="section-note">Cards come back after 1, 3, 7, and 14 days. Miss one and it's due again today.</p>
    </section>

    <section class="mt-7">
      <h2 class="section-label">Study offline</h2>
      <div class="grouped px-4 py-3.5">
        <p v-if="isInstalled" class="font-medium">Saved to this device.</p>
        <button
          v-else-if="canInstall"
          type="button"
          class="min-h-11 w-full rounded-xl bg-accent px-4 font-semibold text-on-accent active:opacity-80"
          @click="emit('install')"
        >
          Install app
        </button>
        <div v-else class="space-y-1 text-[0.9375rem] leading-snug">
          <p>iPhone: Share › Add to Home Screen</p>
          <p class="text-ink-2">Chrome or Edge: the install icon in the address bar</p>
        </div>
        <p v-if="offlineReady" class="mt-2 text-[0.875rem] font-medium text-good">Works offline now.</p>
      </div>
    </section>

    <p class="mt-8 px-4 text-center text-[0.8125rem] leading-relaxed text-ink-2">
      Topics follow
      <a
        class="text-accent underline-offset-2 hover:underline"
        href="https://www.professormesser.com/free-a-plus-training/220-1201/220-1201-video/220-1201-training-course/"
        target="_blank"
        rel="noopener"
      >Professor Messer's free 220-1201 course</a>. Not affiliated with CompTIA or Professor Messer.
    </p>
  </main>
</template>
