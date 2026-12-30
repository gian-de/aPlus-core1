<template>
  <svg viewBox="0 0 420 664" class="diagram-svg block h-auto w-full font-sans" aria-hidden="true">
    <defs>
      <marker
        id="dns-ask"
        viewBox="0 0 10 10"
        refX="7"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto"
      >
        <path d="M0 0 10 5 0 10Z" fill="var(--accent)" />
      </marker>
      <marker
        id="dns-answer"
        viewBox="0 0 10 10"
        refX="7"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto"
      >
        <path d="M0 0 10 5 0 10Z" fill="var(--teal)" />
      </marker>
      <marker
        id="dns-chain"
        viewBox="0 0 10 10"
        refX="7"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto"
      >
        <path d="M0 0 10 5 0 10Z" fill="var(--ink-3)" />
      </marker>
    </defs>

    <!-- phone -->
    <rect
      x="110"
      y="8"
      width="200"
      height="48"
      rx="12"
      fill="var(--card-2)"
      stroke="var(--line)"
      stroke-width="1.8"
    />
    <rect
      x="126"
      y="16"
      width="18"
      height="32"
      rx="4.5"
      fill="var(--fill)"
      stroke="var(--ink-2)"
      stroke-width="1.6"
    />
    <rect x="130" y="21" width="10" height="19" rx="1.5" fill="var(--card)" />
    <circle cx="135" cy="44" r="1.4" fill="var(--accent)" />
    <text x="156" y="30" font-size="13.5" font-weight="700" letter-spacing="0.8" fill="var(--ink)">
      PHONE
    </text>
    <text x="156" y="45" font-size="10.5" fill="var(--ink-2)">browser · stub resolver</text>

    <!-- phone <-> resolver -->
    <line
      x1="276"
      y1="60"
      x2="276"
      y2="118"
      stroke="var(--accent)"
      stroke-width="2.8"
      stroke-linecap="round"
      marker-end="url(#dns-ask)"
    />
    <text x="266" y="74" text-anchor="end" font-size="11.5" font-weight="600" fill="var(--accent)">
      1 · asks: IP for
    </text>
    <text x="266" y="88" text-anchor="end" font-size="11.5" font-weight="600" fill="var(--accent)">
      shop.example.com?
    </text>
    <line
      x1="130"
      y1="120"
      x2="130"
      y2="60"
      stroke="var(--teal)"
      stroke-width="2.8"
      stroke-dasharray="5 4"
      stroke-linecap="round"
      marker-end="url(#dns-answer)"
    />
    <text x="140" y="106" font-size="11.5" font-weight="600" fill="var(--teal)">5 · IP: 203.0.113.10</text>
    <text x="140" y="120" font-size="10.5" fill="var(--ink-2)">cached for next time</text>

    <!-- resolver -->
    <rect
      x="30"
      y="124"
      width="360"
      height="48"
      rx="12"
      fill="var(--fill)"
      stroke="var(--line)"
      stroke-width="1.8"
    />
    <text
      x="210"
      y="145"
      text-anchor="middle"
      font-size="14"
      font-weight="700"
      letter-spacing="0.6"
      fill="var(--ink)"
    >
      DNS RESOLVER
    </text>
    <text x="210" y="162" text-anchor="middle" font-size="11" fill="var(--ink-2)">
      asks on your behalf · remembers (caches) answers
    </text>

    <!-- rail arrows between resolver and servers -->
    <g stroke="var(--ink-3)" stroke-width="2.6" stroke-linecap="round" marker-end="url(#dns-chain)">
      <line x1="48" y1="174" x2="48" y2="226" />
      <line x1="48" y1="310" x2="48" y2="358" />
      <line x1="48" y1="442" x2="48" y2="490" />
    </g>

    <!-- gap 1 -->
    <text x="210" y="195" text-anchor="middle" font-size="11.8" font-weight="600" fill="var(--ink)">
      2 · Resolver → Root: “Who handles .com?”
    </text>
    <text x="210" y="214" text-anchor="middle" font-size="11" fill="var(--ink-2)">
      Root: “I don't know — ask the .com TLD server.”
    </text>

    <!-- ROOT -->
    <rect
      x="30"
      y="230"
      width="360"
      height="78"
      rx="14"
      fill="var(--card-2)"
      stroke="var(--line)"
      stroke-width="1.8"
    />
    <rect
      x="64"
      y="245"
      width="46"
      height="48"
      rx="10"
      fill="var(--fill)"
      stroke="var(--line)"
      stroke-width="1.4"
    />
    <rect x="74" y="255" width="26" height="7" rx="2.5" fill="var(--accent)" />
    <rect x="74" y="266" width="26" height="7" rx="2.5" fill="var(--accent)" />
    <rect x="74" y="277" width="26" height="7" rx="2.5" fill="var(--accent)" />
    <text x="124" y="258" font-size="14" font-weight="700" letter-spacing="0.5" fill="var(--ink)">
      ROOT SERVER
    </text>
    <text x="124" y="277" font-size="11.5" fill="var(--ink-2)">“I don't know shop.example.com —</text>
    <text x="124" y="293" font-size="11.5" fill="var(--ink-2)">but .com is handled by the .com TLD.”</text>

    <!-- gap 2 -->
    <text x="210" y="332" text-anchor="middle" font-size="11.8" font-weight="600" fill="var(--ink)">
      3 · Resolver → .com TLD: “Who handles example.com?”
    </text>
    <text x="210" y="351" text-anchor="middle" font-size="11" fill="var(--ink-2)">
      TLD: “example.com is handled by ns1.example.com.”
    </text>

    <!-- .COM TLD -->
    <rect
      x="30"
      y="362"
      width="360"
      height="78"
      rx="14"
      fill="var(--fill)"
      stroke="var(--line)"
      stroke-width="1.8"
    />
    <rect
      x="64"
      y="377"
      width="46"
      height="48"
      rx="10"
      fill="var(--card-2)"
      stroke="var(--line)"
      stroke-width="1.4"
    />
    <rect x="74" y="387" width="26" height="7" rx="2.5" fill="var(--teal)" />
    <rect x="74" y="398" width="26" height="7" rx="2.5" fill="var(--teal)" />
    <rect x="74" y="409" width="26" height="7" rx="2.5" fill="var(--teal)" />
    <text x="124" y="390" font-size="14" font-weight="700" letter-spacing="0.5" fill="var(--ink)">
      .COM TLD SERVER
    </text>
    <text x="124" y="409" font-size="11.5" fill="var(--ink-2)">“I don't have the IP, but example.com</text>
    <text x="124" y="425" font-size="11.5" fill="var(--ink-2)">is handled by ns1.example.com.”</text>

    <!-- gap 3 -->
    <text x="210" y="464" text-anchor="middle" font-size="11.8" font-weight="600" fill="var(--ink)">
      4 · Resolver → ns1.example.com: “IP for shop.example.com?”
    </text>
    <text x="210" y="483" text-anchor="middle" font-size="11" fill="var(--ink-2)">
      Authoritative: “203.0.113.10.”
    </text>

    <!-- AUTHORITATIVE -->
    <rect
      x="30"
      y="494"
      width="360"
      height="78"
      rx="14"
      fill="var(--card-2)"
      stroke="var(--line)"
      stroke-width="1.8"
    />
    <rect
      x="64"
      y="509"
      width="46"
      height="48"
      rx="10"
      fill="var(--fill)"
      stroke="var(--line)"
      stroke-width="1.4"
    />
    <rect x="74" y="519" width="26" height="7" rx="2.5" fill="var(--good)" />
    <rect x="74" y="530" width="26" height="7" rx="2.5" fill="var(--good)" />
    <rect x="74" y="541" width="26" height="7" rx="2.5" fill="var(--good)" />
    <text x="124" y="522" font-size="13.5" font-weight="700" letter-spacing="0.3" fill="var(--ink)">
      AUTHORITATIVE · ns1.example.com
    </text>
    <text x="124" y="541" font-size="11.5" fill="var(--ink-2)">“shop.example.com is 203.0.113.10.”</text>
    <text x="124" y="557" font-size="11.5" fill="var(--ink-2)">
      (this server keeps example.com's records)
    </text>

    <!-- outcome -->
    <rect
      x="30"
      y="590"
      width="360"
      height="64"
      rx="14"
      fill="var(--card-2)"
      stroke="var(--line)"
      stroke-width="1.8"
    />
    <text x="210" y="615" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--good)">
      Phone gets 203.0.113.10 and opens HTTPS (port 443)
    </text>
    <text x="210" y="635" text-anchor="middle" font-size="11.5" fill="var(--ink-2)">
      Next lookup is instant — the resolver cached the answer.
    </text>
  </svg>
</template>
