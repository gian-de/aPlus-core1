<script setup>
import { useMediaQuery } from "@vueuse/core"

// Wide layout mirrors the classic left-to-right "one request, one journey" picture; the compact
// layout stacks the same stages top-to-bottom so it stays readable on a phone.
const wide = useMediaQuery("(min-width: 640px)")

function pillWidth(label, font) {
  return Math.round(label.length * font * 0.62 + 22)
}

// ---------- wide layout (viewBox 1000 x 512) ----------
const WIDE_TAGS = [
  { cx: 76, solid: true, tags: ["IP", "DNS", "PORTS"] },
  { cx: 206, solid: true, tags: ["MAC", "ARP", "NAT", "PUBLIC/PRIVATE"] },
  { cx: 350, solid: true, tags: ["ROUTING", "TCP", "HANDSHAKE"] },
  { cx: 472, solid: true, tags: ["FIREWALL", "SUBNETS"] },
  { cx: 596, solid: false, tags: ["LOAD BALANCER", "TLS"] },
  { cx: 734, solid: false, tags: ["REVERSE PROXY", "HTTP"] },
  { cx: 878, solid: false, tags: ["DHCP", "WEBSOCKETS", "UDP", "OSI"] },
]

const widePills = []
for (const column of WIDE_TAGS) {
  column.tags.forEach((label, index) => {
    const h = 25
    const w = pillWidth(label, 13)
    widePills.push({ label, x: column.cx - w / 2, y: 248 + index * (h + 7), w, h, solid: column.solid })
  })
}

// ---------- compact layout (viewBox 420 x 870) ----------
const COMPACT_HOME = [
  {
    cx: 108,
    label: "PHONE",
    icon: "rj-phone",
    scale: 0.7,
    cy: 116,
    solid: true,
    tags: ["IP", "DNS", "PORTS"],
  },
  {
    cx: 304,
    label: "HOME ROUTER",
    icon: "rj-router",
    scale: 0.8,
    cy: 116,
    solid: true,
    tags: ["MAC", "ARP", "NAT", "PUBLIC/PRIVATE"],
  },
]

const compactHomePills = []
for (const column of COMPACT_HOME) {
  column.tags.forEach((label, index) => {
    const h = 24
    const w = pillWidth(label, 12.5)
    compactHomePills.push({
      label,
      x: column.cx - w / 2,
      y: 176 + index * (h + 6),
      w,
      h,
      solid: column.solid,
    })
  })
}

const COMPACT_INTERNET = ["ROUTING", "TCP", "HANDSHAKE"]
const compactInternetPills = []
{
  const h = 23
  const gap = 6
  const widths = COMPACT_INTERNET.map((label) => pillWidth(label, 11.5))
  let x = (420 - (widths.reduce((sum, w) => sum + w, 0) + gap * (widths.length - 1))) / 2
  COMPACT_INTERNET.forEach((label, index) => {
    compactInternetPills.push({ label, x, y: 440, w: widths[index], h, solid: true })
    x += widths[index] + gap
  })
}

const COMPACT_CLOUD = [
  { name: "FIREWALL", icon: "rj-firewall", scale: 0.5, half: 26, solid: true, tags: ["FIREWALL", "SUBNETS"] },
  {
    name: "LOAD BALANCER",
    icon: "rj-lb",
    scale: 0.6,
    half: 14.4,
    solid: false,
    tags: ["LOAD BALANCER", "TLS"],
  },
  {
    name: "REVERSE PROXY",
    icon: "rj-proxy",
    scale: 0.55,
    half: 22,
    solid: false,
    tags: ["REVERSE PROXY", "HTTP"],
  },
  {
    name: "APP SERVERS",
    icon: "rj-servers",
    scale: 0.46,
    half: 29.4,
    solid: false,
    tags: ["DHCP", "WEBSOCKETS", "UDP", "OSI"],
  },
]

const compactCloud = COMPACT_CLOUD.map((row, index) => {
  const y = 534 + index * 62
  const pills = []
  let x = 96
  for (const label of row.tags) {
    const w = pillWidth(label, 11)
    pills.push({ label, x, y: y + 34, w, h: 22, solid: row.solid })
    x += w + 6
  }
  return { ...row, y, pills }
})

