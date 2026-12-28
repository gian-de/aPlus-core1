<script setup>
import { computed, reactive, ref } from "vue"
import AppBar from "./AppBar.vue"
import SegmentedControl from "./SegmentedControl.vue"
import SwitchToggle from "./SwitchToggle.vue"
import TopicTree from "./TopicTree.vue"
import { catalog } from "../game/catalog.js"
import { useKnown } from "../game/known.js"
import { MASTERY_OPTIONS, useMastery } from "../game/mastery.js"
import { playableCards } from "../game/round.js"
import { QUESTION_MAX, STYLES, STYLE_IDS } from "../game/questions.js"
import { CHOICE_OPTIONS, COUNT_PRESETS, normalizeCount } from "../game/settings.js"

const props = defineProps({
  mode: { type: String, required: true },
  settings: { type: Object, required: true },
})

const emit = defineEmits(["back", "start", "known"])
const { known, clear } = useKnown()
const { reset: resetMastery } = useMastery()

const TITLES = { mc: "Multiple choice", tf: "True or false" }
const NOTES = {
  mc: {
    easy: "Aim at exact topics and question styles. Always one right answer.",
    hard: "Look-alike answers, reversed questions, “select all that apply,” and “none of the above.”",
  },
  tf: {
    easy: "Straight true-or-false statements from the topics you pick.",
    hard: "Look-alike swaps like LDAP vs LDAPS, Cat 6 vs Cat 6a, RAID 5 vs RAID 6.",
  },
}

const draft = reactive(JSON.parse(JSON.stringify(props.settings[props.mode])))
const level = ref(props.settings.lastLevel[props.mode])
const mastery = ref(props.settings.mastery?.threshold ?? 4)
const config = computed(() => draft[level.value])
const styles = computed(() => config.value.styles ?? STYLE_IDS)
const isMc = computed(() => props.mode === "mc")

const levelOptions = [
  { id: "easy", label: "Easy" },
  { id: "hard", label: "Hard" },
]

const countOptions = [
  ...COUNT_PRESETS.map((count) => ({ id: count, label: String(count) })),
  { id: "endless", label: "Endless" },
]

const choiceOptions = CHOICE_OPTIONS.map((count) => ({ id: count, label: String(count) }))

const masteryOptions = MASTERY_OPTIONS.map((n) => ({ id: n, label: String(n) }))

const knownCount = computed(() => catalog.cards.filter((card) => known.value.has(card.id)).length)

const playable = computed(() =>
  playableCards(catalog, {
    mode: props.mode,
    difficulty: level.value,
    styles: styles.value,
    topics: "all",
  }),
)

const counts = computed(() => {
  const map = new Map(catalog.topics.map((topic) => [topic.id, { left: 0, total: 0 }]))
  for (const card of playable.value) {
    const count = map.get(card.topicId)
    count.total += 1
    if (!known.value.has(card.id)) count.left += 1
  }
  return map
})

const playableTopicIds = computed(() =>
  catalog.topics.filter((topic) => counts.value.get(topic.id).total > 0).map((topic) => topic.id),
)

const selected = computed(() =>
  config.value.topics === "all" ? new Set(playableTopicIds.value) : new Set(config.value.topics),
)

const selectedTopicCount = computed(() => playableTopicIds.value.filter((id) => selected.value.has(id)).length)
const inScope = computed(() => playable.value.filter((card) => selected.value.has(card.topicId)))
const inPlay = computed(() => inScope.value.filter((card) => !known.value.has(card.id)).length)
const hiddenKnown = computed(() => inScope.value.length - inPlay.value)

function setTopics(ids, on) {
  const next = new Set(selected.value)
  for (const id of ids) {
    if (on) next.add(id)
    else next.delete(id)
  }
  config.value.topics = playableTopicIds.value.every((id) => next.has(id)) ? "all" : [...next]
}

function selectAll() {
  config.value.topics = "all"
}

function clearAll() {
  config.value.topics = []
}

function setStyle(id, on) {
  const next = on ? [...new Set([...styles.value, id])] : styles.value.filter((item) => item !== id)
  if (!next.length) return
  config.value.styles = STYLE_IDS.filter((item) => next.includes(item))
}

const countMode = computed(() => {
  if (config.value.count === "endless") return "endless"
  return COUNT_PRESETS.includes(config.value.count) ? config.value.count : "custom"
})

const customCount = computed(() => (typeof config.value.count === "number" ? config.value.count : 15))

function setCount(value) {
  config.value.count = value
}

function stepCount(delta) {
  config.value.count = Math.min(QUESTION_MAX, Math.max(1, customCount.value + delta))
}

function typeCount(event) {
  config.value.count = normalizeCount(event.target.value, customCount.value)
  event.target.value = String(config.value.count)
}

function restoreKnown() {
  if (!knownCount.value) return
  const cards = knownCount.value === 1 ? "1 known card" : `all ${knownCount.value} known cards`
  if (window.confirm(`Put ${cards} back into rounds and reset mastery counts?`)) {
    clear()
    resetMastery()
  }
}

function start() {
  if (!inPlay.value) return
  emit("start", { difficulty: level.value, drafts: JSON.parse(JSON.stringify(draft)), mastery: mastery.value })
}
</script>

