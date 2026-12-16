import { createApp } from "vue"
import App from "./App.vue"
import "./style.css"

if ("scrollRestoration" in history) history.scrollRestoration = "manual"

createApp(App).mount("#app")
