import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { diagrams } from "../src/data/diagrams.js"

const read = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8")
const view = read("components/DiagramsView.vue")
const components = {
  "request-journey": read("components/diagrams/RequestJourneyDiagram.vue"),
  "tcp-handshake": read("components/diagrams/TcpHandshakeDiagram.vue"),
  "osi-model": read("components/diagrams/OsiModelDiagram.vue"),
  "dhcp-dora": read("components/diagrams/DhcpDoraDiagram.vue"),
  "dns-lookup": read("components/diagrams/DnsLookupDiagram.vue"),
}

test("diagrams metadata lists the three requested diagrams plus the two approved extras in swipe order", () => {
  assert.deepEqual(
    diagrams.map((diagram) => diagram.id),
    ["request-journey", "tcp-handshake", "osi-model", "dhcp-dora", "dns-lookup"],
  )
  assert.deepEqual(
    diagrams.map((diagram) => diagram.title),
    [
      "One request, one journey",
      "TCP three-way handshake",
      "The 7 layers of OSI",
      "DHCP DORA",
      "DNS lookup journey",
    ],
  )
  assert.equal(new Set(diagrams.map((diagram) => diagram.id)).size, 5)
  for (const diagram of diagrams) {
    assert.ok(diagram.kicker.length > 1, `${diagram.id} kicker`)
    assert.ok(diagram.subtitle.length > 20, `${diagram.id} subtitle`)
    assert.ok(diagram.tip.length > 30, `${diagram.id} exam tip`)
    assert.ok(["wide", "portrait"].includes(diagram.frame), `${diagram.id} frame`)
    assert.ok(components[diagram.id], `${diagram.id} component`)
  }
  assert.equal(diagrams[0].frame, "wide")
  assert.equal(
    diagrams.slice(1).every((diagram) => diagram.frame === "portrait"),
    true,
  )
})

