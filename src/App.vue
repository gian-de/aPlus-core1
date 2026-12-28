<script setup>
import { computed, defineAsyncComponent, ref, shallowRef, watch } from "vue"
import { useMediaQuery } from "@vueuse/core"
import { AnimatePresence, motion } from "motion-v"
import { catalog, catalogError } from "./game/catalog.js"
import { useKnown } from "./game/known.js"
import { useMastery } from "./game/mastery.js"
import { useTrouble } from "./game/trouble.js"
import { useSrs } from "./game/srs.js"
import { useStreak } from "./game/streak.js"
import { useHistory } from "./game/history.js"
import { createDealer, makeCardQuestion, playableCards } from "./game/round.js"
import { loadSettings, saveSettings } from "./game/settings.js"
import { useInstall } from "./install.js"
import HomeView from "./components/HomeView.vue"
import SetupView from "./components/SetupView.vue"
import DrillView from "./components/DrillView.vue"
import SummaryView from "./components/SummaryView.vue"
import KnownView from "./components/KnownView.vue"
import TroubledView from "./components/TroubledView.vue"
import HistoryView from "./components/HistoryView.vue"
import StudyView from "./components/StudyView.vue"
import ExamFlow from "./components/ExamFlow.vue"
// Follow Along Notes carries ~200 KB of lesson text; load it only when that screen opens.
const FollowAlongView = defineAsyncComponent(() => import("./components/FollowAlongView.vue"))

const screen = ref("home")
const knownReturn = ref("home")
const troubledReturn = ref("home")
const mode = ref("mc")
const settings = ref(loadSettings())
const round = shallowRef(null)
const summary = shallowRef(null)
const drillKey = ref(0)
const { isKnown, mark } = useKnown()
const { record: recordMastery } = useMastery()
const { record: recordResult, remove: removeTrouble, isTroubled } = useTrouble()
const { record: recordSrs } = useSrs()
const { recordToday } = useStreak()
const { addDrill } = useHistory()
const reduce = useMediaQuery("(prefers-reduced-motion: reduce)")
const { canInstall, offlineReady, isInstalled, online, install } = useInstall()

const enter = computed(() => (reduce.value ? { opacity: 0 } : { opacity: 0, y: 10 }))
const show = { opacity: 1, y: 0 }
const leave = computed(() => (reduce.value ? { opacity: 0 } : { opacity: 0, y: -6 }))
const screenMove = computed(() => (reduce.value ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }))

const BACK_LABELS = { home: "Home", setup: "Settings", summary: "Score" }

watch(screen, () => window.scrollTo(0, 0), { flush: "post" })

function openMode(next) {
  mode.value = next
  screen.value = "setup"
}

function openKnown() {
  knownReturn.value = screen.value
  screen.value = "known"
}

function openTroubled() {
  troubledReturn.value = screen.value
  screen.value = "troubled"
}

function markKnown(cardId) {
  mark(cardId)
  removeTrouble(cardId)
}

function handleResult(cardId, outcome) {
  recordResult(cardId, outcome)
  recordSrs(cardId, outcome)
  if (round.value?.mode === "mc") {
    const mastered = recordMastery(cardId, outcome, settings.value.mastery?.threshold ?? 4)
    if (mastered) markKnown(cardId)
  }
}

function startRound({ difficulty, drafts, mastery }) {
  settings.value = saveSettings({
    ...settings.value,
    [mode.value]: drafts,
    mastery: { threshold: mastery ?? settings.value.mastery?.threshold ?? 4 },
    lastLevel: { ...settings.value.lastLevel, [mode.value]: difficulty },
  })
  play(difficulty)
}

function play(difficulty, onlyIds = null, scope = null) {
  const config = settings.value[mode.value][difficulty]
  const options = { mode: mode.value, difficulty, styles: config.styles, choices: config.choices }
  let cards = playableCards(catalog, { ...options, topics: scope?.topics ?? config.topics })
  if (Array.isArray(onlyIds)) {
    const only = new Set(onlyIds)
    cards = cards.filter((card) => only.has(card.id))
  }
  const dealer = createDealer(cards, { isKnown })
  if (!dealer.remaining()) {
    screen.value = "setup"
    return
  }
  round.value = {
    mode: mode.value,
    difficulty,
    total: onlyIds ? dealer.remaining() : config.count === "endless" ? null : config.count,
    draw() {
      const card = dealer.next()
      return card ? makeCardQuestion(card, catalog, options) : null
    },
  }
  drillKey.value += 1
  screen.value = "drill"
}

function finish(result) {
  recordToday()
  if (round.value) addDrill(result, round.value)
  summary.value = result
  screen.value = "summary"
}

function retry() {
  play(round.value.difficulty)
}

function retryMissed(ids) {
  if (!ids?.length) return
  play(round.value.difficulty, ids)
}

function drillTroubled() {
  const ids = catalog.cards.filter((card) => isTroubled(card.id)).map((card) => card.id)
  if (!ids.length) return
  mode.value = "mc"
  play(settings.value.lastLevel.mc, ids)
}

