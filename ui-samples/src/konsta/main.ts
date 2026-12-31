import { createApp } from 'vue'
import './konsta.css'
import { startSettings } from '../shared/settings'
import App from './App.vue'
startSettings()
createApp(App).mount('#app')
