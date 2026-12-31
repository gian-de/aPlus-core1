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
  "on-warn",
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

function rgb(hex) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
}

function isBurgundy(hex) {
  const [r, g, b] = rgb(hex)
  return r > g + 40 && r > b + 40 && b > g
}

const TEXT_PAIRS = [
  ["ink", "bg"],
  ["ink", "card"],
  ["ink", "card-2"],
  ["ink", "fill"],
  ["ink", "segment"],
  ["ink-2", "bg"],
  ["ink-2", "card"],
  ["ink-2", "card-2"],
  ["ink-2", "fill"],
  ["ink-3", "bg"],
  ["ink-3", "card"],
  ["ink-3", "card-2"],
  ["ink-3", "fill"],
  ["accent", "bg"],
  ["accent", "card"],
  ["accent", "card-2"],
  ["accent", "fill"],
  ["on-accent", "accent"],
  ["on-good", "good"],
  ["on-bad", "bad"],
  ["on-warn", "warn"],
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
  ["bg", "warn"],
]

test("dark theme defines every required color token as a hex value", () => {
  for (const token of REQUIRED) {
    assert.match(tokens[token] ?? "", /^#[0-9a-f]{6}$/, `missing or non-hex --${token}`)
  }
  assert.match(css, /:root\s*\{[^}]*color-scheme:\s*dark\s*;/, ":root should declare color-scheme: dark")
})

test("the app is dark mode only (no light token block or prefers-color-scheme switch)", () => {
  assert.ok(!/prefers-color-scheme/i.test(css), "style.css should not switch tokens by system color scheme")
  assert.ok(!/color-scheme:\s*light/i.test(css), "style.css should not force a light color scheme")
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

test("surfaces are dark, text is light, and the accent is burgundy", () => {
  for (const surface of ["bg", "card", "card-2", "fill", "segment", "line"]) {
    assert.ok(luminance(tokens[surface]) < 0.06, `${surface} ${tokens[surface]} should be a dark surface`)
  }
  assert.ok(luminance(tokens.ink) > 0.75, `ink ${tokens.ink} should be a light color`)
  assert.ok(luminance(tokens.bg) < luminance(tokens.card), "cards should sit slightly above the background")
  assert.ok(
    isBurgundy(tokens.accent),
    `accent ${tokens.accent} should be a burgundy / wine tone (red with a little blue)`,
  )
  assert.ok(isBurgundy(tokens.switch), `switch ${tokens.switch} should be a deep burgundy`)
})

test("no leftover light-theme or iOS blue tokens remain", () => {
  for (const old of [
    "#f6f1ea",
    "#fffdf8",
    "#efe8df",
    "#ebe4da",
    "#e0d7cc",
    "#b3261e",
    "#7a2a20",
    "#007aff",
    "#0a84ff",
    "#5856d6",
    "#30b0c7",
    "#40c8e0",
    "#5e5ce6",
  ]) {
    assert.ok(!css.toLowerCase().includes(old), `style.css still references ${old}`)
  }
  const [r, g, b] = rgb(tokens.accent)
  assert.ok(r > g + 40 && r > b + 40 && b > g, `accent ${tokens.accent} should be a burgundy red`)
})

test("native selects and date inputs follow the dark theme instead of browser defaults", () => {
  const select = css.match(/^\s*select\s*\{([^}]*)\}/m)
  assert.ok(select, "style.css needs a select rule")
  assert.match(select[1], /appearance:\s*none/, "selects should hide the default browser arrow chrome")
  assert.match(select[1], /background-image:\s*url\("data:image\/svg\+xml/, "selects need the themed chevron")
  assert.match(select[1], /color:\s*var\(--ink\)/, "select text should use the ink token")
  const options = css.match(/select option,\s*select optgroup\s*\{([^}]*)\}/)
  assert.ok(options, "style.css needs a select option/optgroup rule")
  assert.match(options[1], /background-color:\s*var\(--card\)/, "dropdown rows need a dark surface")
  assert.match(options[1], /color:\s*var\(--ink\)/, "dropdown rows need light text (never light-on-white)")
  assert.match(
    css,
    /input\[type="date"\]\s*\{[^}]*color-scheme:\s*dark/,
    "date inputs should use the dark picker",
  )
})

test("browser chrome, manifest, icon and confetti match the dark burgundy palette", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8")
  const manifest = readFileSync(new URL("../vite.config.js", import.meta.url), "utf8")
  const icon = readFileSync(new URL("../public/icon.svg", import.meta.url), "utf8")
  const confetti = readFileSync(new URL("../src/components/ConfettiBurst.vue", import.meta.url), "utf8")
  const themeColor = html.match(/<meta\s+name="theme-color"\s+content="([^"]+)"/)
  assert.ok(themeColor, "index.html should have a theme-color meta")
  assert.equal(themeColor[1].toLowerCase(), tokens.bg, "theme-color should equal --bg")
  assert.ok(
    !/prefers-color-scheme/i.test(html),
    "index.html should not declare dark-mode color-scheme variants",
  )
  assert.match(
    html,
    /<meta\s+name="color-scheme"\s+content="dark"\s*\/>/,
    "index.html color-scheme should be dark only",
  )
  assert.match(
    html,
    /apple-mobile-web-app-status-bar-style"\s+content="black"/,
    "iOS status bar should be dark",
  )
  assert.ok(manifest.includes(`theme_color: "${tokens.bg}"`), "manifest theme_color should equal --bg")
  assert.ok(
    manifest.includes(`background_color: "${tokens.bg}"`),
    "manifest background_color should equal --bg",
  )
  assert.ok(icon.includes("#a31d3f") && icon.includes("#5e0d22"), "icon.svg should use the burgundy gradient")
  assert.ok(!/b3261e|7a2a20|0a84ff|5856d6|30b0c7/i.test(icon), "icon.svg still uses old red/blue colors")
  assert.ok(
    !/007aff|0a84ff|5856d6|30b0c7|f6f1ea/i.test(html),
    "index.html still references old light/blue colors",
  )
  assert.ok(!/b3261e|8f1d17|7a2a20|9a4a1f/i.test(confetti), "ConfettiBurst should use the burgundy palette")
  assert.ok(confetti.includes(tokens.accent), "ConfettiBurst should include the accent color")
})
