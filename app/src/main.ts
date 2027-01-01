import { addCollection } from '@iconify/vue'
import ui from '@nuxt/ui/vue-plugin'
import { createApp } from 'vue'
import './styles/deck.css'
import './styles/depth.css'
import App from './components/app.vue'
import icons from './icons.json'
import { startPresses } from './press'
import { startSettings } from './settings'

// Nuxt UI fetches icons from the internet unless they are registered first.
addCollection(icons)
startSettings()
startPresses()
createApp(App).use(ui).mount('#app')
