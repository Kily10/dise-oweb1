<script setup>
import { ref, onMounted } from 'vue'
import { api, money } from '../services/api'

const emit = defineEmits(['cambio', 'notificar'])

const ESTADOS = ['Pendiente', 'Confirmado', 'Enviado', 'Entregado', 'Cancelado']
const pedidos = ref([])
const cargando = ref(false)

async function cargar() {
  cargando.value = true
  try {
    pedidos.value = await api.pedidos()
  } catch (e) {
    emit('notificar', { mensaje: 'No se pudieron cargar los pedidos: ' + e.message, tipo: 'error' })
  } finally {
    cargando.value = false
  }
}

async function cambiarEstado(pedido, estado) {
  try {
    await api.cambiarEstadoPedido(pedido.id, estado)
    emit('notificar', { mensaje: `Pedido #${pedido.id} → ${estado} 📦` })
    await cargar()
    emit('cambio')
  } catch (e) {
    emit('notificar', { mensaje: 'No se pudo cambiar el estado: ' + e.message, tipo: 'error' })
    await cargar()
  }
}

async function eliminar(pedido) {
  if (!confirm(`¿Eliminar el pedido #${pedido.id} de ${pedido.cliente}?\nEsta acción no se puede deshacer.`)) return
  try {
    await api.eliminarPedido(pedido.id)
    emit('notificar', { mensaje: `Pedido #${pedido.id} eliminado 🗑️` })
    await cargar()
    emit('cambio')
  } catch (e) {
    emit('notificar', { mensaje: 'No se pudo eliminar: ' + e.message, tipo: 'error' })
  }
}

const fecha = (iso) => new Date(iso).toLocaleString('es-CL', { dateStyle: 'medium', timeStyle: 'short' })

onMounted(cargar)
</script>

<template>
  <section>
    <div class="encabezado">
      <div>
        <h2>🧾 Pedidos</h2>
        <p class="muted">{{ pedidos.length }} pedido(s) registrados desde la tienda</p>
      </div>
      <button class="btn-refrescar" @click="cargar" :disabled="cargando">⟳ Actualizar</button>
    </div>

    <p v-if="cargando" class="muted">Cargando pedidos…</p>

    <div v-else-if="!pedidos.length" class="vacio">
      <span>🧾</span>
      <p>Todavía no hay pedidos. Cuando un cliente compre en la tienda, aparecerá aquí.</p>
    </div>

    <div v-else class="lista">
      <article v-for="p in pedidos" :key="p.id" class="pedido">
        <header>
          <div>
            <strong>#{{ p.id }}</strong>
            <small>{{ fecha(p.creadoEn) }}</small>
          </div>
          <span class="pill" :class="p.estado.toLowerCase()">{{ p.estado }}</span>
        </header>

        <div class="detalle">
          <p><strong>Cliente:</strong> {{ p.cliente }}<span v-if="p.telefono"> · {{ p.telefono }}</span></p>
          <p v-if="p.direccion"><strong>Dirección:</strong> {{ p.direccion }}</p>
          <ul>
            <li v-for="(it, i) in p.items" :key="i">
              {{ it.cantidad }} × {{ it.nombre }} <span class="muted">(talla {{ it.talla }})</span> — {{ money(it.precio * it.cantidad) }}
            </li>
          </ul>
        </div>

        <footer>
          <strong class="total">{{ money(p.total) }}</strong>
          <div class="acciones">
            <label>Estado
              <select :value="p.estado" @change="cambiarEstado(p, $event.target.value)">
                <option v-for="e in ESTADOS" :key="e" :value="e">{{ e }}</option>
              </select>
            </label>
            <button class="btn-eliminar" @click="eliminar(p)">🗑️ Eliminar</button>
          </div>
        </footer>
      </article>
    </div>
  </section>
</template>

<style scoped>
.encabezado { display: flex; justify-content: space-between; align-items: flex-end; gap: 14px; flex-wrap: wrap; margin-bottom: 14px; }
.encabezado h2 { margin: 0; }
.muted { color: #6b7280; font-size: .88rem; margin: 3px 0 0; }
.btn-refrescar {
  background: #fff; border: 1px solid #d1d5db; border-radius: 10px; padding: 9px 14px;
  font-weight: 700; cursor: pointer; font-family: inherit;
}
.btn-refrescar:hover:not(:disabled) { border-color: #16a34a; color: #166534; }
.lista { display: flex; flex-direction: column; gap: 12px; }
.pedido { background: #fff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 16px 18px; }
.pedido header { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
.pedido header small { display: block; color: #6b7280; font-size: .8rem; }
.pill { font-size: .75rem; font-weight: 800; padding: 5px 12px; border-radius: 999px; text-transform: uppercase; letter-spacing: .04em; }
.pill.pendiente { background: #fef3c7; color: #92400e; }
.pill.confirmado { background: #dbeafe; color: #1e40af; }
.pill.enviado { background: #ede9fe; color: #5b21b6; }
.pill.entregado { background: #dcfce7; color: #166534; }
.pill.cancelado { background: #fee2e2; color: #991b1b; }
.detalle p { margin: 6px 0; font-size: .92rem; }
.detalle ul { margin: 6px 0 0; padding-left: 18px; font-size: .9rem; color: #374151; }
.pedido footer {
  display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;
  border-top: 1px dashed #e5e7eb; margin-top: 12px; padding-top: 12px;
}
.total { font-size: 1.2rem; }
.acciones { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.acciones label { font-size: .82rem; font-weight: 700; color: #6b7280; display: flex; gap: 6px; align-items: center; }
.acciones select { padding: 8px 10px; border: 1px solid #d1d5db; border-radius: 9px; font-family: inherit; font-weight: 700; }
.btn-eliminar {
  border: 1px solid #e5e7eb; background: #fff; border-radius: 9px; padding: 8px 12px;
  font-weight: 700; cursor: pointer; font-family: inherit; color: #dc2626; font-size: .88rem;
}
.btn-eliminar:hover { border-color: #fca5a5; background: #fef2f2; }
.vacio { text-align: center; padding: 44px 20px; border: 2px dashed #d1d5db; border-radius: 14px; background: #fff; }
.vacio span { font-size: 2.6rem; }
</style>
