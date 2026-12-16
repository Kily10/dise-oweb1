<script setup>
import { ref, watch, onMounted } from 'vue'
import { api, money } from '../services/api'
import FormProductoModal from './FormProductoModal.vue'

const emit = defineEmits(['cambio', 'notificar'])

const productos = ref([])
const busqueda = ref('')
const cargando = ref(false)
const mostrarForm = ref(false)
const editando = ref(null)
const guardando = ref(false)
const erroresForm = ref([])

let debounce
watch(busqueda, () => { clearTimeout(debounce); debounce = setTimeout(cargar, 250) })

async function cargar() {
  cargando.value = true
  try {
    productos.value = await api.productos({ q: busqueda.value })
  } catch (e) {
    emit('notificar', { mensaje: 'No se pudo cargar el catálogo: ' + e.message, tipo: 'error' })
  } finally {
    cargando.value = false
  }
}

function nuevo() {
  editando.value = null
  erroresForm.value = []
  mostrarForm.value = true
}

function editar(p) {
  editando.value = p
  erroresForm.value = []
  mostrarForm.value = true
}

async function guardar(datos) {
  guardando.value = true
  erroresForm.value = []
  try {
    if (editando.value) {
      await api.editarProducto(editando.value.id, datos)
      emit('notificar', { mensaje: `“${datos.nombre}” actualizado ✅` })
    } else {
      await api.crearProducto(datos)
      emit('notificar', { mensaje: `“${datos.nombre}” agregado al catálogo ✅` })
    }
    mostrarForm.value = false
    await cargar()
    emit('cambio')
  } catch (e) {
    erroresForm.value = e.errores?.length ? e.errores : [e.message]
  } finally {
    guardando.value = false
  }
}

async function eliminar(p) {
  if (!confirm(`¿Eliminar “${p.nombre}” del catálogo?\nEsta acción no se puede deshacer.`)) return
  try {
    await api.eliminarProducto(p.id)
    emit('notificar', { mensaje: `“${p.nombre}” eliminado 🗑️` })
    await cargar()
    emit('cambio')
  } catch (e) {
    emit('notificar', { mensaje: 'No se pudo eliminar: ' + e.message, tipo: 'error' })
  }
}

onMounted(cargar)
</script>

<template>
  <section class="panel-admin">
    <div class="toolbar">
      <div>
        <h2>📦 Productos</h2>
        <p class="muted">{{ productos.length }} producto(s) · CRUD completo (crear, leer, editar, eliminar)</p>
      </div>
      <div class="acciones">
        <input v-model="busqueda" placeholder="🔍 Buscar por nombre, club, jugador…" />
        <button class="btn-nuevo" @click="nuevo">＋ Nuevo producto</button>
      </div>
    </div>

    <p v-if="cargando" class="muted">Cargando…</p>

    <div v-else-if="!productos.length" class="vacio">
      <span>👕</span>
      <p>No hay productos que coincidan.</p>
      <button class="btn-nuevo" @click="nuevo">＋ Crear el primero</button>
    </div>

    <div v-else class="tabla-wrap">
      <table>
        <thead>
          <tr>
            <th>Producto</th><th>Liga</th><th>Precio</th><th>Stock</th><th>Tallas</th><th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in productos" :key="p.id">
            <td>
              <div class="prod">
                <span class="dot-color" :style="{ background: p.color }">👕</span>
                <div>
                  <strong>{{ p.nombre }}</strong>
                  <small>{{ p.club }} · {{ p.tipo }} {{ p.temporada }}<span v-if="p.destacado"> · ★ destacada</span></small>
                </div>
              </div>
            </td>
            <td>{{ p.liga || '—' }}</td>
            <td>
              <strong>{{ money(p.precio) }}</strong>
              <small v-if="p.precioAnterior > p.precio" class="antes">{{ money(p.precioAnterior) }}</small>
            </td>
            <td>
              <span class="stock-pill" :class="{ bajo: p.stock > 0 && p.stock <= 5, sin: p.stock === 0 }">
                {{ p.stock === 0 ? 'Sin stock' : p.stock }}
              </span>
            </td>
            <td class="tallas">{{ p.tallas.join(' · ') }}</td>
            <td class="acciones-fila">
              <button class="btn-editar" @click="editar(p)">✏️ Editar</button>
              <button class="btn-eliminar" @click="eliminar(p)">🗑️ Eliminar</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <FormProductoModal
      v-if="mostrarForm"
      :key="editando?.id || 'nuevo'"
      :producto="editando"
      :guardando="guardando"
      :errores="erroresForm"
      @close="mostrarForm = false"
      @guardar="guardar"
    />
  </section>
</template>

<style scoped>
.toolbar {
  display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap;
  margin-bottom: 14px;
}
.toolbar h2 { margin: 0; }
.muted { color: #6b7280; font-size: .88rem; margin: 3px 0 0; }
.acciones { display: flex; gap: 10px; flex-wrap: wrap; }
.acciones input {
  padding: 10px 13px; border: 1px solid #d1d5db; border-radius: 10px; font-family: inherit;
  min-width: 260px; font-size: .95rem;
}
.acciones input:focus { outline: 2px solid #86efac; border-color: #16a34a; }
.btn-nuevo {
  background: #14532d; color: #fff; border: 0; border-radius: 10px; padding: 10px 16px;
  font-weight: 800; cursor: pointer; font-family: inherit;
}
.btn-nuevo:hover { background: #166534; }
.tabla-wrap { overflow-x: auto; border: 1px solid #e5e7eb; border-radius: 14px; background: #fff; }
table { border-collapse: collapse; width: 100%; min-width: 680px; }
th, td { padding: 12px 14px; text-align: left; border-bottom: 1px solid #f1f5f9; font-size: .92rem; vertical-align: middle; }
th { background: #f8fafc; font-size: .78rem; text-transform: uppercase; letter-spacing: .04em; color: #6b7280; }
tbody tr:hover { background: #f8fdf9; }
.prod { display: flex; align-items: center; gap: 11px; }
.prod small { display: block; color: #6b7280; font-size: .8rem; }
.dot-color {
  width: 42px; height: 42px; border-radius: 10px; flex: none;
  display: flex; align-items: center; justify-content: center; font-size: 1.3rem;
}
.antes { display: block; color: #9ca3af; text-decoration: line-through; font-size: .78rem; }
.stock-pill { background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; padding: 4px 10px; border-radius: 999px; font-weight: 800; font-size: .82rem; }
.stock-pill.bajo { background: #fffbeb; color: #92400e; border-color: #fde68a; }
.stock-pill.sin { background: #fef2f2; color: #b91c1c; border-color: #fecaca; }
.tallas { color: #4b5563; font-weight: 600; white-space: nowrap; }
.acciones-fila { white-space: nowrap; text-align: right; }
.btn-editar, .btn-eliminar {
  border: 1px solid #e5e7eb; background: #fff; border-radius: 9px; padding: 7px 11px;
  font-weight: 700; cursor: pointer; font-family: inherit; font-size: .85rem;
}
.btn-editar:hover { border-color: #16a34a; color: #166534; }
.btn-eliminar { color: #dc2626; margin-left: 6px; }
.btn-eliminar:hover { border-color: #fca5a5; background: #fef2f2; }
.vacio { text-align: center; padding: 44px 20px; border: 2px dashed #d1d5db; border-radius: 14px; background: #fff; }
.vacio span { font-size: 2.6rem; }
</style>
