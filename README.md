# A+ Core 1 Drill

A study app for **CompTIA A+ Core 1 (220-1201)**. It turns the exam objectives into 665 cards across 90 topics (547 original cards plus 118 gap-fill cards added from the Follow Along Notes audit), then drills them with multiple-choice and true/false questions while tracking the cards you have marked as known. In multiple-choice drills, answering the same card correctly N times in a row (2, 3, or 4 — default 4) automatically moves it to Known. A **mock exam mode** builds a domain-weighted exam (30, 60, or 90 questions, optional timer) from every card, locks answers until the end, and reports an unofficial 100–900 scaled score estimate with a per-domain breakdown and missed-question review. Missed or skipped multiple-choice questions (easy and hard) break down every option A–F with a short explanation of what it is and why it does not fit. An **Abbreviations** quiz drills 107 cards in two sections — **Network hardware** (37 networking acronyms + 16 port numbers) and **Everything else** (36 PC, mobile and cloud acronyms + Wi-Fi bands and speeds, PoE wattage, and twisted-pair cable categories, speeds and distances) — with abbreviation→full-name, full-name→abbreviation, and ports & numbers questions. Easy mode never offers "None of the above"; Hard mode offers it alongside look-alike acronyms and closer numbers. It has its own Known list, auto-Known mastery (2/3/4 in a row), and a Restore all known cards button. A **Diagrams** tab next to the Study guide holds five swipeable visual references — **One request, one journey** (phone → home router → internet → firewall → load balancer → reverse proxy → app servers and the response back), the **TCP three-way handshake** (SYN → SYN-ACK → ACK), the **OSI model** (7 layers with the "Please Do Not Throw Sausage Pizza Away" / "All People Seem To Need Data Processing" mnemonics), **DHCP DORA**, and the **DNS lookup journey** — with a "Jump to a diagram" picker at the top that scrolls straight to the one you want. **Follow Along Notes** turns Professor Messer's free 220-1201 video lessons into swipeable note decks summarized from the video transcripts: scroll down for the next lesson, swipe left/right inside a lesson, or jump straight to any lesson. Daily streaks, combo counters, and small confetti celebrations keep the grind fun, and **Progress & history** saves every finished round and exam on-device with overall accuracy, recent sessions, and your weakest topics. A spaced-repetition **Due for review** queue brings cards back after 1, 3, 7, and 14 days. An **Exam plan** section on Home tracks your exam-date countdown and a daily question goal. **Backup & restore** on Progress & history exports all saved progress as a JSON file and restores it on another device. A 9-week **Study activity** heatmap shows daily question counts at a glance.

Built with Vue 3, Vite, Tailwind CSS 4, motion-v, and vite-plugin-pwa. It installs as an offline-capable PWA and deploys as a static site on Vercel.

> Unofficial study tool. Not affiliated with CompTIA or Professor Messer.

## Quick start

```sh
npm install
npm run dev        # local dev server
npm test           # node --test test/*.test.js
npm run validate   # build the card catalog and print coverage by domain
npm run lint       # ESLint (JS + Vue)
npm run format     # Prettier write (opt-in; existing files are not bulk-formatted yet)
npm run build      # production build into dist/
npm run preview    # preview the production build
npm run icons      # regenerate PWA icons from public/icon.svg
```

## How the app is organized

```
src/
  App.vue              screen state machine (home, guide, setup, drill, summary, exam, known, troubled)
  main.js              mounts the app
  install.js           PWA install prompt / online status hook
  data/                card content by exam domain
    1-mobile.js  2-networking.js  3-hardware.js  4-virtualization.js  5-troubleshooting.js
    why.js             longer "why" explanation for every card, keyed by card id
    guide.js           study-guide tables and abbreviation list
    abbr.js            Abbreviations quiz sections + the plain-English meaning for all 73 acronyms
    abbrFakes.js       same-initial word swaps used to build fake expansions (DNS → "Domain Name Server")
    diagrams.js        Diagrams tab metadata (order, titles, subtitles, exam tips, frame type)
    followAlong/       Follow Along Notes decks, one file per lesson group + index.js
    gapTopics.js       extra "Extra details: …" topics added from the notes gap audit
    why-gaps.js        explanations for those gap-fill cards, keyed by card id
    index.js           exam metadata + ordered domains (appends gapTopics to their objectives)
  game/                logic (no DOM, testable under node --test)
    catalog.js         validates and builds the data into domains/topics/cards lookups
    questions.js       multiple-choice generator (define, name, field, reverse, hard variants)
    trivia.js          true/false statement generator
    round.js           card dealer + round helpers
    exam.js            mock exam builder, domain weighting, grading, scaled score, timer helpers
    optionNotes.js     concise per-option explanations for multiple-choice questions (define/name/field/reverse)
    useDrill.js        drill state machine (score, grading, skip, know-it, combo/bestCombo)
    streak.js          daily study streak store (dayKey, daysBetween, nextStreak, activeStreak, useStreak)
    mastery.js         consecutive-correct progress per card for auto-marking Known (2/3/4 threshold)
    abbrBank.js        builds the 107-card Abbreviations bank (73 acronyms + 16 ports + 18 Wi-Fi/PoE/cable spec cards)
    abbrQuestions.js   Abbreviations question generator: expand / name / ports & numbers, same-initial fake expansions, None of the above in hard mode
    abbrFakes.js       fake-expansion builder: token signatures, single/two-word swaps, "Almost — X belongs there, not Y." explanations
    abbrStores.js      Abbreviations Known list + mastery stores (separate localStorage keys from the main catalog)
    history.js         saved session history, overall stats, and per-topic weak-spot stats (useHistory)
    srs.js             spaced-repetition scheduling: boxes, due dates, due queue (useSrs)
    plan.js            exam plan: exam-date countdown, daily question goal, answered-today count (usePlan)
    backup.js          export/import all progress as JSON with validation and rollback (parseBackup, importData)
    activity.js        study activity heatmap data: per-day counts + 0–4 levels over a 9-week window
    trouble.js         persistent list of missed cards (localStorage)
    review.js          pure helpers for miss walkthroughs and topic breakdowns
    settings.js        persisted round settings
    known.js           persisted set of known cards
    guide.js           helpers for the study guide tables
    model.js           small shared utilities (shuffle, slug, fill, magnitude)
    chunkReload.js     one-shot reload guard + "reopen Notes" resume hint for failed lazy chunks
  components/          Vue screens and controls (incl. ExamFlow / ExamSetupView / ExamView / ExamResultsView,
                       FollowAlongView / LessonDeck / LazyLessonDeck / NotesLoadError, AbbrSummaryView,
                       DiagramsView, HistoryView, ConfettiBurst)
    diagrams/          SVG diagram components for the Diagrams tab:
                       RequestJourneyDiagram, TcpHandshakeDiagram, OsiModelDiagram, DhcpDoraDiagram, DnsLookupDiagram
test/                  node:test suites for catalog, questions, trivia, guide, trouble, review, exam, followAlong, gapFill, streak, history, srs, plan, backup, activity, theme, optionNotes, walkthrough, mastery, chunkReload, abbr, diagrams
scripts/               validate-data.mjs, make-icons.mjs
```

