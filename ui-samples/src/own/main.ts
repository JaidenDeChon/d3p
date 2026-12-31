import { createApp } from 'vue'
import '../shared/tokens.css'
import '../shared/shell.css'
import './own.css'
import { startSettings } from '../shared/settings'
import App from './App.vue'
startSettings()
createApp(App).mount('#app')
