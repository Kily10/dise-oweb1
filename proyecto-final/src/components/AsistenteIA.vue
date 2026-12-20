<script setup>
import { ref, nextTick } from 'vue'
import { api, chatAsistente } from '../services/api'

const abierto = ref(false)
const mensajes = ref([]) // { rol: 'user'|'assistant', texto, error? }
const input = ref('')
const cargando = ref(false)
const estado = ref(null)
const modelo = ref('')
const scrollRef = ref(null)

const SUGERENCIAS = [
  'Recomiéndame una polera de Messi',
  '¿Qué tienen en oferta?',
  'Busco un regalo para un hincha de Colo-Colo',
  '¿Qué talla me recomiendas si mido 1.80?',
]

async function cargarEstado(force = false) {
  try {
    estado.value = await api.asistenteEstado(force)
    modelo.value = estado.value.modeloDisponible || ''
  } catch {
    estado.value = { conectado: false, modelos: [] }
  }
}

function scrollAbajo() {
  nextTick(() => { if (scrollRef.value) scrollRef.value.scrollTop = scrollRef.value.scrollHeight })
}

async function toggle() {
  abierto.value = !abierto.value
  if (abierto.value && !estado.value) cargarEstado()
  if (abierto.value) scrollAbajo()
}

function limpiarChat() {
  mensajes.value = []
  cargarEstado(true)
}

async function enviar(textoSugerido) {
  const texto = (textoSugerido ?? input.value).trim()
  if (!texto || cargando.value) return
  input.value = ''
  const historial = mensajes.value
    .filter(m => m.texto && !m.error)
    .map(m => ({ role: m.rol === 'user' ? 'user' : 'assistant', content: m.texto }))
  mensajes.value.push({ rol: 'user', texto })
  mensajes.value.push({ rol: 'assistant', texto: '', error: false })
  const idx = mensajes.value.length - 1
  cargando.value = true
  scrollAbajo()
  let pendiente = ''
  let frame = 0
  const volcar = () => {
    frame = 0
    if (!pendiente) return
    mensajes.value[idx].texto += pendiente
    pendiente = ''
    scrollAbajo()
  }
  try {
    await chatAsistente(texto, historial, {
      modelo: modelo.value || undefined,
      onToken: (frag) => {
        pendiente += frag
        if (!frame) frame = requestAnimationFrame(volcar)
      },
    })
  } catch (e) {
    mensajes.value[idx].error = true
    mensajes.value[idx].texto = '⚠️ ' + e.message
    cargarEstado(true)
  } finally {
    if (frame) { cancelAnimationFrame(frame); volcar() }
    if (!mensajes.value[idx].texto) mensajes.value[idx].texto = '(el asistente no respondió)'
    cargando.value = false
    scrollAbajo()
  }
}
</script>

<template>
  <div class="asistente">
    <section v-if="abierto" class="panel">
      <header>
        <div class="titulo">
          <span class="avatar">🤖</span>
          <div>
            <strong>Profe · Asistente IA</strong>
            <p class="estado" v-if="estado">
              <span class="dot" :class="{ on: estado.conectado }"></span>
              {{ estado.conectado ? `Ollama conectado · ${estado.modeloDisponible || 'sin modelo'}` : 'Ollama desconectado' }}
            </p>
            <p class="estado" v-else>Conectando con Ollama…</p>
          </div>
        </div>
        <div class="controles-panel">
          <button
            v-if="mensajes.length"
            class="limpiar"
            @click="limpiarChat"
            title="Limpiar conversación"
            aria-label="Limpiar conversación"
          >Limpiar</button>
          <button class="x" @click="toggle" aria-label="Cerrar asistente">✕</button>
        </div>
      </header>

      <div v-if="estado && !estado.conectado" class="aviso">
        {{ estado.ayuda || 'Inicia Ollama con "ollama serve".' }}
      </div>
      <label v-else-if="estado && estado.modelos.length > 1" class="modelo-sel">
        Modelo
        <select v-model="modelo">
          <option v-for="m in estado.modelos" :key="m" :value="m">{{ m }}</option>
        </select>
      </label>

      <div ref="scrollRef" class="mensajes">
        <div v-if="!mensajes.length" class="saludo">
          <p>¡Hola! Soy <strong>Profe</strong>, conozco todo el catálogo de CANCHA 10 (precios, tallas y stock en vivo). Pregúntame lo que quieras:</p>
          <div class="chips">
            <button v-for="s in SUGERENCIAS" :key="s" @click="enviar(s)">{{ s }}</button>
          </div>
        </div>
        <div
          v-for="(m, i) in mensajes" :key="i"
          class="burbuja" :class="[m.rol, { error: m.error }]"
        >
          <p>{{ m.texto || '…' }}</p>
        </div>
        <p v-if="cargando" class="escribiendo">Profe está escribiendo<span class="pts">…</span></p>
      </div>

      <form class="entrada" @submit.prevent="enviar()">
        <input
          v-model="input" placeholder="Pregunta por equipos, jugadores, precios…"
          :disabled="cargando" maxlength="1000"
        />
        <button type="submit" :disabled="cargando || !input.trim()" aria-label="Enviar">➤</button>
      </form>
    </section>

    <button class="fab" @click="toggle" :aria-expanded="abierto" title="Asistente IA de la tienda">
      <span>{{ abierto ? '✕' : '🤖' }}</span>
      <span v-if="!abierto" class="fab-txt">Pregúntale al Profe</span>
      <span
        v-if="estado && !estado.conectado && !abierto"
        class="fab-dot" title="Ollama desconectado"
      ></span>
    </button>
  </div>