## Authoring cards

Content lives in `src/data/<domain>.js`. The shape is **domain → objectives → topics → cards**:

```js
export default {
  id: "4",
  title: "Virtualization and Cloud",
  weight: 11, // percent of the exam
  objectives: [
    {
      id: "4.1",
      title: "Virtualization",
      topics: [
        {
          id: "virtualization", // unique across the whole catalog
          title: "Virtualization concepts",
          nameAsk: "Which virtualization term?", // optional prompt for "meaning → term" questions
          skip: [], // optional: "define" and/or "name" to disable those question kinds
          fields: {
            // optional spec fields, asked as "term → value" and (unless noReverse) "value → term"
            port: {
              label: "Port", // shown on note cards
              ask: "Port number?", // "term → value" prompt
              reverse: "Which protocol uses port {value}?", // "value → term" prompt (needs {value})
              say: "{term} uses port {value}.", // true/false statement (needs {value})
              // noReverse: true, // uncomment to skip the reverse question kind
            },
          },
          cards: [
            {
              term: "Hypervisor", // required, unique within the topic
              def: "Virtual machine manager; hands out CPU, RAM, storage to VMs.", // required, <= 14 words, must not give away the term
              full: "Virtual Desktop Infrastructure", // optional spelled-out name
              abbr: "VDI", // optional; must be part of term, and requires full
              near: ["Containerization"], // optional look-alike terms from the SAME topic, used by hard mode
              port: "22", // any key must match a field declared on the topic; all values are strings
            },
          ],
        },
      ],
    },
  ],
}
```

### Rules enforced by `catalog.js`

`npm run validate` and the app both run `buildCatalog` from `src/game/catalog.js`. It throws a readable error when:

- a domain/objective/topic/card is missing a required id, title, term, or def
- a topic id, card id, term, or def is duplicated
- a topic has fewer than 2 cards
- a card has a key that is not a declared field on its topic, or an empty value
- a card has `abbr` without `full`, or `abbr` that is not part of its `term`
- a `near` entry does not exist in the same topic, or points at the card itself
- a skipped kind is anything other than `define` or `name`
- a field is missing `label`/`ask`, or `say`/`reverse` is missing `{value}` (unless `noReverse`)
- a card has no explanation in `src/data/why.js` (or inline `why`)

### Explanations (`src/data/why.js`)

Every card id (`<topicId>/<card id or slug of term>`) needs a longer explanation in `why.js`. Tests also check that explanations are at least 25 words and do not simply repeat the card's `def`. Missing cards fail validation, so you cannot forget one.

### Tests also enforce

- every `def` is at most 14 words and does not contain its own term (unless the topic skips `name`)
- every `def` does not repeat its spelled-out `full` name
- every spec field has at least two distinct values in its topic
- generated easy/hard questions are well formed, and hard reverse questions mark every matching card as correct
- true/false statements agree with the card data
- the dealer covers every card before repeating and skips known cards

### Study guide tables

`src/data/guide.js` defines the scannable tables shown in the study guide. Each table references a topic id and lists which fields to show as columns:

```js
{ id: "ports", label: "Ports", title: "Port numbers", topic: "ports", termLabel: "Protocol", lead: "port", columns: ["port", "full"], note: "Lowest to highest." }
```

`abbreviations` lists the abbreviations worth memorizing; full names come from cards or `extraAbbreviations`.

## Follow Along Notes

`src/data/followAlong/` holds 63 lesson decks (the welcome video plus lessons 1.1 through 5.6) with 465 swipeable note cards summarized from the English closed captions of Professor Messer's free CompTIA A+ 220-1201 course videos. Notes are original summaries in this project's own words; no video or slide images are copied, bundled, or embedded.

