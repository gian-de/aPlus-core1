<script setup>
import { computed, ref } from "vue"
import AppBar from "./AppBar.vue"
import { serializeExport, parseBackup, importData } from "../game/backup.js"
import { catalog } from "../game/catalog.js"
import { activityByDay, ACTIVITY_WEEKS } from "../game/activity.js"
import { overallStats, topicStats, useHistory } from "../game/history.js"
import { dayKey } from "../game/streak.js"

const emit = defineEmits(["back", "drill-topic"])
const { history, clear } = useHistory()

const fileInput = ref(null)
const backupMessage = ref("")
const backupError = ref(false)

const overall = computed(() => overallStats(history.value))
const topics = computed(() => topicStats(history.value, catalog))
const weak = computed(() => topics.value.filter((topic) => topic.attempts >= 2).slice(0, 8))
const activity = computed(() => activityByDay(history.value, dayKey(), ACTIVITY_WEEKS * 7))
const activeDays = computed(() => activity.value.filter((day) => day.count > 0).length)

function levelClass(level) {
  if (level <= 0) return "bg-fill"
  if (level === 1) return "bg-accent/25"
  if (level === 2) return "bg-accent/50"
  if (level === 3) return "bg-accent/75"
  if (level === 4) return "bg-accent"
  return "bg-fill"
}

function sessionTitle(entry) {
  if (entry.kind === "exam") return "Mock exam"
  const mode =
    entry.mode === "tf" ? "True or false" : entry.mode === "abbr" ? "Abbreviations" : "Multiple choice"
  const level =
    typeof entry.difficulty === "string" && entry.difficulty
      ? `${entry.difficulty[0].toUpperCase()}${entry.difficulty.slice(1)} · `
      : ""
  return `${level}${mode}`
}

function whenLabel(entry) {
  const date = new Date(entry.date)
  const early = entry.endedEarly ? " · ended early" : ""
  if (Number.isNaN(date.getTime())) return early ? "Ended early" : ""
  const day = date.toLocaleDateString(undefined, { month: "short", day: "numeric" })
  const time = date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
  return `${day} · ${time}${early}`
}

const sessions = computed(() =>
  history.value.map((entry) => {
    const answered = entry.answered || entry.correct + entry.wrong + entry.skipped
    const total = entry.kind === "exam" ? (entry.total ?? answered) : answered
    const pct = Number.isFinite(entry.pct) ? entry.pct : 0
    return {
      id: entry.id,
      title: sessionTitle(entry),
      when: whenLabel(entry),
      score: `${entry.correct}/${total}`,
      pct: `${pct}%`,
    }
  }),
)

function barWidth(pct) {
  const value = Number(pct)
  if (!Number.isFinite(value)) return 0
  return Math.min(100, Math.max(0, value))
}

function barClass(pct) {
  if (pct < 50) return "bg-bad"
  if (pct < 80) return "bg-warn"
  return "bg-good"
}

function clearAll() {
  if (window.confirm("Clear all saved session history?")) clear()
}

function showBackupResult(message, isError = false) {
  backupMessage.value = message
  backupError.value = isError
}

function exportProgress() {
  let url = ""
  try {
    const text = serializeExport()
    if (!text) {
      showBackupResult("Couldn't export progress. Please try again.", true)
      return
    }
    const blob = new Blob([text], { type: "application/json" })
    url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `aplus-core1-progress-${dayKey()}.json`
    document.body.appendChild(link)
    link.click()
    link.remove()
    showBackupResult("Exported progress to a JSON file.")
  } catch {
    showBackupResult("Couldn't export progress. Please try again.", true)
  } finally {
    if (url) URL.revokeObjectURL(url)
  }
}

function pickFile() {
  backupMessage.value = ""
  backupError.value = false
  fileInput.value?.click()
}