<template>
  <div class="min-h-dvh">
    <AppBar :title="TITLES[mode]" back-label="Home" @back="emit('back')" />

    <main class="page-wrap px-page pt-5 pb-8">
      <SegmentedControl v-model="level" :options="levelOptions" label="Difficulty" />
      <p class="section-note mt-1">{{ NOTES[mode][level] }}</p>

      <section class="mt-7">
        <div class="flex items-end justify-between gap-3 px-4 pb-1.5">
          <h2 class="text-[0.8125rem] tracking-[0.02em] text-ink-2 uppercase">
            {{ level === "easy" ? "Topics" : "Objectives" }}
          </h2>
          <div class="flex gap-4 text-[0.9375rem]">
            <button type="button" class="text-accent active:opacity-50" @click="selectAll">All</button>
            <button type="button" class="text-accent active:opacity-50" @click="clearAll">None</button>
          </div>
        </div>
        <TopicTree
          :domains="catalog.domains"
          :depth="level === 'easy' ? 'topic' : 'objective'"
          :selected="selected"
          :counts="counts"
          @set="setTopics"
        />
        <p class="section-note">
          {{ selectedTopicCount }} of {{ playableTopicIds.length }} topics.
          Numbers show cards you haven't marked known.
        </p>
      </section>

      <section v-if="isMc && level === 'easy'" class="mt-7">
        <h2 class="section-label">Question styles</h2>
        <div class="grouped divide-y divide-line">
          <div v-for="style in STYLES" :key="style.id" class="flex min-h-14 items-center gap-3 px-4 py-2.5">
            <div class="min-w-0 grow">
              <p class="font-medium leading-snug">{{ style.label }}</p>
              <p class="text-[0.8125rem] leading-snug text-ink-2">{{ style.hint }}</p>
            </div>
            <SwitchToggle
              :model-value="styles.includes(style.id)"
              :label="style.label"
              :disabled="styles.length === 1 && styles.includes(style.id)"
              @update:model-value="setStyle(style.id, $event)"
            />
          </div>
        </div>
      </section>

      <section class="mt-7">
        <h2 class="section-label">Questions</h2>
        <SegmentedControl
          :model-value="countMode"
          :options="countOptions"
          label="Question count"
          @update:model-value="setCount"
        />
        <div
          class="grouped mt-2.5 flex min-h-12 items-center gap-3 px-4 py-1.5"
          :class="countMode === 'custom' ? 'ring-2 ring-accent ring-inset' : ''"
        >
          <label for="custom-count" class="grow font-medium">Custom</label>
          <button
            type="button"
            class="grid size-9 place-items-center rounded-full bg-fill text-xl leading-none active:opacity-60"
            aria-label="One fewer question"
            @click="stepCount(-1)"
          >
            −
          </button>
          <input
            id="custom-count"
            type="number"
            inputmode="numeric"
            min="1"
            :max="QUESTION_MAX"
            :value="customCount"
            class="w-14 rounded-lg bg-transparent text-center font-mono text-[1.0625rem] tabular-nums"
            @focus="setCount(customCount)"
            @change="typeCount"
          />
          <button
            type="button"
            class="grid size-9 place-items-center rounded-full bg-fill text-xl leading-none active:opacity-60"
            aria-label="One more question"
            @click="stepCount(1)"
          >
            +
          </button>
        </div>
      </section>

      <section v-if="isMc" class="mt-7">
        <h2 class="section-label">Answer choices</h2>
        <SegmentedControl
          :model-value="config.choices"
          :options="choiceOptions"
          label="Answer choices"
          @update:model-value="config.choices = $event"
        />
        <p class="section-note">Fewer is easier. Small topics may show fewer.</p>
      </section>

      <section v-if="isMc" class="mt-7">
        <h2 class="section-label">Known mastery</h2>
        <SegmentedControl v-model="mastery" :options="masteryOptions" label="Correct in a row to mark known" />
        <p class="section-note">
          Answer a card this many times correctly in a row and it is added to Known automatically. A wrong or skipped
          answer resets its count.
        </p>
        <button
          type="button"
          class="grouped mt-3 flex min-h-12 w-full items-center gap-3 px-4 py-3 text-left active:bg-fill disabled:opacity-50 disabled:active:bg-transparent"
          :disabled="!knownCount"
          @click="restoreKnown"
        >
          <span class="grow font-medium">Restore all known cards</span>
          <span class="text-ink-2 tabular-nums">{{ knownCount }}</span>
          <svg viewBox="0 0 8 14" class="h-3.5 w-auto text-ink-3" aria-hidden="true">
            <path d="m1.5 1.5 5 5.5-5 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <p class="section-note">Puts every known card back into rounds and resets mastery counts.</p>
      </section>
    </main>

    <div class="sticky bottom-0 z-10 border-t border-line bg-bg/85 pt-3 pb-safe backdrop-blur-xl">
      <div class="page-wrap px-page">
        <button
          type="button"
          class="min-h-[3.25rem] w-full rounded-2xl bg-accent px-4 text-[1.0625rem] font-semibold text-on-accent active:opacity-80 disabled:bg-fill disabled:text-ink-3"
          :disabled="!inPlay"
          @click="start"
        >
          {{ inPlay ? "Start" : selectedTopicCount ? "Everything here is known" : "Pick at least one topic" }}
        </button>
        <p class="mt-2 text-center text-[0.8125rem] text-ink-2">
          {{ inPlay }} {{ inPlay === 1 ? "card" : "cards" }} in play
          <template v-if="hiddenKnown">
            ·
            <button type="button" class="text-accent active:opacity-50" @click="emit('known')">
              {{ hiddenKnown }} known hidden
            </button>
          </template>
        </p>
      </div>
    </div>
  </div>
</template>