- `index.js` exports `lessons` (playlist order), `sections` (Getting Started, Mobile Devices, Networking, Hardware, Virtualization and Cloud, Hardware and Network Troubleshooting), and `lessonById`.
- Each lesson lives in its domain file (`0-start.js`, `1-mobile.js`, …) and follows this shape:
  ```js
  {
    id: "zODZ0i-Iark", // YouTube video id; unique, also used for anchor ids
    videoId: "zODZ0i-Iark",
    code: "1.1", // "start" for the welcome video
    title: "Laptop Hardware",
    domainId: "1",
    duration: 1002, // seconds
    cards: [{ title: "Short slide-style heading", bullets: ["Note one.", "Note two."] }],
  }
  ```
- `src/components/FollowAlongView.vue` renders the vertical feed, a live search box, a jump-to-lesson `<select>`, and one `<LazyLessonDeck>` per lesson. Each `LazyLessonDeck` shows a placeholder the exact size of a deck (card height `min(70dvh, 36rem)`, min `20rem`, plus the 44px controls row) and mounts its real `<LessonDeck>` only when it comes within 900px of the viewport (IntersectionObserver; once shown it stays mounted). That keeps the initial open to ~2–3 decks (~25 slides) instead of all 63 decks / 465 slides. `LessonDeck.vue` is the horizontal scroll-snap carousel: each note card fills the deck width with a capped height, arrow buttons, dot indicators, and Left/Right keyboard support when focused.
- **Search** — typing in the "Search" box filters all 63 lessons and 465 cards live (case-insensitive): a lesson whose title or code matches keeps all its cards; otherwise only cards whose title or bullets match are shown. Lesson titles, codes, and card text are lowercased once into a search index so each keystroke only runs substring checks. Matching counts are summarized under the box, Clear/Escape resets the filter, a no-match state offers "Clear search", and jumping to a lesson while searching clears the query first. Decks are keyed by the query so counters reset to 1 on every filter change. Jumping scrolls instantly so lessons passed on the way are never mounted.
- **Loading & resilience** — `FollowAlongView` is a separate ~257 KB chunk (lazy via `defineAsyncComponent`). `App.vue` warms that chunk during idle time (`requestIdleCallback`, skipped under Save-Data or 2G/`slow-2g` connections), so the notes usually open instantly. If fetching the chunk fails (for example an old tab requesting a file removed by a new deploy — Vercel returns 404 for old hashed files — or a dropped connection), the loader reloads the page once (guarded by a 30 s `sessionStorage` cooldown in `src/game/chunkReload.js`) and reopens Follow Along Notes automatically (`aplus-core1-reload-resume`). If reloading cannot fix it or the app is offline, `NotesLoadError.vue` shows a friendly "The notes didn't load" panel with **Reload and try again** and **Back to Home** instead of a blank screen.
- `test/followAlong.test.js` checks lesson order, metadata, card counts (3–15 per lesson), title uniqueness, bullet counts/lengths, and that every lesson is populated with real notes. `test/chunkReload.test.js` covers the reload cooldown and resume hint.

Attribution: notes are summarized from Professor Messer's free A+ 220-1201 training course. This project is not affiliated with CompTIA or Professor Messer.

### Gap-fill cards

After the notes were written, each lesson was audited against the existing cards to find exam-relevant facts the original 547 cards did not cover. That audit produced **118 new flashcards in 24 `Extra details: …` topics** (118 new explanations in `src/data/why-gaps.js`).

- `src/data/gapTopics.js` holds the new topics as `{ objectiveId, topic }` entries. `src/data/index.js` appends each topic to its objective at load time; the original domain files and every original card are untouched.
- `src/game/catalog.js` merges `why-gaps.js` with `why.js` for explanation lookups.
- `test/gapFill.test.js` locks in the split: 547 original cards / 66 original topics remain unchanged, and 118 gap cards / 24 gap topics are added on top (665 cards / 90 topics total).
- New gap cards are ordinary cards: they appear in drills, mock exams, troubled cards, and study counts automatically.

## Diagrams

