import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'

const temaGuardado = localStorage.getItem('cancha10:tema') === 'oscuro' ? 'oscuro' : 'claro'
document.documentElement.setAttribute('data-theme', temaGuardado)

createApp(App).mount('#app')
