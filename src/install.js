import { onMounted, ref } from "vue"
import { registerSW } from "virtual:pwa-register"

export function useInstall() {
  const canInstall = ref(false)
  const offlineReady = ref(false)
  const isIos = ref(false)
  const isInstalled = ref(false)
  const online = ref(typeof navigator === "undefined" ? true : navigator.onLine)
  let promptEvent = null

  onMounted(() => {
    const ua = navigator.userAgent
    const iPadOs = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1
    isIos.value = /iphone|ipad|ipod/i.test(ua) || iPadOs
    isInstalled.value =
      window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true

    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault()
      promptEvent = event
      canInstall.value = true
    })
    window.addEventListener("online", () => {
      online.value = true
    })
    window.addEventListener("offline", () => {
      online.value = false
    })

    registerSW({
      immediate: true,
      onOfflineReady() {
        offlineReady.value = true
      },
    })
  })

  async function install() {
    if (!promptEvent) return
    await promptEvent.prompt()
    promptEvent = null
    canInstall.value = false
  }

  return { canInstall, offlineReady, isIos, isInstalled, online, install }
}
