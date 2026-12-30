import { defineConfig } from "vite"
import vue from "@vitejs/plugin-vue"
import tailwindcss from "@tailwindcss/vite"
import { VitePWA } from "vite-plugin-pwa"

export default defineConfig({
  server: { host: true },
  plugins: [
    vue(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: false,
      includeAssets: ["icon.svg", "apple-touch-icon.png"],
      manifest: {
        name: "A+ Core 1 Drill",
        short_name: "A+ Core 1",
        description: "Cram CompTIA A+ 220-1201 and find the gaps you still have.",
        theme_color: "#0e080a",
        background_color: "#0e080a",
        display: "standalone",
        start_url: "/",
        scope: "/",
        lang: "en",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff,woff2}"],
        navigateFallback: "index.html",
        cleanupOutdatedCaches: true,
        // injectRegister is false (we call registerSW ourselves), so vite-plugin-pwa does not
        // switch these on for us. Without them "autoUpdate" never activates: a new service worker
        // waits until every tab closes, leaving old tabs on old HTML/assets after a deploy.
        skipWaiting: true,
        clientsClaim: true,
      },
    }),
  ],
})
