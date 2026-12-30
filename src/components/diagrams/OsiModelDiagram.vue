<script setup>
// Top row is Layer 7 (what the user sees); bottom row is Layer 1 (the wire).
// Mnemonic chips show the top-down initial (A P S T N D P) = All People Seem To Need Data Processing;
// read bottom-up they spell P D N T S P A = Please Do Not Throw Sausage Pizza Away.
const LAYERS = [
  { number: 7, name: "Application", detail: "HTTP, DNS, SMTP, FTP · data", letter: "A", word: "Away" },
  { number: 6, name: "Presentation", detail: "Encryption, JPEG, GIF · data", letter: "P", word: "Pizza" },
  { number: 5, name: "Session", detail: "Logins, sessions, RPC · data", letter: "S", word: "Sausage" },
  { number: 4, name: "Transport", detail: "TCP, UDP, ports · segments", letter: "T", word: "Throw" },
  { number: 3, name: "Network", detail: "IP, ICMP, routers · packets", letter: "N", word: "Not" },
  { number: 2, name: "Data Link", detail: "Ethernet, MAC, switches · frames", letter: "D", word: "Do" },
  { number: 1, name: "Physical", detail: "Cables, hubs, signals · bits", letter: "P", word: "Please" },
].map((layer, index) => ({ ...layer, y: 108 + index * 68 }))

const BOTTOM_UP = [
  ["P", "lease"],
  ["D", "o"],
  ["N", "ot"],
  ["T", "hrow"],
  ["S", "ausage"],
  ["P", "izza"],
  ["A", "way"],
]
const TOP_DOWN = [
  ["A", "ll"],
  ["P", "eople"],
  ["S", "eem"],
  ["T", "o"],
  ["N", "eed"],
  ["D", "ata"],
  ["P", "rocessing"],
]
</script>

<template>
  <svg viewBox="0 0 420 590" class="diagram-svg block h-auto w-full font-sans" aria-hidden="true">
    <!-- mnemonics -->
    <rect
      x="8"
      y="6"
      width="404"
      height="92"
      rx="16"
      fill="var(--card-2)"
      stroke="var(--line)"
      stroke-width="1.8"
    />
    <text x="24" y="27" font-size="10.5" font-weight="700" letter-spacing="1.2" fill="var(--ink-2)">
      BOTTOM-UP · LAYER 1 → 7
    </text>
    <!-- prettier-ignore -->
    <text x="24" y="52" font-size="16.5" font-weight="600" fill="var(--ink)"><tspan v-for="(part, index) in BOTTOM_UP" :key="part[1]"><tspan font-weight="800" fill="var(--accent)">{{ part[0] }}</tspan><tspan>{{ part[1] + (index < BOTTOM_UP.length - 1 ? " " : "") }}</tspan></tspan></text>
    <!-- prettier-ignore -->
    <text x="24" y="82" font-size="12.5" font-weight="600" fill="var(--ink-2)"><tspan>Top-down 7 → 1: </tspan><tspan v-for="(part, index) in TOP_DOWN" :key="part[1]"><tspan font-weight="800" fill="var(--accent)">{{ part[0] }}</tspan><tspan>{{ part[1] + (index < TOP_DOWN.length - 1 ? " " : "") }}</tspan></tspan></text>

    <!-- layers, layer 7 at the top -->
    <g v-for="layer in LAYERS" :key="layer.number">
      <rect
        x="8"
        :y="layer.y"
        width="404"
        height="62"
        rx="12"
        :fill="layer.number % 2 === 0 ? 'var(--fill)' : 'var(--card-2)'"
        stroke="var(--line)"
        stroke-width="1.6"
      />
      <text
        x="34"
        :y="layer.y + 39"
        text-anchor="middle"
        font-size="24"
        font-weight="800"
        fill="var(--accent)"
      >
        {{ layer.number }}
      </text>
      <line x1="58" :y1="layer.y + 12" x2="58" :y2="layer.y + 50" stroke="var(--line)" stroke-width="1.6" />
      <text x="72" :y="layer.y + 27" font-size="15.5" font-weight="700" fill="var(--ink)">
        {{ layer.name }}
      </text>
      <text x="72" :y="layer.y + 46" font-size="11.3" fill="var(--ink-2)">{{ layer.detail }}</text>
      <rect
        x="286"
        :y="layer.y + 12"
        width="112"
        height="38"
        rx="19"
        fill="var(--card)"
        stroke="var(--accent)"
        stroke-width="1.5"
      />
      <!-- prettier-ignore -->
      <text x="342" :y="layer.y + 36" text-anchor="middle" font-size="12.5"><tspan font-size="15" font-weight="800" fill="var(--accent)">{{ layer.letter }}</tspan><tspan fill="var(--ink-3)"> · </tspan><tspan font-weight="600" fill="var(--ink)">{{ layer.word }}</tspan></text>
    </g>
  </svg>
</template>
