import { addCollection } from '@iconify/vue'
import ui from '@nuxt/ui/vue-plugin'
import { createApp } from 'vue'
import './nuxt.css'
import { startSettings } from '../shared/settings'
import App from './App.vue'
import icons from './icons.json'

// Nuxt UI fetches icons from the internet unless they are registered first.
addCollection(icons)
startSettings()
createApp(App).use(ui).mount('#app')