- **Home card & screen** — the **Diagrams** card on Home (second card, amber `bg-warn` tile with a dark network glyph) opens `DiagramsView.vue` (mode/screen id `diagrams` in `App.vue`, back to Home). The screen has its own wider desktop column (`max-w-3xl`) so the landscape diagram can breathe, a title/intro, the jump picker, the swipe deck, and pager controls.
- **Jump picker (top)** — a `Jump to a diagram` `<select>` (`#diagram-jump`) lists all five diagrams (`1 · One request, one journey` … `5 · DNS lookup journey`). Picking one scrolls the deck straight to that card (smooth, or instant with reduced motion); the select, the live status line (`Showing 2 of 5 · TCP three-way handshake`, `role="status"`) and the active dot all stay in sync while you swipe, tap the arrows/dots, or press ←/→ while the deck is focused.
- **Left-to-right swipe deck** — `role="group"`/`aria-roledescription="carousel"` horizontal scroll-snap container (`snap-x snap-mandatory`, hidden scrollbar, `overscroll-x-contain`) with one full-width slide per diagram (`flex-[0_0_100%] snap-center`, labelled `Diagram N of 5: title`). Prev/Next buttons (`Previous diagram` / `Next diagram`, disabled at the ends) and five dot buttons (`Go to diagram N: title`) sit underneath. No vertical laundry list — just one card at a time. The deck trims its height to the active card via `ResizeObserver` (the journey card is much taller than the handshake), so shorter cards don't sit in a pool of empty space.
- **Diagram cards** — each card is `rounded-3xl border border-line bg-card` with an accent kicker, title, subtitle, inline SVG, and an **Exam tip** footer. Cards are driven by `src/data/diagrams.js` (`id`, `kicker`, `title`, `subtitle`, `tip`, `frame: "wide" | "portrait"`; portrait SVGs are capped at `max-w-[480px]` on desktop so they don't balloon). Every SVG is hand-built with theme tokens (`var(--accent)`, `var(--ink)`, `var(--teal)`, `var(--good)` …), no image files and no raw hex colors; SVGs are `aria-hidden="true"` because the card's heading, subtitle, tip and labels carry the content.
- **1 · One request, one journey** (`RequestJourneyDiagram.vue`) — the overview picture: **HOME NETWORK** holds the phone and home router; then the internet; then **CLOUD VPC** holds firewall, load balancer, reverse proxy and app servers. Tags under each hop: phone **IP / DNS / PORTS**; router **MAC / ARP / NAT / PUBLIC/PRIVATE**; internet **ROUTING / TCP / HANDSHAKE**; firewall **FIREWALL / SUBNETS**; load balancer **LOAD BALANCER / TLS**; reverse proxy **REVERSE PROXY / HTTP**; app servers **DHCP / WEBSOCKETS / UDP / OSI**. A dashed **RESPONSE** line underneath shows the reply travelling back the same way, reversed. Two layouts from the same icon defs: a wide left-to-right version at `min-width: 640px` (viewBox 1000×512) and a stacked compact version on phones (viewBox 420×870) with the same stages, tags and response strip.
- **2 · TCP three-way handshake** (`TcpHandshakeDiagram.vue`) — Client / Server lifelines with numbered arrows: **1 · SYN** (SEQ=1000), **2 · SYN-ACK** (SEQ=5000, ACK=1001, teal return arrow) and **3 · ACK** (ACK=5001), ending in a "Connection established" note. Exam tip explains SYN/ACK flags and why each ACK number is the other side's sequence number plus one.
- **3 · The 7 layers of OSI** (`OsiModelDiagram.vue`) — a mnemonic banner plus seven layer rows, Layer 7 at the top down to Layer 1: number, layer name, typical protocols/PDU (`Application` HTTP/DNS/SMTP/FTP · data … `Physical` cables/hubs/signals · bits) and a chip with the mnemonic letter + word. Bottom-up (Layer 1 → 7) spells **P D N T S P A — "Please Do Not Throw Sausage Pizza Away"**; top-down (7 → 1) spells **A P S T N D P — "All People Seem To Need Data Processing"** (chips show Away, Pizza, Sausage, Throw, Not, Do, Please).
- **4 · DHCP DORA** (approved bonus, `DhcpDoraDiagram.vue`) — Client / DHCP server lifelines: **D · DISCOVER** (broadcast), **O · OFFER**, **R · REQUEST**, **A · ACKNOWLEDGE**, plus the UDP 67/68 and APIPA (169.254.x.x) reminders.
- **5 · DNS lookup journey** (approved bonus, `DnsLookupDiagram.vue`) — phone's stub resolver → DNS resolver (caches answers) → root server → .com TLD server → authoritative `ns1.example.com` for `shop.example.com`, showing each query/referral and the `203.0.113.10` answer that the phone then opens over HTTPS (port 443).
- **Tests** — `test/diagrams.test.js` checks the metadata/order, that every diagram is a token-only SVG with a viewBox and no hex colors, every required stage/tag/response line (journey), SYN/SYN-ACK/ACK (TCP), all seven layers in order plus both mnemonics (OSI), all four DORA messages in order, the DNS resolution order, the viewer's swipe/jump/keyboard/height wiring, and the Home card + App routing.

## Option explanations

Every multiple-choice question option (easy and hard) is `{ id, label, correct, explanation }`. `src/game/optionNotes.js` builds the short plain-text `explanation` (≤ 140 characters, usually ≤ 112) at question-generation time:

- **define** (term → meaning): correct says `Matches <term>.`; a wrong definition says `Describes <other term>.`
- **name** (meaning → term): correct says `Matches this description.`; a wrong term says `<term>: <its definition>` so you see what that option actually means.
- **field** (term → spec value): correct says `Correct for <term>.`; a wrong value says `Belongs to <card(s)>.` naming the other card(s) in the topic with that value.
- **reverse** (spec value → term): correct says `Matches <value>.`; a wrong term says `<term> uses <its value>.`
- **None of the above**: `None of the other choices fit.` when correct, `The correct answer is listed among the choices.` when it is a wrong option.

`field` and `reverse` questions also expose `fieldKey`. `OptionBreakdown.vue` renders the A/B/C… list with `Correct` and `Your pick` pills plus each explanation line. It appears in DrillView whenever a non-true/false answer is wrong or skipped (above the NoteCard explanation), inside every non-TF missed question on the mock exam results screen, and in the **Review misses** walkthrough on the summary screen. For the walkthrough, `useDrill`'s log entries store a snapshot of `options` and `pickedIds` at answer time (old logs without them simply omit the breakdown). True/false questions keep their existing one-line explanation. `test/optionNotes.test.js` generates questions across all cards in easy and hard modes and checks every option's explanation for correctness and length; `test/walkthrough.test.js` validates that wrong, skipped and correct answers log option snapshots (with explanations) and picked ids, and that later mutation of the source question cannot alter the snapshot. `test/questions.test.js` continues to validate option ids/labels/correctness.

## Abbreviation study guide

- **Where** — the **Abbreviations** card on Home (mode id `abbr`, teal "Aa" icon) opens the same style of setup screen as Multiple choice, with title "Abbreviations" and drill headers like "Easy · Abbreviations" / "Hard · Abbreviations".
- **Cards (107 total)** — built by `src/game/abbrBank.js` from three sources so nothing drifts: (1) all **73** Study guide abbreviations (`abbreviationList(catalog)` gives the full name; `src/data/abbr.js` supplies the meaning and section for each), (2) the **16** port cards mirroring the catalog's `ports` topic (FTP 20/21 … RDP 3389), (3) **18** spec cards from the catalog: 8 Wi-Fi standards (band, speed, Wi-Fi generation), 4 PoE standards (power) and 6 twisted-pair categories (speed and distance). Card ids are prefixed `abbr/`, `port/` and `spec/`.
- **Sections** — `Network hardware` (53 cards: 37 networking acronyms + 16 ports) and `Everything else` (54 cards: 36 PC/mobile/cloud acronyms + 8 Wi-Fi + 4 PoE + 6 cable category cards). Both are toggled like topics in setup; counts show cards not yet known, and "All" / "None" work as usual. Counts also narrow with the selected difficulty and styles.
- **Question styles (easy mode)** — three switches: **Abbreviation → full name** ("What does it stand for?"), **Full name → abbreviation** ("Which abbreviation means this?") and **Ports & numbers** (port → protocol, protocol → port, Wi-Fi band / max speed / Wi-Fi generation and reverse "which standard is marketed as Wi-Fi 5?", PoE power and reverse "which PoE standard provides 25.5 W?", cable max speed, max cable length at top speed, and reverse "which twisted-pair category tops out at 40 Gbps?" for unique values). Hard mode ignores the style switches and mixes every kind. Numeric questions order distractors by closeness.
- **Fake expansions with the same initials ("What does it stand for?")** — the decoys for an expansion question are no longer other abbreviations' real names (matching DNS to "Domain Name System" by its initials was too easy). Every decoy is a **fake expansion that keeps the real expansion's initials and word count**, built by swapping one or two words for other same-initial words: DNS → *Domain Name Server* (S word changed), *Domain Node System* (N word changed), *Digital Name System* (D word changed), *Direct Network Scheme* (two words changed); FTP → *Folder Transfer Protocol*, *File Transmission Protocol*, *Folder Transmission Protocol*. `src/data/abbrFakes.js` holds a swap table of ~130 real words → same-letter alternatives; `src/game/abbrFakes.js` tokenizes each real expansion (keeping commas, hyphens and slashes in place), applies the swap with matching capitalization, checks the fake still has the exact same token signature (`initialsSignature`, e.g. D-N-S), rejects anything that equals the real expansion, another abbreviation's real name, or repeats a word ("Dual Inline Module Module", "System as a System"). Every abbreviation card gets at least 4 single-word fakes (5+ total) in `card.fakes`.
- **Easy vs Hard** — **Easy:** expand questions use only **single-word swaps** (so the other words still match: "Domain Name Server" vs "Domain Name System"), one decoy per word position where possible, and **never include "None of the above"**. **Hard:** ignores the style switches, prefers **two-word swaps** for most decoys (e.g. *Secure Media Transfer Protocol* for SMTP), and offers **"None of the above"** on ~25% of questions (only when there are enough wrong options for at least 3 choices): half the time it is the correct answer (the real answer is hidden and three fakes are listed), otherwise the correct expansion stays listed and "None of the above" is a trap. Reverse "Which abbreviation means this?" questions still use real abbreviations as options. Every option carries an explanation: a single-word fake gets `Almost — “System” belongs there, not “Server.”`, a multi-word fake gets `Not the real expansion — it should read “Domain Name System.”`, the correct option gives the meaning, wrong ports say which protocol uses them, wrong numbers say which standard/category owns them, and the None option explains why. `test/abbr.test.js` fuzzes thousands of questions across both difficulties and every choice count, and checks every fake's initials, word count and swapped-word explanations.
- **Rest of the settings** — same controls as MC: questions (10/20/30/Endless/Custom up to 200), answer choices 2–6, and **Known mastery** 2/3/4 with a **Restore all known cards** row showing the abbreviation known count (disabled at 0; confirm asks "Put all N known cards back into the quiz and reset mastery counts?" and clears both abbreviation stores).
- **Auto-Known** — in easy and hard abbreviation rounds, `App.vue` records consecutive corrects with the abbreviation mastery store using the shared `settings.mastery.threshold`; reaching the threshold adds the card to the abbreviation Known list and shows the **Added to Known** pill beside **Correct**. Wrong or skipped resets that card's count; the header **Know it** button marks the current card known. Known abbreviation cards are skipped by later rounds' dealer.
- **Separate from the main catalog** — abbreviation state lives under its own keys (`aplus-core1-abbr-known`, `aplus-core1-abbr-mastery`), and `aplus-core1-known`, the Home "cards left to learn" count, Known list, Troubled cards, SRS/Due for review and mock exams are untouched. `known.js` and `mastery.js` export `createKnownStore(storageKey)` / `createMasteryStore(storageKey)`; `src/game/abbrStores.js` creates the abbreviation instances. Settings live in `aplus-core1-settings` as `abbr.easy` / `abbr.hard` (easy defaults: topics "all", styles `["expand","name","specs"]`, count 10, choices 4; hard: topics "all", count 10, choices 4), with `lastLevel.abbr`.
- **Drill & summary** — drills reuse `DrillView`/`useDrill` (keyboard 1–9, 0 skip, K know it, combo pill, confetti every 5 in a row, progress bar). `AbbrSummaryView.vue` shows the score card, **Retry missed (N)** (starts a round of those cards), **Review misses** walkthrough (question, your pick, correct answer, option breakdown with explanations, Mark as known, ←/→/Esc), **Run it again**, **Change settings**, a **Section breakdown** (missed of answered per section), **Got wrong / Got right** lists with Known toggles, **Mark all known** for right cards, and confetti on 100%.
- **History** — finished abbreviation rounds are saved like other drills with `mode: "abbr"`; Progress & history lists them as "Easy · Abbreviations" / "Hard · Abbreviations". Their answers count toward the daily goal and overall session accuracy; weak-spot topics remain catalog-only. Backup & restore includes both abbreviation keys.

## Known mastery (auto-Known)

- **Rule** — in multiple-choice drill rounds (easy and hard) and Abbreviations rounds, consecutive correct answers are counted per card. When a card reaches the configured threshold (2, 3, or 4, default **4**), it is automatically added to Known (and removed from Troubled in MC) so it drops out of future rounds; DrillView shows an **Added to Known** pill beside **Correct** on that answer. A wrong or skipped answer resets that card's count to 0. True/false rounds and the mock exam do not record mastery. Abbreviations rounds use their own mastery map (`aplus-core1-abbr-mastery`) but the same threshold setting.
- **Setting** — `settings.mastery.threshold` is stored globally in `aplus-core1-settings` and normalized to 2, 3, or 4 (anything else falls back to 4). The MC Setup and Abbreviations Setup screens' **Known mastery** section has a 2 / 3 / 4 segmented control (label "Correct in a row to mark known"); the value is saved when you press Start.
- **Restore all known cards** — the same section includes a **Restore all known cards** row (shows the known count, disabled at 0). After confirmation it clears the Known list and resets all mastery progress so every card starts fresh; cancelling changes nothing. The Known list screen still has its own Restore all for putting cards back without resetting counts.
- **Storage & logic** — `src/game/mastery.js` exports `MASTERY_OPTIONS`, `DEFAULT_MASTERY`, `createMasteryStore(storageKey)`, and `useMastery()` → `{ progress, record, reset }`; progress is a localStorage map `{ [cardId]: count }` under `aplus-core1-mastery` (tolerant of corrupt/blocked storage) and is included in Backup & restore exports. `App.vue` calls `record(cardId, outcome, threshold)` only for `mc` drill results (and calls the abbreviation store's `record` for `abbr` rounds), marking the card known when it returns true. `src/game/abbrStores.js` creates the abbreviation versions (`useAbbrKnown`, `useAbbrMastery`) used alongside it. `test/mastery.test.js` covers thresholds 2/3/4, default fallback for invalid thresholds, reset on wrong/skipped, per-card independence, storage tolerance, and settings normalization; `test/abbr.test.js` covers the abbreviation stores and settings.

## Progress storage

Everything is stored in the browser's `localStorage` under keys prefixed `aplus-core1-`:

- `aplus-core1-settings` — round settings per mode/difficulty (`mc`, `tf`, `abbr`), `lastLevel` per mode, and the shared `mastery.threshold`
- `aplus-core1-abbr-known` — array of abbreviation-quiz card ids marked known (`abbr/…`, `port/…`, `spec/…`); skipped by later abbreviation rounds
- `aplus-core1-abbr-mastery` — `{ [cardId]: consecutiveCorrectCount }` for auto-Known progress in abbreviation drills; cleared with the Abbreviations "Restore all known cards" button
- `aplus-core1-known` — cards marked as known (skipped by every round)
- `aplus-core1-troubled` — cards missed or skipped in a round or on the mock exam; a correct answer or marking the card known removes it
- `aplus-core1-streak` — `{ lastDay, count, best }` daily study streak; finishing a round or submitting an exam marks today, consecutive days increment, a missed day resets the count while `best` is kept
- `aplus-core1-mastery` — `{ [cardId]: consecutiveCorrectCount }` for auto-Known progress in multiple-choice drills; entries are removed when a card is mastered or answered wrong/skipped, and the whole map is cleared by "Restore all known cards"
- `aplus-core1-history` — newest-first array of up to 40 saved sessions. Each entry stores the kind (`drill` or `exam`), mode, difficulty, counts, percent, date, and compact per-card results (`{ cardId, outcome }`). Rounds and exams are added automatically when they finish (quitting a drill with 0 answers does not add one). `Progress & history` can clear it with confirmation.
- `aplus-core1-srs` — map of `{ [cardId]: { box, due } }` for spaced repetition. `box` runs 0–4; a correct answer moves up one box and schedules the card 1, 3, 7, or 14 days out (box 4 stays at 14 days). A wrong or skipped answer resets to box 0 and makes the card due again today.

## Spaced repetition

- **Scheduling rules** — `src/game/srs.js` exports `INTERVALS = [0, 1, 3, 7, 14]`, `addDays`, `nextReview`, `isDue`, `dueCardIds`, and `useSrs()` (`srs`, `record`, `clear`). Due dates use local calendar days (`dayKey` from `streak.js`) with UTC-safe date math; storage parsing is tolerant of corrupt or missing `localStorage`.
- **Recording** — `App.vue` wraps the drill result handler so every answered/skipped card updates both the troubled list and SRS; `ExamFlow.vue` records every graded exam item (correct, wrong, skipped) once per submission.
- **Home "Due for review"** — shows the count of due cards that still exist in the catalog and are not marked known; it is disabled at 0. Tapping it starts a multiple-choice round restricted to exactly those due cards, using your last MC difficulty and all topics.
- **Tests** — `test/srs.test.js` covers date math, box progression and capping, resets on wrong/skipped, due filtering/sorting, store recording/clear, and persistence tolerances.

## Progress & history

- **Saving** — `src/game/history.js` exposes `drillEntry` / `examEntry` builders, `overallStats`, `topicStats`, and the `useHistory()` store (`addDrill`, `addExam`, `clear`). App.vue records each finished/early-ended drill in `finish()`; ExamFlow records each graded exam in `submitExam()`. Storage is capped at `MAX_ENTRIES = 40` and tolerant of corrupt or blocked `localStorage`.
- **Home** — a "Progress & history" row (with session count) sits inside the "Progress by domain" section.
- **HistoryView** — shows four overall tiles (sessions, accuracy = correct ÷ all recorded outcomes, questions answered, best exam percent), a **Weak spots** list (topics with at least 2 recorded outcomes, weakest accuracy first, top 8; bar color red < 50%, orange < 80%, green ≥ 80%), the full **Recent sessions** list (newest first, with date, mode, difficulty, score, percent and "ended early" when relevant), and a confirmed **Clear** action.
- **Drill a weak topic** — every weak-spot row is a button. Tapping it starts a multiple-choice round restricted to that topic's cards that are not marked known (all topics scope, your last MC difficulty). If every card in the topic is known, nothing happens and you stay on Progress & history.
- **Stats rules** — `overallStats(history)` aggregates counts; `topicStats(history, catalog)` resolves each result's card to its topic, tallies `attempts`, `correct`, `skipped`, `pct`, and sorts by percent ascending, attempts descending, then catalog order. `test/history.test.js` covers the builders, normalization, aggregation, ordering, storage and entry cap.
- **Study activity heatmap** — `src/game/activity.js` exports `ACTIVITY_WEEKS = 9`, `activityLevel(count)` and `activityByDay(history, today, days)` returning 63 `{ day, count, level }` entries oldest → today. Levels: 0 questions = 0, 1–9 = 1, 10–24 = 2, 25–49 = 3, 50+ = 4. HistoryView renders the grid (7 rows × 9 week columns) with accent-opacity squares, per-cell tooltips, a `Less … More` legend, an `sr-only` active-days summary, and hides the section when there is no history. `test/activity.test.js` covers thresholds, window bounds, date stepping and count sanitisation.

## Backup & restore

- **Format** — `src/game/backup.js` exports `BACKUP_APP = "aplus-core1"`, `BACKUP_VERSION = 1`, `EXPORT_KEYS`, `exportData`, `serializeExport`, `parseBackup`, and `importData`. An exported backup is `{ app, version, exportedAt, data }` where `data` covers the ten app keys: `aplus-core1-settings`, `-known`, `-troubled`, `-streak`, `-history`, `-srs`, `-plan`, `-mastery`, `-abbr-known`, and `-abbr-mastery`. Unrelated `localStorage` keys are never exported or touched.
- **Validation** — `parseBackup(text)` rejects invalid JSON, wrong app/version/data shape, and wrong value types per key (`settings`, `streak`, `srs`, `plan`, `mastery`, `abbr-mastery` must be objects; `known`, `troubled`, `history`, `abbr-known` must be arrays), returning `{ ok: false, error }` with a short user-friendly message.
- **Import** — `importData` performs a full restore: keys present in the backup are written, absent app keys are removed, and on any storage failure previously stored values are rolled back best-effort. Partial backups are valid (missing keys clear those app keys).
- **UI** — the "Backup & restore" section at the bottom of Progress & history (always visible, even with no history): **Export progress** downloads `aplus-core1-progress-YYYY-MM-DD.json`; **Import progress** opens a file picker, validates the file, asks for confirmation before replacing local progress, then reloads so all stores pick up the restored data. Errors (bad JSON, wrong shape, bad types, blocked storage) show a short red status message and never change stored progress.
- **Tests** — `test/backup.test.js` covers export filtering, round-trip fidelity, every validation error, full-restore semantics, rollback on storage failure, unrelated-key isolation, and mastery progress export/restore (including older backups without a mastery key, which clear stale mastery progress).

## Exam plan

- **Settings** — `src/game/plan.js` exports `DEFAULT_GOAL = 20`, `GOAL_OPTIONS = [10, 20, 30, 50]`, `normalizePlan`, `daysUntil`, `answeredOn`, and `usePlan()` (`plan`, `setExamDate`, `setDailyGoal`). Stored under `aplus-core1-plan` as `{ examDate: "YYYY-MM-DD" | "", dailyGoal: number }`; `examDate` must be a real date or it clears to `""`, and `dailyGoal` must be an integer from 1 to 200 or it falls back to 20.
- **Home UI** — the "Exam plan" section sits between the mode cards and "Progress by domain": a native date input with a live countdown (`No date set`, `N day(s) to go`, `Exam is today!`, `N days ago`) and a daily-goal select with `answeredToday/dailyGoal` text and a progress bar capped at 100%.
- **Today's count** — `answeredOn(history, day)` sums `correct + wrong + skipped` across history entries whose local calendar date matches today. Since it reads saved history, a round finished during the current Home visit appears after the next Home mount/reload (same as the streak chip).
- **Tests** — `test/plan.test.js` covers date validation, goal bounds, day math across month/year/leap boundaries, per-day history aggregation, store setters and malformed storage.

## Fun + polish

- **Daily streak** — Home shows a small `🔥 N-day streak` chip (plus `best N` when your record is higher); a fresh day shows `🌱 Finish a round or exam to start a streak`. Finishing a round early with at least one answer counts, and any submitted mock exam counts; quitting a drill with zero answers does not.
- **Combos** — `useDrill` tracks consecutive correct answers (`combo`) and the round's best run (`bestCombo`, included in the round summary). DrillView shows `🔥 N in a row` from 2 upward; a wrong or skipped answer resets it.
- **Confetti** — `src/components/ConfettiBurst.vue` drops a lightweight burst of CSS confetti (no dependencies) at a 5-in-a-row milestone, on a perfect round in the summary, and on a passed mock exam. It renders nothing when `prefers-reduced-motion: reduce` is set.
- **Streak rules** — `dayKey`, `daysBetween`, `nextStreak`, and `activeStreak` in `src/game/streak.js` are pure and covered by `test/streak.test.js` (same-day idempotence, consecutive days, gaps, DST-safe day math, malformed storage, best-run retention).
- **Accessibility** — every interactive control gets a visible 3px burgundy accent `:focus-visible` ring from the global rule in `src/style.css`; domain progress bars on Home and exam results, and weak-spot bars in Progress & history, expose `role="progressbar"` with `aria-valuemin/max/now` and descriptive labels. Decorative inner bars and icons stay `aria-hidden="true"`. Segmented controls (`SegmentedControl.vue`) follow the WAI-ARIA radio group pattern: only the checked option is a tab stop (roving `tabindex`), and Left/Right/Up/Down arrows (wrapping) plus Home/End move selection and focus.
- **Theme (dark burgundy, dark mode only)** — the app uses a dark wine-black palette with a burgundy accent, defined as solid hex tokens in the single `:root` block in `src/style.css`: deep surfaces `--bg #0e080a`, `--card #1f1418`, `--card-2 #291920`, `--fill #2f1c23`, `--line #4a2d38`; light text `--ink #f7edee`, `--ink-2 #d6c2c7`, `--ink-3 #ab949b`; burgundy accent `--accent #d97086` with `--on-accent #1f0a11`; tile colors `--indigo #a5547e` and `--teal #4a8a80`; dark-mode status colors `--good #58cc86` / `--on-good #06170d`, `--bad #ff7a7a` / `--on-bad #2a0808`, `--warn #f0a35c` / `--on-warn #2a1505`; and burgundy controls `--segment #633047`, `--switch #b23a56`. `:root` declares `color-scheme: dark`; there is no light token block and no `prefers-color-scheme` switch. `index.html` has `theme-color` `#0e080a`, `color-scheme` meta `dark`, and a black iOS status bar. Home mode tiles use off-white, warm gray, burgundy, and plum token backgrounds with `text-bg` icons; confetti uses a burgundy/wine/gold palette. **Native form controls are themed too** so desktop browsers never fall back to default chrome: every `<select>` uses `appearance: none` with a token-colored chevron (`background-image` data-URI in ink-2) and right padding, dropdown rows (`select option` / `optgroup`) get `background-color: var(--card)` + `color: var(--ink)` (the checked option uses `var(--segment)`) so option lists are never light-on-white or default grey, and `input[type="date"]` uses `color-scheme: dark`. On phones the "Jump to a diagram" / "Jump to a lesson" pickers stack the label above a full-width select (`sm:` turns them back into one row) so long diagram/lesson names never clip. `test/theme.test.js` asserts these rules exist. PWA chrome matches: manifest `theme_color`/`background_color` are `#0e080a` and the regenerated `icon.svg`/PNG icons use a burgundy gradient (`#a31d3f` → `#5e0d22`).
- **Automated contrast checks** — `test/theme.test.js` parses the `:root` tokens from `style.css` and computes WCAG 2.x contrast ratios: all text pairs (`ink` on bg/card/card-2/fill/segment; `ink-2` on bg/card/card-2/fill; `ink-3` on bg/card/card-2/fill; `accent` on bg/card/card-2/fill; `on-accent` on `accent`; `good`/`on-good`; `bad`/`on-bad`; `warn`/`on-warn`; `good`/`bad`/`warn` on bg/card) must be ≥ 4.5:1; tile/icon pairs (`bg` on `ink`, `ink-2`, `ink-3`, `accent`, `indigo`, `teal`) must be ≥ 3:1. It also asserts the stylesheet is dark-only (no `prefers-color-scheme` switch), surfaces are dark with light ink and a burgundy accent, no leftover light-theme or iOS blue tokens remain, `index.html` has one dark `theme-color` and `color-scheme` `dark`, the manifest colors match `--bg`, and the icon/confetti use the burgundy palette. Current minimum text contrast: **5.04:1** (`accent` on `fill`); the lowest tile/icon pair is **3.94:1** (`bg` on `indigo`).

Storage failures (for example private browsing) are caught and ignored; the current visit still works.

## Testing and CI

```sh
npm test
```

Tests use the built-in `node --test` runner. No test framework is installed.

`.github/workflows/ci.yml` runs on pushes to `main` and pull requests: `npm ci`, `npm run lint`, `npm run validate`, `npm test`, `npm run build` on Node 22.

## Deployment

Deployed on Vercel using `vercel.json` (Vite framework preset, `dist` output). `sw.js` is served with `Cache-Control: no-cache` so service worker updates are picked up. The PWA uses `vite-plugin-pwa` with `registerType: "autoUpdate"` and registers the worker manually (`injectRegister: false`, `registerSW()` in `src/install.js`), so the Workbox options `skipWaiting: true` and `clientsClaim: true` are set explicitly in `vite.config.js` — without them a new service worker waits until every tab closes and old tabs keep running old HTML/hashed assets after a deploy. With them, the new worker activates immediately, claims the page, cleans old caches (`cleanupOutdatedCaches`), and the auto-update listener reloads the page once onto the new version. Icons are generated by `scripts/make-icons.mjs` with `sharp`.
