<script setup>
import { computed, defineAsyncComponent, ref, shallowRef, watch } from "vue"
import { useMediaQuery } from "@vueuse/core"
import { AnimatePresence, motion } from "motion-v"
import { catalog, catalogError } from "./game/catalog.js"
import { abbrBankError } from "./game/abbrBank.js"
import { ABBR_STYLE_IDS, abbrPlayableCards, makeAbbrQuestion } from "./game/abbrQuestions.js"
import { useAbbrKnown, useAbbrMastery } from "./game/abbrStores.js"
import { useKnown } from "./game/known.js"
import { useMastery } from "./game/mastery.js"
import { useTrouble } from "./game/trouble.js"
import { useSrs } from "./game/srs.js"
import { useStreak } from "./game/streak.js"
import { useHistory } from "./game/history.js"
import { createDealer, makeCardQuestion, playableCards } from "./game/round.js"
import { loadSettings, saveSettings } from "./game/settings.js"
import { markReloadResume, shouldReloadForChunkError, takeReloadResume } from "./game/chunkReload.js"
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
import AbbrSummaryView from "./components/AbbrSummaryView.vue"
import DiagramsView from "./components/DiagramsView.vue"
import NotesLoadError from "./components/NotesLoadError.vue"

// Follow Along Notes carries ~256 KB of lesson text. It stays in its own chunk, warmed during idle
// time so opening the notes is instant. A failed fetch (an old tab asking for a chunk removed by a
// new deploy, or a dropped connection) reloads once to the current version and reopens Notes;
// if that is not possible the NotesLoadError panel takes over.
const NOTES_LOAD_TIMEOUT_MS = 15000
let followAlongPromise = null
function importFollowAlong() {
  if (!followAlongPromise) {
    followAlongPromise = new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Follow Along Notes timed out")), NOTES_LOAD_TIMEOUT_MS)
      import("./components/FollowAlongView.vue")
        .then((module) => {
          clearTimeout(timer)
          resolve(module)
        })
        .catch((error) => {
          clearTimeout(timer)
          reject(error)
        })
    }).catch((error) => {
      followAlongPromise = null
      throw error
    })
  }
  return followAlongPromise
}
function sessionStore() {
  try {
    return window.sessionStorage
  } catch {
    return null
  }
}
function reloadToNotes() {
  markReloadResume(sessionStore(), "notes")
  window.location.reload()
}
function loadFollowAlong() {
  return importFollowAlong().catch((error) => {
    if (navigator.onLine !== false && shouldReloadForChunkError(sessionStore())) {
      reloadToNotes()
      // Stay pending while the page reloads so the error panel never flashes.
      return new Promise(() => {})
    }
    throw error
  })
}
const notesFailed = ref(false)
const FollowAlongView = defineAsyncComponent({
  loader: loadFollowAlong,
  delay: 120,
  onError() {
    notesFailed.value = true
  },
})
function openNotes() {
  // Once a chunk fetch has failed, the browser remembers that failure for this page, so only a
  // reload can retry it. Resume straight into Notes after the reload.
  if (notesFailed.value) {
    reloadToNotes()
    return
  }
  screen.value = "notes"
}
function warmFollowAlong() {
  const connection = navigator.connection
  if (connection?.saveData || /2g$/.test(connection?.effectiveType ?? "")) return
  importFollowAlong().catch(() => {})
}
if (typeof requestIdleCallback === "function") requestIdleCallback(warmFollowAlong, { timeout: 4000 })
else setTimeout(warmFollowAlong, 2500)

// A reload triggered by a failed lazy chunk reopens the screen the user was trying to reach.
function initialScreen() {
  let storage = null
  try {
    storage = window.sessionStorage
  } catch {
    storage = null
  }
  return takeReloadResume(storage) === "notes" ? "notes" : "home"
}

const screen = ref(initialScreen())
const knownReturn = ref("home")
const troubledReturn = ref("home")
const mode = ref("mc")
const settings = ref(loadSettings())
const round = shallowRef(null)
const summary = shallowRef(null)
const drillKey = ref(0)
const { isKnown, mark } = useKnown()
const { record: recordMastery } = useMastery()
const { known: abbrKnown, mark: markAbbrKnown } = useAbbrKnown()
const { record: recordAbbrMastery } = useAbbrMastery()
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
const startupError = computed(() => catalogError ?? abbrBankError)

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
  if (round.value?.mode === "abbr") {
    markAbbrKnown(cardId)
    return
  }
  mark(cardId)
  removeTrouble(cardId)
}

function handleResult(cardId, outcome) {
  // The abbreviation quiz keeps its own Known list and mastery counts, separate from the 665-card
  // catalog (so Home counts, troubled cards, SRS and mock exams stay catalog-only).
  if (round.value?.mode === "abbr") {
    const mastered = recordAbbrMastery(cardId, outcome, settings.value.mastery?.threshold ?? 4)
    if (mastered) markAbbrKnown(cardId)
    return
  }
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

function playAbbr(difficulty, config, onlyIds) {
  const options = { difficulty, styles: config.styles ?? ABBR_STYLE_IDS, choices: config.choices }
  let cards = abbrPlayableCards({ difficulty, styles: options.styles, topics: config.topics })
  if (Array.isArray(onlyIds)) {
    const only = new Set(onlyIds)
    cards = cards.filter((card) => only.has(card.id))
  }
  const dealer = createDealer(cards, { isKnown: (id) => abbrKnown.value.has(id) })
  if (!dealer.remaining()) {
    screen.value = "setup"
    return
  }
  round.value = {
    mode: "abbr",
    difficulty,
    total: onlyIds ? dealer.remaining() : config.count === "endless" ? null : config.count,
    draw() {
      const card = dealer.next()
      return card ? makeAbbrQuestion(card, options) : null
    },
  }
  drillKey.value += 1
  screen.value = "drill"
}

function play(difficulty, onlyIds = null, scope = null) {
  const config = settings.value[mode.value][difficulty]
  if (mode.value === "abbr") {
    playAbbr(difficulty, config, onlyIds)
    return
  }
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

    <main v-if="startupError" class="page-wrap px-page pt-16">
      <p class="text-[0.8125rem] font-semibold tracking-wide text-bad uppercase">Card data error</p>
      <h1 class="text-large-title mt-1">Fix a card in src/data</h1>
      <p class="mt-4 rounded-2xl bg-card p-4 font-mono text-[0.875rem] leading-relaxed">
        {{ startupError.message }}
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
          @diagrams="screen = 'diagrams'"
          @exam="screen = 'exam'"
          @notes="openNotes"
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
        <AbbrSummaryView
          v-if="round.mode === 'abbr'"
          :summary="summary"
          :difficulty="round.difficulty"
          @retry="retry"
          @retry-missed="retryMissed"
          @setup="screen = 'setup'"
          @home="screen = 'home'"
        />
        <SummaryView
          v-else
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
        <NotesLoadError v-if="notesFailed" @retry="reloadToNotes" @back="screen = 'home'" />
        <FollowAlongView v-else @back="screen = 'home'" />
      </motion.div>

      <motion.div
        v-else-if="screen === 'diagrams'"
        key="diagrams"
        :initial="enter"
        :animate="show"
        :exit="leave"
        :transition="screenMove"
      >
        <DiagramsView @back="screen = 'home'" />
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
