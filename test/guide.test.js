import test from "node:test"
import assert from "node:assert/strict"
import { catalog } from "../src/game/catalog.js"
import { abbreviationList, buildGuide } from "../src/game/guide.js"
import { tables } from "../src/data/guide.js"

const guide = buildGuide(catalog)
const byId = new Map(guide.map((section) => [section.id, section]))

test("every study guide table builds with rows", () => {
  for (const section of guide.filter((item) => item.kind === "table")) {
    assert.ok(section.rows.length >= 2, section.id)
    for (const row of section.rows) assert.equal(row.cells.length, section.columns.length, `${section.id} ${row.id}`)
  }
  assert.equal(guide.at(-1).id, "abbr")
})

test("ports lead with the number, lowest first, then the spelled-out name", () => {
  const ports = byId.get("ports")
  assert.deepEqual(
    ports.columns.map((column) => column.key),
    ["port", "term", "full"],
  )
  const firstPorts = ports.rows.map((row) => Number.parseInt(row.cells[0], 10))
  assert.deepEqual(firstPorts, [...firstPorts].sort((a, b) => a - b))
  assert.deepEqual(ports.rows.find((row) => row.cells[1] === "SSH").cells, ["22", "SSH", "Secure Shell"])
})

test("IP ranges lead with the number and spell out APIPA", () => {
  const ranges = byId.get("ranges")
  assert.deepEqual(
    ranges.columns.map((column) => column.key),
    ["range", "term"],
  )
  const row = (name) => ranges.rows.find((item) => item.cells[1].startsWith(name))
  assert.equal(row("APIPA").cells[0], "169.254.0.0/16")
  assert.equal(row("APIPA").cells[1], "APIPA (Automatic Private IP Addressing)")
  assert.equal(row("IPv6 link-local").cells[0], "fe80::/10")
  assert.equal(row("Class A private").cells[0], "10.0.0.0/8")
  assert.equal(row("Class B private").cells[0], "172.16.0.0/12")
  assert.equal(row("Class C private").cells[0], "192.168.0.0/16")
  assert.equal(row("IPv4 loopback").cells[0], "127.0.0.1")
  assert.equal(row("IPv6 loopback").cells[0], "::1")
})

test("Wi-Fi runs oldest to newest and cables show speed and distance", () => {
  const wifi = byId.get("wifi").rows.map((row) => row.cells[0])
  assert.equal(wifi[0], "802.11a")
  assert.equal(wifi.at(-1), "802.11be")
  assert.deepEqual(byId.get("cat").rows.find((row) => row.cells[0] === "Cat 6").cells, ["Cat 6", "10 Gbps", "55 m"])
})

test("DNS records show the spelled-out name and what each one does", () => {
  const dns = byId.get("dns")
  assert.deepEqual(
    dns.columns.map((column) => column.key),
    ["term", "def"],
  )
  const cname = dns.rows.find((row) => row.cells[0] === "CNAME record")
  assert.equal(cname.sub, "Canonical Name")
  for (const term of ["A record", "AAAA record", "MX record", "TXT record", "SPF", "DKIM", "DMARC"]) {
    assert.ok(dns.rows.some((row) => row.cells[0] === term), term)
  }
})

test("abbreviations are a short, sorted list of the essentials", () => {
  const list = abbreviationList(catalog)
  const abbrs = list.map((entry) => entry.abbr)
  assert.ok(list.length >= 60 && list.length <= 80, `${list.length} abbreviations`)
  assert.deepEqual(abbrs, [...abbrs].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base", numeric: true })))
  for (const abbr of ["SSH", "SSL", "DHCP", "ECC", "RAID"]) assert.ok(abbrs.includes(abbr), abbr)
  assert.equal(list.find((entry) => entry.abbr === "IPS").full, "In-Plane Switching")
})

test("a missing or doubled abbreviation is reported with a readable message", () => {
  assert.throws(() => abbreviationList(catalog, { pick: ["XYZ"] }), /"XYZ" has no full name/)
  assert.throws(
    () => abbreviationList(catalog, { pick: ["IPS"], extras: [{ abbr: "IPS", full: "Intrusion Prevention System" }] }),
    /"IPS" has more than one full name/,
  )
})

test("a bad study guide table is reported with a readable message", () => {
  assert.throws(
    () => buildGuide(catalog, { specs: [{ ...tables[0], topic: "nope" }] }),
    /points at missing topic "nope"/,
  )
  assert.throws(
    () => buildGuide(catalog, { specs: [{ ...tables[0], columns: ["speed"], lead: undefined }] }),
    /ports has no speed field/,
  )
})