// Small down-arrows sit in the gaps between consecutive cloud stages, clear of the icons.
const cloudArrows = compactCloud.slice(0, -1).map((row, index) => {
  const next = compactCloud[index + 1]
  return { key: row.name, y1: row.y + 30 + row.half + 3, y2: next.y + 30 - next.half - 3 }
})

// Brick wall for the firewall icon: eight staggered rows clipped to the wall's rounded outline.
const brickRows = []
for (let row = 0; row < 8; row += 1) {
  const y = -52 + row * 13
  const offset = row % 2 === 0 ? -40 : -49.5
  for (let col = 0; col < 6; col += 1) {
    brickRows.push({ key: `${row}-${col}`, x: offset + col * 19, y })
  }
}
const serverBars = [0, 1, 2, 3, 4, 5].map((index) => ({
  y: -56 + index * 19,
  led: index % 3 === 0 ? "var(--accent)" : "var(--good)",
}))
const proxySlots = [-26, -12, 2, 16]
</script>

<template>
  <!-- ============================ WIDE (>= 640px) ============================ -->
  <svg
    v-if="wide"
    viewBox="0 0 1000 512"
    class="diagram-svg block h-auto w-full font-sans"
    aria-hidden="true"
    data-variant="wide"
  >
    <defs>
      <marker
        id="rj-arrow"
        viewBox="0 0 10 10"
        refX="7"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto"
      >
        <path d="M0 0 10 5 0 10Z" fill="var(--ink-3)" />
      </marker>
      <marker
        id="rj-arrow-back"
        viewBox="0 0 10 10"
        refX="7"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto"
      >
        <path d="M0 0 10 5 0 10Z" fill="var(--accent)" />
      </marker>
      <clipPath id="rj-wall-clip"><rect x="-34" y="-52" width="68" height="104" rx="5" /></clipPath>

      <g id="rj-phone">
        <rect
          x="-30"
          y="-58"
          width="60"
          height="116"
          rx="11"
          fill="var(--fill)"
          stroke="var(--ink-2)"
          stroke-width="2.5"
        />
        <rect x="-24" y="-48" width="48" height="86" rx="5" fill="var(--card)" />
        <path
          d="M-15 20 L-5 4 L8 12 L15 -12"
          fill="none"
          stroke="var(--accent)"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle cx="15" cy="-14" r="4" fill="var(--accent)" />
        <rect x="-16" y="23" width="32" height="9" rx="4.5" fill="var(--accent)" />
        <line x1="-8" y1="48" x2="8" y2="48" stroke="var(--ink-3)" stroke-width="3" stroke-linecap="round" />
        <line
          x1="-6"
          y1="-52"
          x2="6"
          y2="-52"
          stroke="var(--ink-3)"
          stroke-width="2.5"
          stroke-linecap="round"
        />
      </g>

      <g id="rj-router">
        <path
          d="M-27 -4 L-35 -32 M27 -4 L35 -32"
          fill="none"
          stroke="var(--ink-2)"
          stroke-width="3.5"
          stroke-linecap="round"
        />
        <circle cx="-35" cy="-32" r="3.6" fill="var(--accent)" />
        <circle cx="35" cy="-32" r="3.6" fill="var(--accent)" />
        <path
          d="M-15 -12 A 19 19 0 0 1 15 -12"
          fill="none"
          stroke="var(--accent)"
          stroke-width="3"
          stroke-linecap="round"
        />
        <path
          d="M-8 -19 A 9 9 0 0 1 8 -19"
          fill="none"
          stroke="var(--accent)"
          stroke-width="3"
          stroke-linecap="round"
        />
        <rect
          x="-44"
          y="-4"
          width="88"
          height="40"
          rx="9"
          fill="var(--card-2)"
          stroke="var(--ink-2)"
          stroke-width="2.5"
        />
        <circle cx="-28" cy="16" r="3.2" fill="var(--accent)" />
        <circle cx="-17" cy="16" r="3.2" fill="var(--good)" />
        <circle cx="-6" cy="16" r="3.2" fill="var(--good)" />
        <rect x="6" y="12" width="28" height="8" rx="4" fill="var(--fill)" />
      </g>

      <g id="rj-internet">
        <path
          d="M-34 -20 V22 A 34 11 0 0 0 34 22 V-20 Z"
          fill="var(--card-2)"
          stroke="var(--ink-2)"
          stroke-width="2.5"
          stroke-linejoin="round"
        />
        <ellipse
          cx="0"
          cy="-20"
          rx="34"
          ry="11"
          fill="var(--fill)"
          stroke="var(--ink-2)"
          stroke-width="2.5"
        />
        <path d="M-14 -23 L-3 -23 V-28 L10 -20 L-3 -12 V-17 L-14 -17 Z" fill="var(--accent)" />
        <circle cx="-22" cy="12" r="2.6" fill="var(--good)" />
        <circle cx="-13" cy="12" r="2.6" fill="var(--accent)" />
      </g>

      <g id="rj-firewall">
        <g clip-path="url(#rj-wall-clip)">
          <rect
            v-for="brick in brickRows"
            :key="brick.key"
            :x="brick.x"
            :y="brick.y"
            width="17"
            height="11"
            rx="1.6"
            fill="var(--accent)"
          />
        </g>
      </g>

      <g id="rj-lb">
        <rect
          x="-44"
          y="-22"
          width="88"
          height="44"
          rx="8"
          fill="var(--card-2)"
          stroke="var(--ink-2)"
          stroke-width="2.5"
        />
        <rect x="-37" y="-15" width="74" height="30" rx="5" fill="var(--fill)" />
        <rect
          v-for="index in 8"
          :key="index"
          :x="-33 + (index - 1) * 6.4"
          y="-4"
          width="4.4"
          height="8"
          rx="1"
          fill="var(--accent)"
        />
        <circle cx="28" cy="-8" r="2.3" fill="var(--good)" />
        <circle cx="28" cy="0" r="2.3" fill="var(--good)" />
        <circle cx="28" cy="8" r="2.3" fill="var(--accent)" />
      </g>

      <g id="rj-proxy">
        <rect
          x="-34"
          y="-40"
          width="68"
          height="80"
          rx="10"
          fill="var(--card-2)"
          stroke="var(--ink-2)"
          stroke-width="2.5"
        />
        <rect
          v-for="y in proxySlots"
          :key="y"
          x="-25"
          :y="y"
          width="11"
          height="9"
          rx="2"
          fill="var(--fill)"
        />
        <g stroke="var(--ink-3)" stroke-width="3" stroke-linecap="round">
          <line x1="0" y1="-27" x2="23" y2="-27" />
          <line x1="0" y1="-14" x2="17" y2="-14" />
          <line x1="0" y1="-1" x2="23" y2="-1" />
          <line x1="0" y1="12" x2="14" y2="12" />
          <line x1="0" y1="25" x2="21" y2="25" />
        </g>
        <circle cx="-19" cy="30" r="2.6" fill="var(--good)" />
        <circle cx="-10" cy="30" r="2.6" fill="var(--accent)" />
      </g>

      <g id="rj-servers">
        <rect
          x="-38"
          y="-64"
          width="76"
          height="128"
          rx="10"
          fill="var(--fill)"
          stroke="var(--ink-2)"
          stroke-width="2.5"
        />
        <g v-for="bar in serverBars" :key="bar.y">
          <rect
            x="-30"
            :y="bar.y"
            width="60"
            height="14"
            rx="4"
            fill="var(--card-2)"
            stroke="var(--line)"
            stroke-width="1.4"
          />
          <circle cx="20" :cy="bar.y + 7" r="2.4" :fill="bar.led" />
          <line
            x1="-23"
            :y1="bar.y + 7"
            x2="4"
            :y2="bar.y + 7"
            stroke="var(--line)"
            stroke-width="2.4"
            stroke-linecap="round"
          />
        </g>
      </g>
    </defs>

    <!-- group boxes -->
    <rect
      x="12"
      y="20"
      width="288"
      height="388"
      rx="18"
      fill="none"
      stroke="var(--line)"
      stroke-width="1.8"
      stroke-dasharray="6 6"
    />
    <text x="30" y="46" font-size="12.5" font-weight="700" letter-spacing="1.4" fill="var(--ink-2)">
      HOME NETWORK
    </text>
    <rect
      x="420"
      y="20"
      width="566"
      height="388"
      rx="18"
      fill="none"
      stroke="var(--line)"
      stroke-width="1.8"
      stroke-dasharray="6 6"
    />
    <text x="438" y="46" font-size="12.5" font-weight="700" letter-spacing="1.4" fill="var(--ink-2)">
      CLOUD VPC
    </text>

    <!-- request path, left to right -->
    <g stroke="var(--ink-3)" stroke-width="2.6" stroke-linecap="round" marker-end="url(#rj-arrow)">
      <line x1="108" y1="154" x2="156" y2="154" />
      <line x1="252" y1="154" x2="310" y2="154" />
      <line x1="386" y1="154" x2="432" y2="154" />
      <line x1="508" y1="154" x2="546" y2="154" />
      <line x1="642" y1="154" x2="694" y2="154" />
      <line x1="770" y1="154" x2="834" y2="154" />
    </g>

    <!-- stage labels -->
    <g font-size="12.5" font-weight="700" letter-spacing="0.4" fill="var(--ink)" text-anchor="middle">
      <text x="76" y="76">PHONE</text>
      <text x="206" y="76">HOME ROUTER</text>
      <text x="350" y="76">INTERNET</text>
      <text x="472" y="76">FIREWALL</text>
      <text x="596" y="76">LOAD BALANCER</text>
      <text x="734" y="76">REVERSE PROXY</text>
      <text x="878" y="76">APP SERVERS</text>
    </g>

    <!-- icons -->
    <use href="#rj-phone" transform="translate(76 154)" />
    <use href="#rj-router" transform="translate(206 154)" />
    <use href="#rj-internet" transform="translate(350 154)" />
    <use href="#rj-firewall" transform="translate(472 154)" />
    <use href="#rj-lb" transform="translate(596 154)" />
    <use href="#rj-proxy" transform="translate(734 154)" />
    <use href="#rj-servers" transform="translate(878 154)" />

    <!-- what each hop handles -->
    <g v-for="pill in widePills" :key="pill.label">
      <rect
        :x="pill.x"
        :y="pill.y"
        :width="pill.w"
        :height="pill.h"
        rx="12.5"
        :fill="pill.solid ? 'var(--accent)' : 'none'"
        :stroke="pill.solid ? 'none' : 'var(--accent)'"
        stroke-width="1.6"
      />
      <text
        :x="pill.x + pill.w / 2"
        :y="pill.y + 17"
        text-anchor="middle"
        font-size="13"
        font-weight="700"
        letter-spacing="0.4"
        :fill="pill.solid ? 'var(--on-accent)' : 'var(--accent)'"
      >
        {{ pill.label }}
      </text>
    </g>

    <!-- response path, right to left -->
    <path
      d="M880 448 H112"
      fill="none"
      stroke="var(--accent)"
      stroke-width="2.4"
      stroke-dasharray="7 7"
      stroke-linecap="round"
      marker-end="url(#rj-arrow-back)"
    />
    <rect
      x="436"
      y="434"
      width="134"
      height="28"
      rx="14"
      fill="var(--card)"
      stroke="var(--accent)"
      stroke-width="1.8"
    />
    <text
      x="503"
      y="453"
      text-anchor="middle"
      font-size="13"
      font-weight="700"
      letter-spacing="0.8"
      fill="var(--accent)"
    >
      RESPONSE
    </text>
    <text x="500" y="490" text-anchor="middle" font-size="12.5" fill="var(--ink-2)">
      The reply travels back the same way, reversed: app servers → reverse proxy → load balancer → firewall →
      internet → router → phone
    </text>
  </svg>

  <!-- ============================ COMPACT (< 640px) ============================ -->
  <svg
    v-else
    viewBox="0 0 420 870"
    class="diagram-svg block h-auto w-full font-sans"
    aria-hidden="true"
    data-variant="compact"
  >
    <defs>
      <marker
        id="rjc-arrow"
        viewBox="0 0 10 10"
        refX="7"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto"
      >
        <path d="M0 0 10 5 0 10Z" fill="var(--ink-3)" />
      </marker>
      <clipPath id="rj-wall-clip"><rect x="-34" y="-52" width="68" height="104" rx="5" /></clipPath>
      <g id="rj-phone">
        <rect
          x="-30"
          y="-58"
          width="60"
          height="116"
          rx="11"
          fill="var(--fill)"
          stroke="var(--ink-2)"
          stroke-width="2.5"
        />
        <rect x="-24" y="-48" width="48" height="86" rx="5" fill="var(--card)" />
        <path
          d="M-15 20 L-5 4 L8 12 L15 -12"
          fill="none"
          stroke="var(--accent)"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle cx="15" cy="-14" r="4" fill="var(--accent)" />
        <rect x="-16" y="23" width="32" height="9" rx="4.5" fill="var(--accent)" />
        <line x1="-8" y1="48" x2="8" y2="48" stroke="var(--ink-3)" stroke-width="3" stroke-linecap="round" />
        <line
          x1="-6"
          y1="-52"
          x2="6"
          y2="-52"
          stroke="var(--ink-3)"
          stroke-width="2.5"
          stroke-linecap="round"
        />
      </g>
      <g id="rj-router">
        <path
          d="M-27 -4 L-35 -32 M27 -4 L35 -32"
          fill="none"
          stroke="var(--ink-2)"
          stroke-width="3.5"
          stroke-linecap="round"
        />
        <circle cx="-35" cy="-32" r="3.6" fill="var(--accent)" />
        <circle cx="35" cy="-32" r="3.6" fill="var(--accent)" />
        <path
          d="M-15 -12 A 19 19 0 0 1 15 -12"
          fill="none"
          stroke="var(--accent)"
          stroke-width="3"
          stroke-linecap="round"
        />
        <path
          d="M-8 -19 A 9 9 0 0 1 8 -19"
          fill="none"
          stroke="var(--accent)"
          stroke-width="3"
          stroke-linecap="round"
        />
        <rect
          x="-44"
          y="-4"
          width="88"
          height="40"
          rx="9"
          fill="var(--card-2)"
          stroke="var(--ink-2)"
          stroke-width="2.5"
        />
        <circle cx="-28" cy="16" r="3.2" fill="var(--accent)" />
        <circle cx="-17" cy="16" r="3.2" fill="var(--good)" />
        <circle cx="-6" cy="16" r="3.2" fill="var(--good)" />
        <rect x="6" y="12" width="28" height="8" rx="4" fill="var(--fill)" />
      </g>
      <g id="rj-internet">
        <path
          d="M-34 -20 V22 A 34 11 0 0 0 34 22 V-20 Z"
          fill="var(--card-2)"
          stroke="var(--ink-2)"
          stroke-width="2.5"
          stroke-linejoin="round"
        />
        <ellipse
          cx="0"
          cy="-20"
          rx="34"
          ry="11"
          fill="var(--fill)"
          stroke="var(--ink-2)"
          stroke-width="2.5"
        />
        <path d="M-14 -23 L-3 -23 V-28 L10 -20 L-3 -12 V-17 L-14 -17 Z" fill="var(--accent)" />
        <circle cx="-22" cy="12" r="2.6" fill="var(--good)" />
        <circle cx="-13" cy="12" r="2.6" fill="var(--accent)" />
      </g>
      <g id="rj-firewall">
        <g clip-path="url(#rj-wall-clip)">
          <rect
            v-for="brick in brickRows"
            :key="brick.key"
            :x="brick.x"
            :y="brick.y"
            width="17"
            height="11"
            rx="1.6"
            fill="var(--accent)"
          />
        </g>
      </g>
      <g id="rj-lb">
        <rect
          x="-44"
          y="-22"
          width="88"
          height="44"
          rx="8"
          fill="var(--card-2)"
          stroke="var(--ink-2)"
          stroke-width="2.5"
        />
        <rect x="-37" y="-15" width="74" height="30" rx="5" fill="var(--fill)" />
        <rect
          v-for="index in 8"
          :key="index"
          :x="-33 + (index - 1) * 6.4"
          y="-4"
          width="4.4"
          height="8"
          rx="1"
          fill="var(--accent)"
        />
        <circle cx="28" cy="-8" r="2.3" fill="var(--good)" />
        <circle cx="28" cy="0" r="2.3" fill="var(--good)" />
        <circle cx="28" cy="8" r="2.3" fill="var(--accent)" />
      </g>
      <g id="rj-proxy">
        <rect
          x="-34"
          y="-40"
          width="68"
          height="80"
          rx="10"
          fill="var(--card-2)"
          stroke="var(--ink-2)"
          stroke-width="2.5"
        />
        <rect
          v-for="y in proxySlots"
          :key="y"
          x="-25"
          :y="y"
          width="11"
          height="9"
          rx="2"
          fill="var(--fill)"
        />
        <g stroke="var(--ink-3)" stroke-width="3" stroke-linecap="round">
          <line x1="0" y1="-27" x2="23" y2="-27" />
          <line x1="0" y1="-14" x2="17" y2="-14" />
          <line x1="0" y1="-1" x2="23" y2="-1" />
          <line x1="0" y1="12" x2="14" y2="12" />
          <line x1="0" y1="25" x2="21" y2="25" />
        </g>
        <circle cx="-19" cy="30" r="2.6" fill="var(--good)" />
        <circle cx="-10" cy="30" r="2.6" fill="var(--accent)" />
      </g>
      <g id="rj-servers">
        <rect
          x="-38"
          y="-64"
          width="76"
          height="128"
          rx="10"
          fill="var(--fill)"
          stroke="var(--ink-2)"
          stroke-width="2.5"
        />
        <g v-for="bar in serverBars" :key="bar.y">
          <rect
            x="-30"
            :y="bar.y"
            width="60"
            height="14"
            rx="4"
            fill="var(--card-2)"
            stroke="var(--line)"
            stroke-width="1.4"
          />
          <circle cx="20" :cy="bar.y + 7" r="2.4" :fill="bar.led" />
          <line
            x1="-23"
            :y1="bar.y + 7"
            x2="4"
            :y2="bar.y + 7"
            stroke="var(--line)"
            stroke-width="2.4"
            stroke-linecap="round"
          />
        </g>
      </g>
    </defs>

    <!-- HOME NETWORK -->
    <rect
      x="8"
      y="8"
      width="404"
      height="314"
      rx="18"
      fill="none"
      stroke="var(--line)"
      stroke-width="1.8"
      stroke-dasharray="6 6"
    />
    <text x="24" y="33" font-size="12" font-weight="700" letter-spacing="1.3" fill="var(--ink-2)">
      HOME NETWORK
    </text>
    <text
      v-for="col in COMPACT_HOME"
      :key="col.label"
      :x="col.cx"
      y="60"
      text-anchor="middle"
      font-size="13"
      font-weight="700"
      letter-spacing="0.7"
      fill="var(--ink)"
    >
      {{ col.label }}
    </text>
    <line
      x1="150"
      y1="118"
      x2="242"
      y2="118"
      stroke="var(--ink-3)"
      stroke-width="2.6"
      stroke-linecap="round"
      marker-end="url(#rjc-arrow)"
    />
    <g
      v-for="col in COMPACT_HOME"
      :key="col.icon"
      :transform="`translate(${col.cx} ${col.cy}) scale(${col.scale})`"
    >
      <use :href="`#${col.icon}`" />
    </g>
    <g v-for="pill in compactHomePills" :key="pill.label">
      <rect
        :x="pill.x"
        :y="pill.y"
        :width="pill.w"
        :height="pill.h"
        rx="12"
        :fill="pill.solid ? 'var(--accent)' : 'none'"
        :stroke="pill.solid ? 'none' : 'var(--accent)'"
        stroke-width="1.6"
      />
      <text
        :x="pill.x + pill.w / 2"
        :y="pill.y + 16.5"
        text-anchor="middle"
        font-size="12.5"
        font-weight="700"
        letter-spacing="0.3"
        :fill="pill.solid ? 'var(--on-accent)' : 'var(--accent)'"
      >
        {{ pill.label }}
      </text>
    </g>

    <!-- INTERNET -->
    <line
      x1="210"
      y1="326"
      x2="210"
      y2="348"
      stroke="var(--ink-3)"
      stroke-width="2.6"
      stroke-linecap="round"
      marker-end="url(#rjc-arrow)"
    />
    <text
      x="210"
      y="372"
      text-anchor="middle"
      font-size="13"
      font-weight="700"
      letter-spacing="0.7"
      fill="var(--ink)"
    >
      INTERNET
    </text>
    <use href="#rj-internet" transform="translate(210 404) scale(0.78)" />
    <g v-for="pill in compactInternetPills" :key="pill.label">
      <rect :x="pill.x" :y="pill.y" :width="pill.w" :height="pill.h" rx="11.5" fill="var(--accent)" />
      <text
        :x="pill.x + pill.w / 2"
        :y="pill.y + 15.6"
        text-anchor="middle"
        font-size="11.5"
        font-weight="700"
        letter-spacing="0.3"
        fill="var(--on-accent)"
      >
        {{ pill.label }}
      </text>
    </g>

    <!-- CLOUD VPC -->
    <line
      x1="210"
      y1="470"
      x2="210"
      y2="490"
      stroke="var(--ink-3)"
      stroke-width="2.6"
      stroke-linecap="round"
      marker-end="url(#rjc-arrow)"
    />
    <rect
      x="8"
      y="498"
      width="404"
      height="292"
      rx="18"
      fill="none"
      stroke="var(--line)"
      stroke-width="1.8"
      stroke-dasharray="6 6"
    />
    <text x="24" y="522" font-size="12" font-weight="700" letter-spacing="1.3" fill="var(--ink-2)">
      CLOUD VPC
    </text>
    <line
      v-for="arrow in cloudArrows"
      :key="arrow.key"
      x1="52"
      :y1="arrow.y1"
      x2="52"
      :y2="arrow.y2"
      stroke="var(--ink-3)"
      stroke-width="2.4"
      stroke-linecap="round"
      marker-end="url(#rjc-arrow)"
    />
    <g v-for="row in compactCloud" :key="row.name">
      <g :transform="`translate(52 ${row.y + 30}) scale(${row.scale})`">
        <use :href="`#${row.icon}`" />
      </g>
      <text x="96" :y="row.y + 24" font-size="13" font-weight="700" letter-spacing="0.5" fill="var(--ink)">
        {{ row.name }}
      </text>
      <g v-for="pill in row.pills" :key="pill.label">
        <rect
          :x="pill.x"
          :y="pill.y"
          :width="pill.w"
          :height="pill.h"
          rx="11"
          :fill="pill.solid ? 'var(--accent)' : 'none'"
          :stroke="pill.solid ? 'none' : 'var(--accent)'"
          stroke-width="1.5"
        />
        <text
          :x="pill.x + pill.w / 2"
          :y="pill.y + 15"
          text-anchor="middle"
          font-size="11"
          font-weight="700"
          letter-spacing="0.2"
          :fill="pill.solid ? 'var(--on-accent)' : 'var(--accent)'"
        >
          {{ pill.label }}
        </text>
      </g>
    </g>

    <!-- response -->
    <rect
      x="8"
      y="804"
      width="404"
      height="58"
      rx="14"
      fill="none"
      stroke="var(--accent)"
      stroke-width="1.8"
      stroke-dasharray="6 5"
    />
    <text
      x="210"
      y="827"
      text-anchor="middle"
      font-size="13"
      font-weight="700"
      letter-spacing="0.5"
      fill="var(--accent)"
    >
      RESPONSE — back the same way, reversed
    </text>
    <text x="210" y="847" text-anchor="middle" font-size="11.5" fill="var(--ink-2)">
      servers → reverse proxy → LB → firewall → internet → router → phone
    </text>
  </svg>
</template>