test("every diagram is a self-contained, theme-token SVG with no raw hex colors", () => {
  for (const [id, source] of Object.entries(components)) {
    assert.match(source, /<svg[^>]*viewBox="0 0 \d+ \d+"/, `${id} needs an svg with a viewBox`)
    assert.match(
      source,
      /<svg[^>]*aria-hidden="true"/,
      `${id} svg should be hidden from screen readers (the card carries the title)`,
    )
    assert.match(source, /var\(--accent\)/, `${id} should use the accent token`)
    assert.match(source, /var\(--ink\)/, `${id} should use the ink token`)
    assert.equal(/#[0-9a-fA-F]{6}\b/.test(source), false, `${id} should not hard-code hex colors`)
    assert.equal(/undefined|NaN/.test(source), false, `${id} should not contain undefined/NaN`)
  }
})

test("request journey has every stage, tag and the response path, in wide and compact layouts", () => {
  const source = components["request-journey"]
  for (const stage of [
    "PHONE",
    "HOME ROUTER",
    "INTERNET",
    "FIREWALL",
    "LOAD BALANCER",
    "REVERSE PROXY",
    "APP SERVERS",
    "HOME NETWORK",
    "CLOUD VPC",
  ]) {
    assert.ok(source.includes(stage), `journey is missing "${stage}"`)
  }
  for (const tag of [
    "IP",
    "DNS",
    "PORTS",
    "MAC",
    "ARP",
    "NAT",
    "PUBLIC/PRIVATE",
    "ROUTING",
    "TCP",
    "HANDSHAKE",
    "FIREWALL",
    "SUBNETS",
    "LOAD BALANCER",
    "TLS",
    "REVERSE PROXY",
    "HTTP",
    "DHCP",
    "WEBSOCKETS",
    "UDP",
    "OSI",
  ]) {
    assert.ok(source.includes(`"${tag}"`), `journey is missing the "${tag}" tag`)
  }
  assert.match(source, /RESPONSE — back the same way, reversed/)
  assert.match(source, /The reply travels back the same way, reversed/)
  assert.match(source, /marker-end="url\(#rj-arrow-back\)"/)
  assert.match(source, /useMediaQuery\("\(min-width: 640px\)"\)/)
  assert.match(source, /data-variant="wide"/)
  assert.match(source, /data-variant="compact"/)
  assert.match(source, /viewBox="0 0 1000 512"/)
  assert.match(source, /viewBox="0 0 420 870"/)
})

test("TCP handshake shows SYN, SYN-ACK and ACK between client and server", () => {
  const source = components["tcp-handshake"]
  for (const text of [
    "CLIENT",
    "SERVER",
    "1 · SYN",
    "2 · SYN-ACK",
    "3 · ACK",
    "SEQ=1000",
    "SEQ=5000, ACK=1001",
    "ACK=5001",
    "Connection established",
  ]) {
    assert.ok(source.includes(text), `TCP diagram is missing "${text}"`)
  }
  assert.equal((source.match(/marker-end="url\(#tcp-c2s\)"/g) ?? []).length, 2, "two client to server arrows")
  assert.equal((source.match(/marker-end="url\(#tcp-s2c\)"/g) ?? []).length, 1, "one server to client arrow")
})

test("OSI model lists all seven layers with both mnemonics", () => {
  const source = components["osi-model"]
  const layers = [
    [7, "Application", "A", "Away"],
    [6, "Presentation", "P", "Pizza"],
    [5, "Session", "S", "Sausage"],
    [4, "Transport", "T", "Throw"],
    [3, "Network", "N", "Not"],
    [2, "Data Link", "D", "Do"],
    [1, "Physical", "P", "Please"],
  ]
  let lastIndex = -1
  for (const [number, name, letter, word] of layers) {
    const needle = `{ number: ${number}, name: "${name}",`
    const index = source.indexOf(needle)
    assert.ok(index > lastIndex, `layer ${number} ${name} should appear in top-down order`)
    lastIndex = index
    assert.ok(
      source.includes(`letter: "${letter}"`) && source.includes(`word: "${word}"`),
      `layer ${name} mnemonic chip`,
    )
  }
  // Bottom-up: P D N T S P A = Please Do Not Throw Sausage Pizza Away.
  const bottomUp = source.match(/const BOTTOM_UP = \[([\s\S]*?)\n\]/)
  assert.ok(bottomUp, "missing BOTTOM_UP mnemonic")
  const bottomWords = [...bottomUp[1].matchAll(/\["[A-Z]", "([^"]+)"\]/g)].map((match) => match[1]).join(" ")
  assert.equal(bottomWords, "lease o ot hrow ausage izza way")
  const bottomLetters = [...bottomUp[1].matchAll(/\["([A-Z])"/g)].map((match) => match[1]).join("")
  assert.equal(bottomLetters, "PDNTSPA")
  // Top-down: A P S T N D P = All People Seem To Need Data Processing.
  const topDown = source.match(/const TOP_DOWN = \[([\s\S]*?)\n\]/)
  assert.ok(topDown, "missing TOP_DOWN mnemonic")
  const topWords = [...topDown[1].matchAll(/\["[A-Z]", "([^"]+)"\]/g)].map((match) => match[1]).join(" ")
  assert.equal(topWords, "ll eople eem o eed ata rocessing")
  const topLetters = [...topDown[1].matchAll(/\["([A-Z])"/g)].map((match) => match[1]).join("")
  assert.equal(topLetters, "APSTNDP")
  for (const text of ["BOTTOM-UP · LAYER 1 → 7", "Top-down 7 → 1"]) {
    assert.ok(source.includes(text), `OSI banner is missing "${text}"`)
  }
})

test("DHCP DORA has all four messages in order plus the UDP port reminder", () => {
  const source = components["dhcp-dora"]
  const order = ["D · DISCOVER", "O · OFFER", "R · REQUEST", "A · ACKNOWLEDGE"]
  let lastIndex = -1
  for (const message of order) {
    const index = source.indexOf(message)
    assert.ok(index > lastIndex, `${message} should appear in order`)
    lastIndex = index
  }
  for (const text of [
    "CLIENT",
    "DHCP SERVER",
    "DORA = Discover · Offer · Request · Acknowledge",
    "server port 67, client port 68",
    "APIPA",
  ]) {
    assert.ok(source.includes(text), `DORA diagram is missing "${text}"`)
  }
})

test("DNS lookup walks phone → resolver → root → TLD → authoritative → answer", () => {
  const source = components["dns-lookup"]
  const order = ["PHONE", "DNS RESOLVER", "ROOT SERVER", ".COM TLD SERVER", "AUTHORITATIVE · ns1.example.com"]
  let lastIndex = -1
  for (const text of order) {
    const index = source.indexOf(text)
    assert.ok(index > lastIndex, `${text} should appear in order`)
    lastIndex = index
  }
  for (const text of [
    "shop.example.com",
    "2 · Resolver → Root: “Who handles .com?”",
    "Root: “I don't know — ask the .com TLD server.”",
    "3 · Resolver → .com TLD: “Who handles example.com?”",
    "TLD: “example.com is handled by ns1.example.com.”",
    "4 · Resolver → ns1.example.com: “IP for shop.example.com?”",
    "203.0.113.10",
    "HTTPS (port 443)",
  ]) {
    assert.ok(source.includes(text), `DNS diagram is missing "${text}"`)
  }
})

test("DiagramsView swipes left to right with a jump select and adaptive height", () => {
  for (const hook of [
    'id="diagram-jump"',
    'aria-label="Jump to a diagram"',
    '@change="jump"',
    'aria-roledescription="carousel"',
    'aria-label="Diagrams"',
    "snap-x snap-mandatory",
    '@scroll.passive="onScroll"',
    '@keydown.right.prevent="go(active + 1)"',
    '@keydown.left.prevent="go(active - 1)"',
    'aria-label="Previous diagram"',
    'aria-label="Next diagram"',
    "ResizeObserver",
    'aria-live="polite"',
    "snap-center",
    "flex-[0_0_100%]",
  ]) {
    assert.ok(view.includes(hook), `DiagramsView is missing ${hook}`)
  }
  assert.match(view, /:aria-label="`Go to diagram \$\{index \+ 1\}: \$\{diagram\.title\}`"/)
  assert.match(
    view,
    /:aria-label="`Diagram \$\{index \+ 1\} of \$\{diagrams\.length\}: \$\{diagram\.title\}`"/,
  )
  assert.match(view, /Showing \{\{ active \+ 1 \}\} of \{\{ diagrams\.length \}\}/)
  assert.match(view, /deckHeight \? \{ height: `\$\{deckHeight\}px` \} : \{\}/)
  assert.equal((view.match(/diagrams\[active\]/g) ?? []).length >= 1, true)
})

test("Home has a Diagrams card and App routes it to the Diagrams screen", () => {
  const home = read("components/HomeView.vue")
  const app = read("App.vue")
  assert.match(home, /id: "diagrams",\s*\n\s*title: "Diagrams",/)
  assert.match(home, /emit\("diagrams"\)/)
  assert.match(home, /"diagrams"/)
  assert.match(app, /import DiagramsView from "\.\/components\/DiagramsView\.vue"/)
  assert.match(app, /@diagrams="screen = 'diagrams'"/)
  assert.match(app, /screen === 'diagrams'/)
  assert.match(app, /<DiagramsView @back="screen = 'home'" \/>/)
})
