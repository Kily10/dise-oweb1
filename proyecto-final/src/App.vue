<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { api, money } from './services/api'
import ProductCard from './components/ProductCard.vue'
import ProductoModal from './components/ProductoModal.vue'
import CarritoDrawer from './components/CarritoDrawer.vue'
import AsistenteIA from './components/AsistenteIA.vue'
import AdminProductos from './components/AdminProductos.vue'
import AdminPedidos from './components/AdminPedidos.vue'

// ---------- navegación ----------
const vista = ref('tienda') // 'tienda' | 'admin' | 'pedidos'

const oscuro = ref(document.documentElement.getAttribute('data-theme') === 'oscuro')
function alternarTema() {
  oscuro.value = !oscuro.value
  const tema = oscuro.value ? 'oscuro' : 'claro'
  document.documentElement.setAttribute('data-theme', tema)
  localStorage.setItem('cancha10:tema', tema)
}

// ---------- catálogo ----------
const productos = ref([])
const ligas = ref([])
const tipos = ref([])
const filtros = ref({ q: '', liga: '', tipo: '', orden: '' })
const cargando = ref(false)
const stats = ref(null)
const productoSel = ref(null)

function actualizarOpciones(todos) {
  ligas.value = [...new Set(todos.map(p => p.liga).filter(Boolean))].sort()
  tipos.value = [...new Set(todos.map(p => p.tipo).filter(Boolean))].sort()
}

async function cargarTienda() {
  cargando.value = true
  try {
    const datos = await api.productos(filtros.value)
    productos.value = datos
    if (!hayFiltros.value) actualizarOpciones(datos)
  }
  catch (e) { toast('No se pudo cargar el catálogo: ' + e.message, 'error') }
  finally { cargando.value = false }
}

async function cargarOpciones() {
  try { actualizarOpciones(await api.productos()) }
  catch { /* silencioso: los selects quedan vacíos */ }
}

async function cargarStats() {
  try { stats.value = await api.stats() } catch { /* silencioso */ }
}

function onAdminCambio() { cargarTienda(); cargarOpciones(); cargarStats() }

let debounce
watch(filtros, () => { clearTimeout(debounce); debounce = setTimeout(cargarTienda, 200) }, { deep: true })

