<script setup>
import { ref, computed } from 'vue'
import { api, money } from '../services/api'

const props = defineProps({
  carrito: { type: Array, required: true },
  abierto: { type: Boolean, default: false },
})
const emit = defineEmits(['close', 'cambiarCantidad', 'cambiarTalla', 'quitar', 'pedido-creado'])

const form = ref({ cliente: '', telefono: '', direccion: '' })
const enviando = ref(false)
const error = ref('')
const pedido = ref(null)

const total = computed(() => props.carrito.reduce((s, i) => s + i.precio * i.cantidad, 0))

async function confirmar() {
  error.value = ''
  if (!form.value.cliente.trim()) { error.value = 'Ingresa tu nombre para registrar el pedido.'; return }
  enviando.value = true
  try {
    const p = await api.crearPedido({
      cliente: form.value.cliente,
      telefono: form.value.telefono,
      direccion: form.value.direccion,
      items: props.carrito.map(i => ({ id: i.id, nombre: i.nombre, talla: i.talla, cantidad: i.cantidad })),
    })
    pedido.value = p
    emit('pedido-creado', p)
  } catch (e) {
    error.value = e.message
  } finally {
    enviando.value = false
  }
}

function cerrar() {
  emit('close')
  setTimeout(() => { pedido.value = null; error.value = '' }, 300)
}
</script>

<template>
  <div v-if="abierto" class="backdrop" @click.self="cerrar">
    <aside class="drawer">
      <header>
        <h2>🛒 Tu carrito</h2>
        <button class="x" @click="cerrar" aria-label="Cerrar">✕</button>
      </header>

      <!-- Pedido confirmado -->
      <div v-if="pedido" class="confirmacion">
        <span class="ok">✅</span>
        <h3>¡Pedido registrado!</h3>
        <p>Pedido <strong>#{{ pedido.id }}</strong> por <strong>{{ money(pedido.total) }}</strong></p>
        <p class="muted">Estado: {{ pedido.estado }}. Te contactaremos para coordinar la entrega.</p>
        <button class="btn-primario" @click="cerrar">Seguir comprando</button>
      </div>

      <!-- Carrito vacío -->
      <div v-else-if="!carrito.length" class="vacio">
        <span>🧺</span>
        <p>Tu carrito está vacío.</p>
        <p class="muted">Agrega una polera desde el catálogo y vuelve aquí para pedirla.</p>
        <button class="btn-primario" @click="cerrar">Ver catálogo</button>
      </div>

      <!-- Ítems + checkout -->
      <template v-else>
        <ul class="items">
          <li v-for="it in carrito" :key="it.id + ':' + it.talla" class="item">
            <div class="mini" :style="{ background: it.color, color: it.colorTexto }">👕</div>
            <div class="info">
              <p class="nombre">{{ it.nombre }}</p>
              <p class="precio-u">{{ money(it.precio) }} c/u</p>
              <div class="controles">
                <label>Talla
                  <select :value="it.talla" @change="emit('cambiarTalla', it.id + ':' + it.talla, $event.target.value)">
                    <option v-for="t in it.tallas" :key="t" :value="t">{{ t }}</option>
                  </select>
                </label>
                <div class="stepper">
                  <button @click="emit('cambiarCantidad', it.id + ':' + it.talla, it.cantidad - 1)" :disabled="it.cantidad <= 1">−</button>
                  <span>{{ it.cantidad }}</span>
                  <button @click="emit('cambiarCantidad', it.id + ':' + it.talla, it.cantidad + 1)">+</button>
                </div>
              </div>
            </div>
            <div class="derecha">
              <p class="subtotal">{{ money(it.precio * it.cantidad) }}</p>
              <button class="quitar" @click="emit('quitar', it.id + ':' + it.talla)">Quitar</button>
            </div>
          </li>
        </ul>

        <form class="checkout" @submit.prevent="confirmar">
          <h3>Datos de entrega</h3>
          <label>Nombre *
            <input v-model="form.cliente" placeholder="Ej: María González" maxlength="80" />
          </label>
          <label>Teléfono
            <input v-model="form.telefono" placeholder="+56 9 ..." maxlength="30" />
          </label>
          <label>Dirección
            <input v-model="form.direccion" placeholder="Calle, número, comuna" maxlength="200" />
          </label>

          <p v-if="error" class="error">{{ error }}</p>

          <div class="total-row">
            <span>Total</span><strong>{{ money(total) }}</strong>
          </div>
          <button class="btn-primario grande" type="submit" :disabled="enviando">
            {{ enviando ? 'Registrando pedido…' : 'Confirmar pedido' }}
          </button>
          <p class="muted nota">Sin pago en línea: el stock se descuenta al confirmar y coordinamos el pago por chat.</p>
        </form>
      </template>
    </aside>
  </div>
