import { createApp } from 'vue'
import './shadcn.css'
import { startSettings } from '../shared/settings'
import App from './App.vue'
startSettings()
createApp(App).mount('#app')
