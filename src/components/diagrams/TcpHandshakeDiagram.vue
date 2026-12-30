<template>
  <svg viewBox="0 0 420 462" class="diagram-svg block h-auto w-full font-sans" aria-hidden="true">
    <defs>
      <marker
        id="tcp-c2s"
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
        id="tcp-s2c"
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
      x="28"
      y="14"
      width="122"
      height="50"
      rx="12"
      fill="var(--card-2)"
      stroke="var(--line)"
      stroke-width="1.8"
    />
    <text
      x="89"
      y="37"
      text-anchor="middle"
      font-size="14"
      font-weight="700"
      letter-spacing="0.8"
      fill="var(--ink)"
    >
      CLIENT
    </text>
    <text x="89" y="53" text-anchor="middle" font-size="10.5" fill="var(--ink-2)">your phone / PC</text>
    <rect
      x="270"
      y="14"
      width="122"
      height="50"
      rx="12"
      fill="var(--card-2)"
      stroke="var(--line)"
      stroke-width="1.8"
    />
    <text
      x="331"
      y="37"
      text-anchor="middle"
      font-size="14"
      font-weight="700"
      letter-spacing="0.8"
      fill="var(--ink)"
    >
      SERVER
    </text>
    <text x="331" y="53" text-anchor="middle" font-size="10.5" fill="var(--ink-2)">web server</text>

    <!-- lifelines -->
    <g stroke="var(--line)" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round">
      <line x1="89" y1="68" x2="89" y2="368" />
      <line x1="331" y1="68" x2="331" y2="368" />
    </g>

    <!-- 1 · SYN -->
    <line
      x1="101"
      y1="132"
      x2="318"
      y2="132"
      stroke="var(--accent)"
      stroke-width="3"
      stroke-linecap="round"
      marker-end="url(#tcp-c2s)"
    />
    <rect x="166" y="104" width="88" height="26" rx="13" fill="var(--accent)" />
    <text
      x="210"
      y="122"
      text-anchor="middle"
      font-size="12.5"
      font-weight="700"
      letter-spacing="0.4"
      fill="var(--on-accent)"
    >
      1 · SYN
    </text>
    <text x="210" y="152" text-anchor="middle" font-size="12" fill="var(--ink-2)">
      SEQ=1000 · “Can we talk?”
    </text>

    <!-- 2 · SYN-ACK -->
    <line
      x1="319"
      y1="228"
      x2="102"
      y2="228"
      stroke="var(--teal)"
      stroke-width="3"
      stroke-linecap="round"
      marker-end="url(#tcp-s2c)"
    />
    <rect x="150" y="200" width="120" height="26" rx="13" fill="var(--teal)" />
    <text
      x="210"
      y="218"
      text-anchor="middle"
      font-size="12.5"
      font-weight="700"
      letter-spacing="0.4"
      fill="var(--on-accent)"
    >
      2 · SYN-ACK
    </text>
    <text x="210" y="248" text-anchor="middle" font-size="12" fill="var(--ink-2)">
      SEQ=5000, ACK=1001 · “Yes — let's talk.”
    </text>

    <!-- 3 · ACK -->
    <line
      x1="101"
      y1="324"
      x2="318"
      y2="324"
      stroke="var(--accent)"
      stroke-width="3"
      stroke-linecap="round"
      marker-end="url(#tcp-c2s)"
    />
    <rect x="166" y="296" width="88" height="26" rx="13" fill="var(--accent)" />
    <text
      x="210"
      y="314"
      text-anchor="middle"
      font-size="12.5"
      font-weight="700"
      letter-spacing="0.4"
      fill="var(--on-accent)"
    >
      3 · ACK
    </text>
    <text x="210" y="344" text-anchor="middle" font-size="12" fill="var(--ink-2)">
      ACK=5001 · “Connected!”
    </text>

    <!-- result -->
    <rect
      x="28"
      y="384"
      width="364"
      height="62"
      rx="14"
      fill="var(--card-2)"
      stroke="var(--line)"
      stroke-width="1.8"
    />
    <text x="210" y="409" text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--good)">
      Connection established
    </text>
    <text x="210" y="428" text-anchor="middle" font-size="11.5" fill="var(--ink-2)">
      Data can flow both ways now — the ACK can even carry data.
    </text>
  </svg>
</template>