</template>

<style scoped>
.fab {
  position: fixed; right: 20px; bottom: 20px; z-index: 70;
  display: flex; align-items: center; gap: 8px;
  background: #14532d; color: #fff; border: 0; border-radius: 999px;
  padding: 14px 20px; font-weight: 800; font-size: .95rem; cursor: pointer; font-family: inherit;
  box-shadow: 0 12px 30px rgba(20, 83, 45, .45);
}
.fab:hover { background: #166534; }
.fab-dot {
  position: absolute; top: 4px; right: 8px; width: 11px; height: 11px;
  border-radius: 50%; background: #f59e0b; border: 2px solid #fff;
}
.panel {
  position: fixed; right: 20px; bottom: 86px; z-index: 70;
  width: min(400px, calc(100vw - 32px)); height: min(560px, calc(100vh - 120px));
  background: #fff; border-radius: 18px; overflow: hidden;
  display: flex; flex-direction: column;
  box-shadow: 0 24px 60px rgba(15, 23, 42, .35); border: 1px solid #e5e7eb;
  animation: pop .18s ease-out;
}
@keyframes pop { from { transform: translateY(12px) scale(.98); opacity: .5; } to { transform: none; opacity: 1; } }
.panel header {
  background: #14532d; color: #fff; padding: 12px 16px;
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
}
.titulo { display: flex; align-items: center; gap: 10px; min-width: 0; }
.avatar { font-size: 1.7rem; }
.estado { margin: 1px 0 0; font-size: .74rem; opacity: .9; display: flex; align-items: center; gap: 6px; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: #f87171; flex: none; }
.dot.on { background: #4ade80; }
.controles-panel { display: flex; align-items: center; gap: 6px; flex: none; }
.limpiar {
  background: rgba(255,255,255,.12); border: 1px solid rgba(255,255,255,.3); color: #fff;
  border-radius: 999px; padding: 5px 10px; font-size: .72rem; font-weight: 800; cursor: pointer;
  font-family: inherit;
}
.limpiar:hover { background: rgba(255,255,255,.2); }
.x { background: none; border: 0; color: #fff; font-size: 1rem; cursor: pointer; font-weight: 800; padding: 6px; }
.aviso { background: #fffbeb; color: #92400e; font-size: .8rem; padding: 9px 14px; border-bottom: 1px solid #fde68a; }
.modelo-sel {
  display: flex; align-items: center; gap: 8px; font-size: .8rem; font-weight: 700; color: #374151;
  padding: 8px 14px; border-bottom: 1px solid #f1f5f9;
}
.modelo-sel select { flex: 1; padding: 6px 8px; border: 1px solid #d1d5db; border-radius: 8px; font-family: inherit; }
.mensajes { flex: 1; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 10px; background: #f8fafc; }
.saludo p { margin: 0 0 10px; font-size: .9rem; color: #374151; line-height: 1.5; background: #fff; border: 1px solid #e5e7eb; padding: 12px; border-radius: 14px 14px 14px 4px; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chips button {
  background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; border-radius: 999px;
  padding: 7px 12px; font-size: .82rem; font-weight: 700; cursor: pointer; font-family: inherit;
}
.chips button:hover { background: #dcfce7; }
.burbuja { max-width: 85%; padding: 10px 13px; border-radius: 16px; font-size: .92rem; line-height: 1.5; }
.burbuja p { margin: 0; white-space: pre-wrap; word-break: break-word; }
.burbuja.user { align-self: flex-end; background: #16a34a; color: #fff; border-bottom-right-radius: 4px; }
.burbuja.assistant { align-self: flex-start; background: #fff; border: 1px solid #e5e7eb; color: #1f2937; border-bottom-left-radius: 4px; }
.burbuja.error { background: #fef2f2; border-color: #fecaca; color: #b91c1c; }
.escribiendo { margin: 0; font-size: .8rem; color: #6b7280; align-self: flex-start; }
.entrada { display: flex; gap: 8px; padding: 10px; border-top: 1px solid #e5e7eb; background: #fff; }
.entrada input {
  flex: 1; padding: 11px 13px; border: 1px solid #d1d5db; border-radius: 999px;
  font-family: inherit; font-size: .92rem;
}
.entrada input:focus { outline: 2px solid #86efac; border-color: #16a34a; }
.entrada button {
  width: 44px; height: 44px; border-radius: 50%; border: 0; cursor: pointer;
  background: #16a34a; color: #fff; font-size: 1.05rem;
}
.entrada button:disabled { background: #d1d5db; cursor: not-allowed; }
@media (max-width: 560px) {
  .panel { right: 12px; bottom: 78px; }
  .fab { right: 12px; bottom: 14px; padding: 13px 16px; }
  .fab-txt { display: none; }
}
</style>