const hayFiltros = computed(() => filtros.value.q || filtros.value.liga || filtros.value.tipo || filtros.value.orden)
function limpiarFiltros() { filtros.value = { q: '', liga: '', tipo: '', orden: '' } }
function irACatalogo() { document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' }) }

// ---------- carrito (persistente en localStorage) ----------
const carrito = ref(JSON.parse(localStorage.getItem('cancha10:carrito') || '[]'))
const carritoAbierto = ref(false)
const totalItems = computed(() => carrito.value.reduce((s, i) => s + i.cantidad, 0))

function guardarCarrito() { localStorage.setItem('cancha10:carrito', JSON.stringify(carrito.value)) }

function agregarAlCarrito(producto, talla, cantidad = 1) {
  const existente = carrito.value.find(i => i.id === producto.id && i.talla === talla)
  const max = Math.max(1, producto.stock)
  if (existente) {
    const nueva = Math.min(max, existente.cantidad + cantidad)
    if (nueva === existente.cantidad && existente.cantidad >= max) {
      toast('Ya alcanzaste el stock máximo de este producto', 'error')
      return
    }
    existente.cantidad = nueva
  } else {
    carrito.value.push({
      id: producto.id, nombre: producto.nombre, precio: producto.precio,
      talla, cantidad: Math.min(cantidad, max), tallas: producto.tallas,
      club: producto.club, color: producto.color, colorTexto: producto.colorTexto,
      stock: producto.stock,
    })
  }
  guardarCarrito()
  toast(`✅ ${producto.nombre} (talla ${talla}) agregado al carrito`)
}

function agregarRapido(producto) {
  agregarAlCarrito(producto, producto.tallas.includes('M') ? 'M' : producto.tallas[0])
}

function cambiarCantidad(key, cant) {
  const it = carrito.value.find(i => `${i.id}:${i.talla}` === key)
  if (!it) return
  it.cantidad = Math.min(Math.max(1, cant), Math.max(1, it.stock || 99))
  guardarCarrito()
}

function cambiarTalla(key, nuevaTalla) {
  const it = carrito.value.find(i => `${i.id}:${i.talla}` === key)
  if (!it || it.talla === nuevaTalla) return
  const destino = carrito.value.find(i => i.id === it.id && i.talla === nuevaTalla)
  if (destino) {
    destino.cantidad = Math.min(Math.max(1, destino.stock || 99), destino.cantidad + it.cantidad)
    carrito.value = carrito.value.filter(i => i !== it)
  } else {
    it.talla = nuevaTalla
  }
  guardarCarrito()
}

function quitarItem(key) {
  carrito.value = carrito.value.filter(i => `${i.id}:${i.talla}` !== key)
  guardarCarrito()
}

function onPedidoCreado(pedido) {
  carrito.value = []
  guardarCarrito()
  cargarTienda(); cargarOpciones(); cargarStats()
  toast(`🎉 Pedido #${pedido.id} registrado por ${money(pedido.total)}`)
}

// ---------- toasts ----------
const toasts = ref([])
function toast(mensaje, tipo = 'ok') {
  const id = Date.now() + Math.random()
  toasts.value.push({ id, mensaje, tipo })
  setTimeout(() => { toasts.value = toasts.value.filter(t => t.id !== id) }, 4000)
}
function notificar({ mensaje, tipo }) { toast(mensaje, tipo) }

onMounted(() => { cargarTienda(); cargarStats() })
</script>

<template>
  <div class="app">
    <!-- ======= Header ======= -->
    <header class="topbar">
      <div class="contenedor topbar-interna">
        <button class="brand" @click="vista = 'tienda'">
          <span class="brand-ball">⚽</span>
          <span>CANCHA <strong>10</strong></span>
        </button>

        <nav class="nav">
          <button :class="{ activo: vista === 'tienda' }" @click="vista = 'tienda'">👕 Tienda</button>
          <button :class="{ activo: vista === 'admin' }" @click="vista = 'admin'">⚙️ Admin</button>
          <button :class="{ activo: vista === 'pedidos' }" @click="vista = 'pedidos'">🧾 Pedidos</button>
        </nav>

        <button
          class="theme-btn" @click="alternarTema"
          :title="oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'"
          :aria-label="oscuro ? 'Modo claro' : 'Modo oscuro'"
        >{{ oscuro ? '☀️' : '🌙' }}</button>

        <button class="cart-btn" @click="carritoAbierto = true" title="Abrir carrito">
          🛒 <span class="cart-txt">Carrito</span>
          <span v-if="totalItems" class="badge">{{ totalItems }}</span>
        </button>
      </div>
    </header>

    <main class="contenedor">
      <!-- ======= VISTA TIENDA ======= -->
      <template v-if="vista === 'tienda'">
        <section class="hero">
          <div class="hero-copy">
            <p class="hero-kicker">Tienda oficial · Temporada 2024/25</p>
            <h1>Poleras de fútbol que se sienten <em>en la cancha</em></h1>
            <p class="hero-sub">
              Locales, visitas y retro de tus clubes y selecciones favoritas — con tallas, stock en vivo
              y un asistente IA que te ayuda a elegir la tuya. 🤖
            </p>
            <div class="hero-cta">
              <button class="btn-hero" @click="irACatalogo">Ver catálogo ↓</button>
              <span class="hero-mini" v-if="stats">
                {{ stats.productos }} modelos · {{ stats.stockTotal }} en stock
              </span>
            </div>
          </div>
          <div class="hero-art" aria-hidden="true">
            <span class="camisa c1">👕</span>
            <span class="camisa c2">👕</span>
            <span class="camisa c3">👕</span>
            <span class="pelota">⚽</span>
          </div>
        </section>

        <section id="catalogo" class="catalogo">
          <div class="toolbar">
            <input
              v-model="filtros.q" class="buscador"
              placeholder="🔍 Buscar por equipo, jugador, liga…"
            />
            <select v-model="filtros.liga">
              <option value="">Todas las ligas</option>
              <option v-for="l in ligas" :key="l" :value="l">{{ l }}</option>
            </select>
            <select v-model="filtros.tipo">
              <option value="">Todos los tipos</option>
              <option v-for="t in tipos" :key="t" :value="t">{{ t }}</option>
            </select>
            <select v-model="filtros.orden">
              <option value="">Orden: destacados primero</option>
              <option value="precio-asc">Precio: menor a mayor</option>
              <option value="precio-desc">Precio: mayor a menor</option>
              <option value="nombre">Nombre A–Z</option>
            </select>
            <button v-if="hayFiltros" class="btn-limpiar" @click="limpiarFiltros">✕ Limpiar</button>
          </div>

          <p class="conteo">
            {{ cargando ? 'Cargando…' : `${productos.length} producto(s)` }}
            <span v-if="hayFiltros">con los filtros aplicados</span>
          </p>

          <div v-if="!cargando && productos.length" class="grid">
            <ProductCard
              v-for="p in productos" :key="p.id" :producto="p"
              @add="agregarRapido" @detail="productoSel = $event"
            />
          </div>

          <div v-else-if="!cargando" class="sin-resultados">
            <span>🔍</span>
            <h3>Sin resultados</h3>
            <p>No encontramos poleras con esos criterios. Prueba limpiando los filtros.</p>
            <button class="btn-hero oscuro" @click="limpiarFiltros">Limpiar filtros</button>
          </div>
        </section>
      </template>

      <!-- ======= VISTA ADMIN ======= -->
      <template v-else-if="vista === 'admin'">
        <section v-if="stats" class="stats-grid">
          <div class="stat"><span>👕</span><strong>{{ stats.productos }}</strong><small>Productos</small></div>
          <div class="stat"><span>📦</span><strong>{{ stats.stockTotal }}</strong><small>Stock total</small></div>
          <div class="stat"><span>💰</span><strong>{{ money(stats.valorInventario) }}</strong><small>Valor inventario</small></div>
          <div class="stat"><span>🧾</span><strong>{{ stats.pedidosActivos }}</strong><small>Pedidos activos</small></div>
          <div class="stat"><span>📈</span><strong>{{ money(stats.ingresos) }}</strong><small>Ingresos</small></div>
        </section>

        <AdminProductos @cambio="onAdminCambio" @notificar="notificar" />
      </template>

      <!-- ======= VISTA PEDIDOS ======= -->
      <template v-else>
        <AdminPedidos @cambio="cargarStats" @notificar="notificar" />
      </template>
    </main>

    <footer class="pie">
      <div class="contenedor pie-interna">
        <span>⚽ <strong>CANCHA 10</strong> — Proyecto final · Vue 3 + Express + Ollama</span>
        <a href="https://github.com/Kily10/dise-oweb1" target="_blank" rel="noopener" class="github-link">Puedes ver el proyecto y sus archivos aquí</a>
      </div>
    </footer>

    <!-- ======= Modales / drawer / asistente ======= -->
    <ProductoModal
      v-if="productoSel"
      :producto="productoSel"
      @close="productoSel = null"
      @add="agregarAlCarrito"
    />

    <CarritoDrawer
      :carrito="carrito"
      :abierto="carritoAbierto"
      @close="carritoAbierto = false"
      @cambiar-cantidad="cambiarCantidad"
      @cambiar-talla="cambiarTalla"
      @quitar="quitarItem"
      @pedido-creado="onPedidoCreado"
    />

    <AsistenteIA />

    <!-- ======= Toasts ======= -->
    <div class="toasts">
      <div v-for="t in toasts" :key="t.id" class="toast" :class="t.tipo">{{ t.mensaje }}</div>
    </div>
  </div>
</template>

<style scoped>
.contenedor { max-width: 1180px; margin: 0 auto; padding: 0 18px; }

/* Header */
.topbar {
  position: sticky; top: 0; z-index: 50;
  background: #0c1f14; color: #fff;
  box-shadow: 0 4px 18px rgba(0,0,0,.35);
}
.topbar-interna { display: flex; align-items: center; gap: 18px; padding-top: 12px; padding-bottom: 12px; }
.brand {
  display: flex; align-items: center; gap: 9px; background: none; border: 0; color: #fff;
  font-size: 1.25rem; font-weight: 700; letter-spacing: .03em; cursor: pointer; font-family: inherit;
}
.brand strong { color: #4ade80; }
.brand-ball { font-size: 1.5rem; display: inline-block; animation: girar 9s linear infinite; }
@keyframes girar { to { transform: rotate(360deg); } }
.nav { display: flex; gap: 6px; margin-left: 8px; }
.nav button {
  background: transparent; border: 1px solid transparent; color: #d1fae5;
  padding: 8px 14px; border-radius: 999px; font-weight: 700; cursor: pointer; font-family: inherit; font-size: .92rem;
}
.nav button:hover { background: rgba(255,255,255,.08); }
.nav button.activo { background: #16a34a; color: #fff; }
.theme-btn {
  margin-left: auto;
  background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.25); color: #fff;
  border-radius: 999px; padding: 8px 12px; font-size: 1rem; font-weight: 800; cursor: pointer; font-family: inherit;
}
.theme-btn:hover { background: rgba(255,255,255,.2); }
.cart-btn {
  position: relative;
  background: #16a34a; color: #fff; border: 0; border-radius: 999px;
  padding: 9px 16px; font-weight: 800; cursor: pointer; font-family: inherit;
}
.cart-btn:hover { background: #15803d; }
.badge {
  position: absolute; top: -6px; right: -4px; min-width: 22px; height: 22px;
  background: #facc15; color: #111827; border-radius: 999px;
  font-size: .75rem; font-weight: 900; display: flex; align-items: center; justify-content: center; padding: 0 5px;
}

/* Hero */
.hero {
  margin-top: 22px; border-radius: 22px; overflow: hidden; position: relative;
  background:
    radial-gradient(600px 300px at 85% 20%, rgba(74, 222, 128, .28), transparent 60%),
    linear-gradient(120deg, #0c1f14, #14532d 55%, #166534);
  color: #fff; padding: 42px 40px;
  display: flex; justify-content: space-between; align-items: center; gap: 24px;
}
.hero::after {
  content: ''; position: absolute; inset: 0; pointer-events: none; opacity: .14;
  background: repeating-linear-gradient(90deg, transparent 0 118px, #fff 118px 120px);
}
.hero-copy { max-width: 560px; position: relative; z-index: 1; }
.hero-kicker { margin: 0 0 10px; font-size: .78rem; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; color: #86efac; }
.hero h1 { margin: 0; font-size: clamp(1.8rem, 4vw, 2.7rem); line-height: 1.12; }
.hero h1 em { color: #4ade80; font-style: normal; }
.hero-sub { margin: 14px 0 0; color: #d1fae5; font-size: 1.02rem; line-height: 1.55; }
.hero-cta { display: flex; align-items: center; gap: 14px; margin-top: 22px; flex-wrap: wrap; }
.btn-hero {
  background: #facc15; color: #111827; border: 0; border-radius: 12px; padding: 12px 20px;
  font-weight: 900; cursor: pointer; font-family: inherit; font-size: .98rem;
}
.btn-hero:hover { background: #fde047; }
.btn-hero.oscuro { background: #14532d; color: #fff; }
.hero-mini { font-size: .88rem; color: #bbf7d0; font-weight: 700; }
.hero-art { position: relative; z-index: 1; font-size: 5rem; display: flex; gap: 6px; align-items: flex-end; }
.camisa { filter: drop-shadow(0 10px 14px rgba(0,0,0,.4)); }
.c1 { transform: rotate(-8deg) translateY(8px); font-size: 4rem; }
.c2 { font-size: 5.4rem; }
.c3 { transform: rotate(8deg) translateY(8px); font-size: 4rem; }
.pelota { position: absolute; top: -8px; right: -6px; font-size: 2.2rem; animation: girar 12s linear infinite; }

/* Toolbar catálogo */
.catalogo { margin-top: 26px; scroll-margin-top: 84px; }
.toolbar { display: flex; gap: 10px; flex-wrap: wrap; }
.toolbar .buscador {
  flex: 1 1 260px; padding: 11px 14px; border: 1px solid #d1d5db; border-radius: 12px;
  font-size: .95rem; background: #fff;
}
.toolbar select {
  padding: 11px 12px; border: 1px solid #d1d5db; border-radius: 12px; background: #fff;
  font-weight: 600; font-size: .92rem; cursor: pointer;
}
.toolbar input:focus, .toolbar select:focus { outline: 2px solid #86efac; border-color: #16a34a; }
.btn-limpiar {
  background: #fff; border: 1px solid #d1d5db; border-radius: 12px; padding: 11px 14px;
  font-weight: 700; cursor: pointer; font-family: inherit;
}
.btn-limpiar:hover { border-color: #fca5a5; color: #b91c1c; }
.conteo { color: #6b7280; font-size: .88rem; margin: 12px 2px 14px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(245px, 1fr)); gap: 18px; padding-bottom: 10px; }
.sin-resultados {
  text-align: center; padding: 52px 20px; background: #fff; border: 2px dashed #d1d5db; border-radius: 16px;
  display: flex; flex-direction: column; align-items: center; gap: 6px;
}
.sin-resultados span { font-size: 2.6rem; }
.sin-resultados h3 { margin: 4px 0 0; }
.sin-resultados p { color: #6b7280; margin: 0 0 10px; }

/* Stats admin */
.stats-grid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 14px; margin: 24px 0 20px;
}
.stat {
  background: #fff; border: 1px solid #e5e7eb; border-top: 4px solid #16a34a;
  border-radius: 14px; padding: 16px; display: flex; flex-direction: column; gap: 2px;
}
.stat span { font-size: 1.4rem; }
.stat strong { font-size: 1.35rem; }
.stat small { color: #6b7280; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; font-size: .72rem; }

/* Footer */
.pie { margin-top: 48px; border-top: 1px solid #e5e7eb; background: #0c1f14; color: #d1fae5; }
.pie-interna {
  display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap;
  padding-top: 18px; padding-bottom: 20px; font-size: .88rem;
}
.pie .muted { color: #86efac; }

.github-link {
  color: #fff; text-decoration: underline; font-weight: 700; opacity: .95;
}
.github-link:hover { opacity: 1; text-decoration-color: #4ade80; }

/* Toasts */
.toasts {
  position: fixed; left: 50%; bottom: 22px; transform: translateX(-50%);
  z-index: 90; display: flex; flex-direction: column; gap: 8px; align-items: center;
  width: min(92vw, 520px); pointer-events: none;
}
.toast {
  background: #14532d; color: #fff; padding: 12px 18px; border-radius: 12px;
  font-weight: 700; font-size: .92rem; box-shadow: 0 12px 30px rgba(0,0,0,.3);
  animation: pop .2s ease-out; text-align: center;
}
.toast.error { background: #b91c1c; }
@keyframes pop { from { transform: translateY(10px); opacity: .4; } to { transform: none; opacity: 1; } }

@media (max-width: 720px) {
  .hero { padding: 30px 22px; }
  .hero-art { display: none; }
  .cart-txt { display: none; }
  .nav button { padding: 8px 10px; font-size: .85rem; }
}
</style>
