import test from "node:test"
import assert from "node:assert/strict"
import { lessons, sections, lessonById } from "../src/data/followAlong/index.js"

const EXPECTED_CODES = [
  "start",
  "1.1",
  "1.2",
  "1.2",
  "1.3",
  "1.3",
  "2.1",
  "2.1",
  "2.2",
  "2.3",
  "2.4",
  "2.4",
  "2.4",
  "2.5",
  "2.6",
  "2.6",
  "2.7",
  "2.7",
  "2.8",
  "3.1",
  "3.1",
  "3.2",
  "3.2",
  "3.2",
  "3.2",
  "3.2",
  "3.2",
  "3.2",
  "3.2",
  "3.2",
  "3.3",
  "3.3",
  "3.4",
  "3.4",
  "3.5",
  "3.5",
  "3.5",
  "3.5",
  "3.5",
  "3.5",
  "3.5",
  "3.5",
  "3.5",
  "3.5",
  "3.6",
  "3.7",
  "3.8",
  "3.8",
  "3.8",
  "3.8",
  "3.8",
  "3.8",
  "3.8",
  "4.1",
  "4.1",
  "4.2",
  "4.2",
  "5.1",
  "5.2",
  "5.3",
  "5.4",
  "5.5",
  "5.6",
]

test("follow along has every playlist lesson in order", () => {
  assert.equal(lessons.length, 63)
  assert.deepEqual(
    lessons.map((lesson) => lesson.code),
    EXPECTED_CODES,
  )
  assert.deepEqual(
    sections.map((section) => [section.id, section.lessons.length]),
    [
      ["0", 1],
      ["1", 5],
      ["2", 13],
      ["3", 34],
      ["4", 4],
      ["5", 6],
    ],
  )
  assert.deepEqual(
    sections.flatMap((section) => section.lessons),
    lessons,
  )
})

test("lesson ids and metadata are well formed", () => {
  const ids = new Set()
  for (const lesson of lessons) {
    assert.match(lesson.id, /^[A-Za-z0-9_-]{11}$/)
    assert.equal(lesson.id, lesson.videoId)
    assert.ok(!ids.has(lesson.id), `duplicate lesson id ${lesson.id}`)
    ids.add(lesson.id)
    assert.equal(lessonById.get(lesson.id), lesson)
    assert.ok(lesson.title.trim().length > 3)
    assert.ok(lesson.duration > 0)
    if (lesson.code === "start") assert.equal(lesson.domainId, "0")
    else assert.ok(lesson.code.startsWith(`${lesson.domainId}.`))
  }
})

test("every lesson carries real swipe notes", () => {
  let totalCards = 0
  let totalBullets = 0
  for (const lesson of lessons) {
    assert.ok(lesson.cards.length >= 3 && lesson.cards.length <= 15, `${lesson.code} ${lesson.title} has ${lesson.cards.length} cards`)
    assert.equal(lesson.cards.length, lesson.cards.length, "sanity")
    const titles = new Set()
    const bullets = new Set()
    totalCards += lesson.cards.length
    for (const card of lesson.cards) {
      assert.ok(typeof card.title === "string", `${lesson.code} card title missing`)
      const title = card.title.trim()
      assert.ok(title.length >= 2 && title.length <= 60, `${lesson.code}: bad card title "${title}"`)
      assert.ok(!titles.has(title.toLowerCase()), `${lesson.code}: duplicate card title "${title}"`)
      assert.ok(!/placeholder|being typed|coming soon/i.test(title), `${lesson.code}: placeholder title "${title}"`)
      titles.add(title.toLowerCase())
      assert.ok(Array.isArray(card.bullets) && card.bullets.length >= 2 && card.bullets.length <= 6, `${lesson.code} / ${title}: ${card.bullets?.length} bullets`)
      for (const bullet of card.bullets) {
        assert.equal(typeof bullet, "string")
        const text = bullet.trim()
        assert.ok(text.length >= 8 && text.length <= 190, `${lesson.code} / ${title}: bullet length ${text.length}: ${text.slice(0, 50)}`)
        assert.ok(!/\*\*|__/.test(text), `${lesson.code} / ${title}: markdown in bullet`)
        assert.ok(!/placeholder|being typed|coming soon/i.test(text), `${lesson.code} / ${title}: placeholder bullet`)
        assert.ok(!bullets.has(text.toLowerCase()), `${lesson.code}: duplicate bullet "${text.slice(0, 40)}"`)
        bullets.add(text.toLowerCase())
        totalBullets += 1
      }
    }
  }
  assert.equal(totalCards, 465)
  assert.ok(totalBullets >= 1900, `only ${totalBullets} bullets`)
})
