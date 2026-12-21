import start from "./0-start.js"
import mobile from "./1-mobile.js"
import networking from "./2-networking.js"
import hardware from "./3-hardware.js"
import virtualization from "./4-virtualization.js"
import troubleshooting from "./5-troubleshooting.js"

export const sections = [
  { id: "0", title: "Getting Started", lessons: start },
  { id: "1", title: "Mobile Devices", lessons: mobile },
  { id: "2", title: "Networking", lessons: networking },
  { id: "3", title: "Hardware", lessons: hardware },
  { id: "4", title: "Virtualization and Cloud", lessons: virtualization },
  { id: "5", title: "Hardware and Network Troubleshooting", lessons: troubleshooting },
].filter((section) => section.lessons.length)

export const lessons = sections.flatMap((section) => section.lessons)

export const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]))
