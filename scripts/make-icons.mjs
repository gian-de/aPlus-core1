import { readFileSync } from "node:fs"
import sharp from "sharp"

const svg = readFileSync(new URL("../public/icon.svg", import.meta.url))

await sharp(svg).resize(180, 180).png().toFile("public/apple-touch-icon.png")
await sharp(svg).resize(192, 192).png().toFile("public/icon-192.png")
await sharp(svg).resize(512, 512).png().toFile("public/icon-512.png")
