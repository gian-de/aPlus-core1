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

test("Wi-Fi runs oldest to newest and cables show speed and distance", () => {
  const wifi = byId.get("wifi").rows.map((row) => row.cells[0])
  assert.equal(wifi[0], "802.11a")
  assert.equal(wifi.at(-1), "802.11be")
  assert.deepEqual(byId.get("cat").rows.find((row) => row.cells[0] === "Cat 6").cells, ["Cat 6", "10 Gbps", "55 m"])
})

test("abbreviations are unique, sorted, and include common extras", () => {
  const list = abbreviationList(catalog)
  const keys = list.map((entry) => `${entry.abbr}|${entry.full}`)
  assert.equal(new Set(keys).size, keys.length)
  const abbrs = list.map((entry) => entry.abbr)
  assert.deepEqual(abbrs, [...abbrs].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base", numeric: true })))
  for (const abbr of ["SSH", "SSL", "DHCP", "ECC", "RAID"]) assert.ok(abbrs.includes(abbr), abbr)
  assert.equal(list.filter((entry) => entry.abbr === "IPS").length, 2)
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