function reviewDue(ids) {
  if (!ids?.length) return
  mode.value = "mc"
  play(settings.value.lastLevel.mc, ids, { topics: "all" })
}

function drillExamMissed(ids) {
  if (!ids?.length) return
  mode.value = "mc"
  play("hard", ids, { topics: "all" })
}

function drillTopic(topicId) {
  const topic = catalog.topicById.get(topicId)
  if (!topic) return
  const ids = topic.cards.filter((card) => !isKnown(card.id)).map((card) => card.id)
  if (!ids.length) return
  mode.value = "mc"
  play(settings.value.lastLevel.mc, ids, { topics: "all" })
}
</script>

<template>
  <div class="min-h-dvh">
    <div
      v-if="!online"
      class="sticky top-0 z-30 bg-warn px-page pt-safe pb-1.5 text-center text-[0.8125rem] font-semibold text-on-warn"
    >
      Offline. You're using the saved copy.
    </div>

    <main v-if="catalogError" class="page-wrap px-page pt-16">
      <p class="text-[0.8125rem] font-semibold tracking-wide text-bad uppercase">Card data error</p>
      <h1 class="text-large-title mt-1">Fix a card in src/data</h1>
      <p class="mt-4 rounded-2xl bg-card p-4 font-mono text-[0.875rem] leading-relaxed">
        {{ catalogError.message }}
      </p>
    </main>

    <AnimatePresence v-else mode="wait">
      <motion.div
        v-if="screen === 'home'"
        key="home"
        :initial="enter"
        :animate="show"
        :exit="leave"
        :transition="screenMove"
      >
        <HomeView
          :can-install="canInstall"
          :offline-ready="offlineReady"
          :is-installed="isInstalled"
          @mode="openMode"
          @guide="screen = 'guide'"
          @exam="screen = 'exam'"
          @notes="screen = 'notes'"
          @known="openKnown"
          @troubled="openTroubled"
          @review-due="reviewDue"
          @history="screen = 'history'"
          @install="install"
        />
      </motion.div>

      <motion.div
        v-else-if="screen === 'guide'"
        key="guide"
        :initial="enter"
        :animate="show"
        :exit="leave"
        :transition="screenMove"
      >
        <StudyView @back="screen = 'home'" />
      </motion.div>

      <motion.div
        v-else-if="screen === 'setup'"
        :key="`setup-${mode}`"
        :initial="enter"
        :animate="show"
        :exit="leave"
        :transition="screenMove"
      >
        <SetupView
          :mode="mode"
          :settings="settings"
          @back="screen = 'home'"
          @start="startRound"
          @known="openKnown"
        />
      </motion.div>

      <motion.div
        v-else-if="screen === 'drill'"
        key="drill"
        :initial="enter"
        :animate="show"
        :exit="leave"
        :transition="screenMove"
      >
        <DrillView
          :key="drillKey"
          :mode="round.mode"
          :difficulty="round.difficulty"
          :total="round.total"
          :draw="round.draw"
          @done="finish"
          @exit="screen = 'setup'"
          @result="handleResult"
          @known="markKnown"
        />
      </motion.div>

      <motion.div
        v-else-if="screen === 'summary'"
        key="summary"
        :initial="enter"
        :animate="show"
        :exit="leave"
        :transition="screenMove"
      >
        <SummaryView
          :summary="summary"
          :mode="round.mode"
          :difficulty="round.difficulty"
          @retry="retry"
          @retry-missed="retryMissed"
          @setup="screen = 'setup'"
          @home="screen = 'home'"
        />
      </motion.div>

      <motion.div
        v-else-if="screen === 'exam'"
        key="exam"
        :initial="enter"
        :animate="show"
        :exit="leave"
        :transition="screenMove"
      >
        <ExamFlow @exit="screen = 'home'" @retry-missed="drillExamMissed" />
      </motion.div>

      <motion.div
        v-else-if="screen === 'notes'"
        key="notes"
        :initial="enter"
        :animate="show"
        :exit="leave"
        :transition="screenMove"
      >
        <FollowAlongView @back="screen = 'home'" />
      </motion.div>

      <motion.div
        v-else-if="screen === 'history'"
        key="history"
        :initial="enter"
        :animate="show"
        :exit="leave"
        :transition="screenMove"
      >
        <HistoryView @back="screen = 'home'" @drill-topic="drillTopic" />
      </motion.div>

      <motion.div
        v-else-if="screen === 'known'"
        key="known"
        :initial="enter"
        :animate="show"
        :exit="leave"
        :transition="screenMove"
      >
        <KnownView :back-label="BACK_LABELS[knownReturn] ?? 'Back'" @back="screen = knownReturn" />
      </motion.div>

      <motion.div
        v-else
        key="troubled"
        :initial="enter"
        :animate="show"
        :exit="leave"
        :transition="screenMove"
      >
        <TroubledView
          :back-label="BACK_LABELS[troubledReturn] ?? 'Back'"
          @back="screen = troubledReturn"
          @drill="drillTroubled"
        />
      </motion.div>
    </AnimatePresence>
  </div>
</template>
