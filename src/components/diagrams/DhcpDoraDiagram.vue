<template>
  <svg viewBox="0 0 420 504" class="diagram-svg block h-auto w-full font-sans" aria-hidden="true">
    <defs>
      <marker
        id="dora-c2s"
        viewBox="0 0 10 10"
        refX="7"
        refY="5"
        markerWidth="8"
        markerHeight="8"
        orient="auto"
      >
        <path d="M0 0 10 5 0 10Z" fill="var(--accent)" />
      </marker>
      <marker
        id="dora-s2c"
        viewBox="0 0 10 10"
        refX="7"
        refY="5"
        markerWidth="8"
        markerHeight="8"
        orient="auto"
      >
        <path d="M0 0 10 5 0 10Z" fill="var(--teal)" />
      </marker>
    </defs>

    <!-- participants -->
    <rect
      x="26"
      y="12"
      width="124"
      height="50"
      rx="12"
      fill="var(--card-2)"
      stroke="var(--line)"
      stroke-width="1.8"
    />
    <text
      x="88"
      y="35"
      text-anchor="middle"
      font-size="14"
      font-weight="700"
      letter-spacing="0.8"
      fill="var(--ink)"
    >
      CLIENT
    </text>
    <text x="88" y="51" text-anchor="middle" font-size="10.5" fill="var(--ink-2)">your device</text>
    <rect
      x="264"
      y="12"
      width="136"
      height="50"
      rx="12"
      fill="var(--card-2)"
      stroke="var(--line)"
      stroke-width="1.8"
    />
    <text
      x="332"
      y="35"
      text-anchor="middle"
      font-size="14"
      font-weight="700"
      letter-spacing="0.8"
      fill="var(--ink)"
    >
      DHCP SERVER
    </text>
    <text x="332" y="51" text-anchor="middle" font-size="10.5" fill="var(--ink-2)">router or server</text>

    <!-- lifelines -->
    <g stroke="var(--line)" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round">
      <line x1="88" y1="66" x2="88" y2="404" />
      <line x1="332" y1="66" x2="332" y2="404" />
    </g>

    <!-- D · DISCOVER -->
    <line
      x1="100"
      y1="126"
      x2="318"
      y2="126"
      stroke="var(--accent)"
      stroke-width="3"
      stroke-linecap="round"
      marker-end="url(#dora-c2s)"
    />
    <rect x="152" y="96" width="116" height="26" rx="13" fill="var(--accent)" />
    <text
      x="210"
      y="114"
      text-anchor="middle"
      font-size="12.5"
      font-weight="700"
      letter-spacing="0.4"
      fill="var(--on-accent)"
    >
      D · DISCOVER
    </text>
    <text x="210" y="144" text-anchor="middle" font-size="12" fill="var(--ink-2)">
      “Anyone out there? I need an IP address!” (broadcast)
    </text>

    <!-- O · OFFER -->
    <line
      x1="319"
      y1="208"
      x2="102"
      y2="208"
      stroke="var(--teal)"
      stroke-width="3"
      stroke-linecap="round"
      marker-end="url(#dora-s2c)"
    />
    <rect x="161" y="178" width="98" height="26" rx="13" fill="var(--teal)" />
    <text
      x="210"
      y="196"
      text-anchor="middle"
      font-size="12.5"
      font-weight="700"
      letter-spacing="0.4"
      fill="var(--on-accent)"
    >
      O · OFFER
    </text>
    <text x="210" y="226" text-anchor="middle" font-size="12" fill="var(--ink-2)">
      “Here's an address I can lease you.”
    </text>

    <!-- R · REQUEST -->
    <line
      x1="100"
      y1="290"
      x2="318"
      y2="290"
      stroke="var(--accent)"
      stroke-width="3"
      stroke-linecap="round"
      marker-end="url(#dora-c2s)"
    />
    <rect x="151" y="260" width="118" height="26" rx="13" fill="var(--accent)" />
    <text
      x="210"
      y="278"
      text-anchor="middle"
      font-size="12.5"
      font-weight="700"
      letter-spacing="0.4"
      fill="var(--on-accent)"
    >
      R · REQUEST
    </text>
    <text x="210" y="308" text-anchor="middle" font-size="12" fill="var(--ink-2)">
      “I'll take that one, please.”
    </text>

    <!-- A · ACKNOWLEDGE -->
    <line
      x1="319"
      y1="372"
      x2="102"
      y2="372"
      stroke="var(--teal)"
      stroke-width="3"
      stroke-linecap="round"
      marker-end="url(#dora-s2c)"
    />
    <rect x="132" y="342" width="156" height="26" rx="13" fill="var(--teal)" />
    <text
      x="210"
      y="360"
      text-anchor="middle"
      font-size="12.5"
      font-weight="700"
      letter-spacing="0.4"
      fill="var(--on-accent)"
    >
      A · ACKNOWLEDGE
    </text>
    <text x="210" y="390" text-anchor="middle" font-size="12" fill="var(--ink-2)">
      “It's yours — lease accepted.”
    </text>

    <!-- note -->
    <rect
      x="26"
      y="414"
      width="368"
      height="74"
      rx="14"
      fill="var(--card-2)"
      stroke="var(--line)"
      stroke-width="1.8"
    />
    <text x="210" y="440" text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--ink)">
      DORA = Discover · Offer · Request · Acknowledge
    </text>
    <text x="210" y="460" text-anchor="middle" font-size="11.5" fill="var(--ink-2)">
      DHCP runs over UDP — server port 67, client port 68.
    </text>
    <text x="210" y="476" text-anchor="middle" font-size="11.5" fill="var(--ink-2)">
      No DHCP server? It falls back to APIPA (169.254.x.x).
    </text>
  </svg>
</template>