</template>

<style scoped>
.backdrop { position: fixed; inset: 0; background: rgba(15, 23, 42, .55); z-index: 60; }
.drawer {
  position: absolute; top: 0; right: 0; height: 100%; width: min(430px, 94vw);
  background: #fff; display: flex; flex-direction: column;
  box-shadow: -16px 0 40px rgba(0,0,0,.25); animation: entrar .2s ease-out;
  overflow-y: auto;
}
@keyframes entrar { from { transform: translateX(40px); opacity: .4; } to { transform: none; opacity: 1; } }
header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 18px; border-bottom: 1px solid #e5e7eb; position: sticky; top: 0; background: #fff; z-index: 1;
}
header h2 { margin: 0; font-size: 1.15rem; }
.x { width: 34px; height: 34px; border-radius: 50%; border: 0; background: #f3f4f6; font-weight: 800; cursor: pointer; }
.items { list-style: none; margin: 0; padding: 8px 18px; }
.item { display: flex; gap: 12px; padding: 14px 0; border-bottom: 1px solid #f1f5f9; }
.mini {
  width: 58px; height: 58px; border-radius: 12px; flex: none;
  display: flex; align-items: center; justify-content: center; font-size: 1.7rem;
}
.info { flex: 1; min-width: 0; }
.nombre { margin: 0; font-weight: 700; font-size: .92rem; line-height: 1.3; }
.precio-u { margin: 2px 0 8px; font-size: .82rem; color: #6b7280; }
.controles { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
.controles label { font-size: .78rem; font-weight: 700; color: #6b7280; display: flex; gap: 4px; align-items: center; }
.controles select { padding: 5px 6px; border: 1px solid #e5e7eb; border-radius: 8px; font-family: inherit; font-weight: 700; }
.stepper { display: flex; align-items: center; gap: 3px; border: 1px solid #e5e7eb; border-radius: 8px; padding: 2px; }
.stepper button { width: 26px; height: 26px; border: 0; border-radius: 6px; background: #f3f4f6; font-weight: 800; cursor: pointer; font-family: inherit; }
.stepper button:disabled { opacity: .4; cursor: not-allowed; }
.stepper span { min-width: 28px; text-align: center; font-weight: 800; font-size: .9rem; }
.derecha { text-align: right; flex: none; }
.subtotal { margin: 0; font-weight: 800; }
.quitar { background: none; border: 0; color: #dc2626; font-size: .78rem; font-weight: 700; cursor: pointer; padding: 4px 0; font-family: inherit; }
.checkout { padding: 16px 18px 22px; display: flex; flex-direction: column; gap: 10px; }
.checkout h3 { margin: 4px 0 2px; font-size: 1rem; }
.checkout label { display: flex; flex-direction: column; gap: 4px; font-size: .82rem; font-weight: 700; color: #374151; }
.checkout input {
  padding: 10px 12px; border: 1px solid #d1d5db; border-radius: 10px; font-family: inherit; font-size: .95rem;
}
.checkout input:focus { outline: 2px solid #86efac; border-color: #16a34a; }
.error { background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; padding: 10px 12px; border-radius: 10px; font-size: .88rem; margin: 0; }
.total-row { display: flex; justify-content: space-between; align-items: baseline; font-size: 1.05rem; border-top: 1px dashed #d1d5db; padding-top: 12px; }
.total-row strong { font-size: 1.35rem; }
.btn-primario {
  background: #16a34a; color: #fff; border: 0; border-radius: 10px; padding: 10px 16px;
  font-weight: 800; cursor: pointer; font-family: inherit;
}
.btn-primario:hover:not(:disabled) { background: #15803d; }
.btn-primario:disabled { opacity: .6; cursor: wait; }
.btn-primario.grande { width: 100%; padding: 13px; font-size: 1rem; }
.muted { color: #6b7280; font-size: .85rem; }
.nota { margin: 0; text-align: center; }
.vacio, .confirmacion { padding: 40px 24px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 8px; }
.vacio span, .confirmacion .ok { font-size: 3rem; }
.vacio p, .confirmacion p { margin: 0; }
.confirmacion h3 { margin: 0; }
</style>
