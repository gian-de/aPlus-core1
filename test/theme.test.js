import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8")

const REQUIRED = [
  "bg",
  "card",
  "card-2",
  "fill",
  "ink",
  "ink-2",
  "ink-3",
  "line",
  "accent",
  "on-accent",
  "indigo",
  "teal",
  "good",
  "on-good",
  "bad",
  "on-bad",
  "warn",
  "segment",
  "switch",
]

const rootMatch = css.match(/:root\s*\{([\s\S]*?)\}/)
assert.ok(rootMatch, "missing :root block")

const tokens = {}
for (const match of rootMatch[1].matchAll(/(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g)) {
  tokens[match[1].slice(2)] = match[2].toLowerCase()
}

function channel(value) {
  const srgb = value / 255
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4
}

function luminance(hex) {
  const value = hex.replace("#", "")
  const r = channel(parseInt(value.slice(0, 2), 16))
  const g = channel(parseInt(value.slice(2, 4), 16))
  const b = channel(parseInt(value.slice(4, 6), 16))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(foreground, background) {
  const a = luminance(foreground)
  const b = luminance(background)
  const [high, low] = a >= b ? [a, b] : [b, a]
  return (high + 0.05) / (low + 0.05)
}

const TEXT_PAIRS = [
  ["ink", "bg"],
  ["ink", "card"],
  ["ink-2", "bg"],
  ["ink-2", "card"],
  ["ink-3", "bg"],
  ["ink-3", "card"],
  ["accent", "bg"],
  ["accent", "card"],
  ["on-accent", "accent"],
  ["on-good", "good"],
  ["on-bad", "bad"],
  ["good", "bg"],
  ["good", "card"],
  ["bad", "bg"],
  ["bad", "card"],
  ["warn", "bg"],
  ["warn", "card"],
]

// Home mode tiles paint icons with text-bg on top of these backgrounds.
const TILE_PAIRS = [
  ["bg", "ink"],
  ["bg", "ink-2"],
  ["bg", "ink-3"],
  ["bg", "accent"],
  ["bg", "indigo"],
  ["bg", "teal"],
]

test("light theme defines every required color token as a hex value", () => {
  for (const token of REQUIRED) {
    assert.match(tokens[token] ?? "", /^#[0-9a-f]{6}$/, `missing or non-hex --${token}`)
  }
  assert.match(css, /:root\s*\{[^}]*color-scheme:\s*light\s*;/, ":root should declare color-scheme: light")
})

test("the app is light mode only (no dark token block)", () => {
  assert.ok(!/prefers-color-scheme\s*:\s*dark/i.test(css), "style.css should not switch tokens for dark mode")
})

test("theme meets WCAG AA text contrast (>= 4.5:1)", () => {
  const failures = []
  for (const [fg, bg] of TEXT_PAIRS) {
    const ratio = contrast(tokens[fg], tokens[bg])
    if (ratio < 4.5) failures.push(`${fg} on ${bg}: ${ratio.toFixed(2)}`)
  }
  assert.deepEqual(failures, [], `contrast failures: ${failures.join(", ")}`)
})

test("tile icons meet WCAG non-text contrast (>= 3:1)", () => {
  const failures = []
  for (const [fg, bg] of TILE_PAIRS) {
    const ratio = contrast(tokens[fg], tokens[bg])
    if (ratio < 3) failures.push(`${fg} on ${bg}: ${ratio.toFixed(2)}`)
  }
  assert.deepEqual(failures, [], `tile contrast failures: ${failures.join(", ")}`)
})

test("the theme is red / off-white / gray with no leftover iOS blue tokens", () => {
  for (const blue of ["#007aff", "#0a84ff", "#5856d6", "#30b0c7", "#40c8e0", "#5e5ce6"]) {
    assert.ok(!css.toLowerCase().includes(blue), `style.css still references ${blue}`)
  }
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(tokens.accent.slice(i, i + 2), 16))
  assert.ok(r > g + 60 && r > b + 60, `accent ${tokens.accent} should be a red`)
})

test("browser chrome is light-only and matches the app palette", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8")
  const manifest = readFileSync(new URL("../vite.config.js", import.meta.url), "utf8")
  const icon = readFileSync(new URL("../public/icon.svg", import.meta.url), "utf8")
  const themeColor = html.match(/<meta\s+name="theme-color"\s+content="([^"]+)"/)
  assert.ok(themeColor, "index.html should have a theme-color meta")
  assert.equal(themeColor[1].toLowerCase(), tokens.bg, "theme-color should equal --bg")
  assert.ok(!/prefers-color-scheme/i.test(html), "index.html should not declare dark-mode color-scheme variants")
  assert.match(html, /<meta\s+name="color-scheme"\s+content="light"\s*\/>/, "index.html color-scheme should be light only")
  assert.ok(manifest.includes(`theme_color: "${tokens.bg}"`), "manifest theme_color should equal --bg")
  assert.ok(manifest.includes(`background_color: "${tokens.bg}"`), "manifest background_color should equal --bg")
  assert.ok(!/0a84ff|5856d6|30b0c7/i.test(icon), "icon.svg still uses the old blue gradient")
  assert.ok(!/007aff|0a84ff|5856d6|30b0c7/i.test(html), "index.html still references old blue colors")
})