async function onFile(event) {
  const input = event.target
  const file = input?.files?.[0]
  if (!file) return
  try {
    let text = ""
    try {
      text = await file.text()
    } catch {
      showBackupResult("Couldn't read that file. Please try again.", true)
      return
    }
    const parsed = parseBackup(text)
    if (!parsed.ok) {
      showBackupResult(parsed.error || "That file isn't a valid backup.", true)
      return
    }
    if (!window.confirm("Replace all progress on this device with this backup?")) return
    const result = importData(parsed.backup)
    if (!result.ok) {
      showBackupResult(result.error || "Couldn't import that backup.", true)
      return
    }
    showBackupResult("Import complete — reloading…")
    window.location.reload()
  } catch {
    showBackupResult("Couldn't import that backup. Please try again.", true)
  } finally {
    // Reset so picking the same file again still fires change.
    if (input) input.value = ""
  }
}
</script>

<template>
  <div class="min-h-dvh">
    <AppBar title="Progress & history" back-label="Home" @back="emit('back')">
      <button
        v-if="history.length"
        type="button"
        class="-mr-2 flex min-h-11 items-center rounded-lg px-2 text-[1.0625rem] text-accent active:opacity-50"
        @click="clearAll"
      >
        Clear
      </button>
    </AppBar>

    <main class="page-wrap px-page pt-5 pb-safe">
      <header class="px-1">
        <h1 class="text-large-title">Progress & history</h1>
        <p class="mt-1.5 text-[0.9375rem] leading-snug text-ink-2">
          Every finished round and exam is saved on this device — no account needed.
        </p>
      </header>

      <section class="mt-5" aria-label="Overall stats">
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div class="rounded-2xl bg-card p-4 text-center">
            <p class="text-[1.75rem] leading-tight font-bold tabular-nums">{{ overall.sessions }}</p>
            <p class="mt-0.5 text-[0.75rem] font-semibold tracking-wide text-ink-2 uppercase">Sessions</p>
          </div>
          <div class="rounded-2xl bg-card p-4 text-center">
            <p class="text-[1.75rem] leading-tight font-bold tabular-nums">{{ overall.accuracy }}%</p>
            <p class="mt-0.5 text-[0.75rem] font-semibold tracking-wide text-ink-2 uppercase">Accuracy</p>
          </div>
          <div class="rounded-2xl bg-card p-4 text-center">
            <p class="text-[1.75rem] leading-tight font-bold tabular-nums">{{ overall.questions }}</p>
            <p class="mt-0.5 text-[0.75rem] leading-snug font-semibold tracking-wide text-ink-2 uppercase">
              Questions answered
            </p>
          </div>
          <div class="rounded-2xl bg-card p-4 text-center">
            <p class="text-[1.75rem] leading-tight font-bold tabular-nums">
              {{ overall.bestExamPct === null ? "—" : `${overall.bestExamPct}%` }}
            </p>
            <p class="mt-0.5 text-[0.75rem] font-semibold tracking-wide text-ink-2 uppercase">Best exam</p>
          </div>
        </div>
      </section>

      <div v-if="!history.length" class="mt-10 px-4 text-center">
        <p class="text-[1.25rem] font-semibold">Nothing saved yet</p>
        <p class="mt-2 leading-snug text-ink-2">
          Finish a drill or mock exam and it'll show up here with your weakest topics.
        </p>
      </div>

      <section v-if="topics.length" class="mt-8">
        <h2 class="section-label">Weak spots</h2>
        <div v-if="weak.length" class="grouped divide-y divide-line">
          <button
            v-for="topic in weak"
            :key="topic.topicId"
            type="button"
            class="flex w-full flex-col gap-0 px-4 py-3 text-left active:bg-fill"
            :aria-label="'Drill ' + topic.topicTitle"
            @click="emit('drill-topic', topic.topicId)"
          >
            <div class="flex items-baseline justify-between gap-3">
              <div class="min-w-0">
                <p class="font-medium leading-snug">{{ topic.topicTitle }}</p>
                <p class="text-[0.8125rem] leading-snug text-ink-2">
                  {{ topic.domainId }}. {{ topic.domainTitle }}
                </p>
              </div>
              <div class="shrink-0 text-right tabular-nums">
                <p class="font-semibold leading-snug">{{ topic.correct }}/{{ topic.attempts }}</p>
                <p class="text-[0.8125rem] leading-snug text-ink-2">{{ topic.pct }}%</p>
              </div>
            </div>
            <div
              class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-fill"
              role="progressbar"
              :aria-valuemin="0"
              :aria-valuemax="100"
              :aria-valuenow="barWidth(topic.pct)"
              :aria-label="`${topic.topicTitle} accuracy`"
            >
              <div
                class="h-full rounded-full transition-[width] duration-500"
                :class="barClass(topic.pct)"
                :style="{ width: `${barWidth(topic.pct)}%` }"
                aria-hidden="true"
              />
            </div>
          </button>
        </div>
        <p v-if="weak.length" class="section-note">
          Lowest accuracy first. Tap a topic to drill it. Topics need at least 2 answers to show up here.
        </p>
        <p v-else class="section-note">Answer a few more questions to see your weak spots.</p>
      </section>

      <section v-if="history.length" class="mt-8">
        <h2 class="section-label">Study activity</h2>
        <div class="grouped p-4">
          <div
            class="mx-auto grid max-w-[260px] grid-flow-col grid-rows-7 gap-1"
            :style="{ gridTemplateColumns: `repeat(${ACTIVITY_WEEKS}, minmax(0, 1fr))` }"
            role="img"
            :aria-label="`Study activity for the last ${ACTIVITY_WEEKS} weeks`"
          >
            <span
              v-for="day in activity"
              :key="day.day"
              class="aspect-square w-full rounded-[4px]"
              :class="levelClass(day.level)"
              :title="`${day.day}: ${day.count} question${day.count === 1 ? '' : 's'}`"
              aria-hidden="true"
            />
          </div>
          <p class="sr-only">
            {{ activeDays }} active day{{ activeDays === 1 ? "" : "s" }} in the last
            {{ ACTIVITY_WEEKS }} weeks.
          </p>
          <div class="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            <p class="text-[0.8125rem] leading-snug text-ink-2">
              Last {{ ACTIVITY_WEEKS }} weeks · darker squares mean more questions answered that day.
            </p>
            <div class="flex shrink-0 items-center gap-1" aria-hidden="true">
              <span class="text-[0.75rem] leading-none text-ink-2">Less</span>
              <span
                v-for="level in 5"
                :key="level"
                class="size-2.5 rounded-[3px]"
                :class="levelClass(level - 1)"
              />
              <span class="text-[0.75rem] leading-none text-ink-2">More</span>
            </div>
          </div>
        </div>
      </section>

      <section v-if="sessions.length" class="mt-8">
        <h2 class="section-label">Recent sessions</h2>
        <ul class="grouped divide-y divide-line">
          <li
            v-for="entry in sessions"
            :key="entry.id"
            class="flex items-center justify-between gap-3 px-4 py-3"
          >
            <div class="min-w-0">
              <p class="font-medium leading-snug">{{ entry.title }}</p>
              <p class="text-[0.8125rem] leading-snug text-ink-2">{{ entry.when }}</p>
            </div>
            <div class="shrink-0 text-right tabular-nums">
              <p class="font-semibold leading-snug">{{ entry.score }}</p>
              <p class="text-[0.8125rem] leading-snug text-ink-2">{{ entry.pct }}</p>
            </div>
          </li>
        </ul>
      </section>

      <section class="mt-8">
        <h2 class="section-label">Backup &amp; restore</h2>
        <div class="grouped p-4">
          <p class="text-[0.9375rem] leading-snug text-ink-2">
            Save all progress to a JSON file, or restore it on another device. Importing replaces everything
            saved here.
          </p>
          <div class="mt-3.5 grid gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              class="min-h-[3.25rem] rounded-2xl bg-accent px-4 text-[1.0625rem] font-semibold text-on-accent active:opacity-80"
              @click="exportProgress"
            >
              Export progress
            </button>
            <button
              type="button"
              class="min-h-[3.25rem] rounded-2xl bg-fill px-4 text-[1.0625rem] font-semibold text-accent active:opacity-70"
              @click="pickFile"
            >
              Import progress
            </button>
          </div>
          <input
            ref="fileInput"
            type="file"
            accept="application/json,.json"
            class="sr-only"
            aria-hidden="true"
            tabindex="-1"
            @change="onFile"
          />
          <p
            v-if="backupMessage"
            class="mt-2.5 text-[0.875rem] leading-snug"
            :class="backupError ? 'text-bad' : 'text-good'"
            role="status"
          >
            {{ backupMessage }}
          </p>
        </div>
      </section>
    </main>
  </div>
</template>
