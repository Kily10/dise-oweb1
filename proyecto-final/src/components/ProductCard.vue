<script setup>
import { money } from '../services/api'
const props = defineProps({ producto: { type: Object, required: true } })
const emit = defineEmits(['add', 'detail'])
const iniciales = (s) => s.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase()
</script>

<template>
  <article class="card">
    <button class="visual" :style="{ background: producto.color, color: producto.colorTexto }" @click="emit('detail', producto)" title="Ver detalle">
      <span class="club">{{ producto.club }}</span>
      <span class="shirt">👕</span>
      <span class="dorsal" v-if="producto.dorsal">#{{ producto.dorsal }}</span>
      <span class="badge" v-if="producto.precioAnterior > producto.precio">OFERTA</span>
      <span class="badge2" v-else-if="producto.destacado">★ DESTACADA</span>
    </button>
    <div class="body">
      <p class="liga">{{ producto.liga }} · {{ producto.tipo }} {{ producto.temporada }}</p>
      <h3>{{ producto.nombre }}</h3>
      <p class="sub" v-if="producto.jugador">{{ producto.jugador }}{{ producto.dorsal ? ` · Dorsal ${producto.dorsal}` : '' }}</p>
      <div class="tallas"><span v-for="t in producto.tallas" :key="t">{{ t }}</span></div>
      <div class="row">
        <p class="precio">{{ money(producto.precio) }} <s v-if="producto.precioAnterior > producto.precio">{{ money(producto.precioAnterior) }}</s></p>
        <p class="stock" :class="{ bajo: producto.stock > 0 && producto.stock <= 5, sin: producto.stock === 0 }">
          {{ producto.stock === 0 ? 'Sin stock' : producto.stock <= 5 ? `¡Quedan ${producto.stock}!` : `${producto.stock} en stock` }}
        </p>
      </div>
      <button class="add" :disabled="producto.stock === 0" @click="emit('add', producto)">
        {{ producto.stock === 0 ? 'Agotada' : '🛒 Agregar al carrito' }}
      </button>
    </div>
  </article>
</template>

<style scoped>
.card { background:#fff; border:1px solid #e5e7eb; border-radius:16px; overflow:hidden; display:flex; flex-direction:column; transition:.2s; }
.card:hover { transform:translateY(-3px); box-shadow:0 14px 30px rgba(0,0,0,.10); }
.visual { position:relative; border:0; cursor:pointer; min-height:150px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; padding:18px; font-family:inherit; }
.club { font-weight:800; letter-spacing:.06em; text-transform:uppercase; font-size:.95rem; }
.shirt { font-size:3.2rem; line-height:1; filter:drop-shadow(0 4px 6px rgba(0,0,0,.25)); }
.dorsal { font-weight:800; font-size:1.1rem; }
.badge,.badge2 { position:absolute; top:10px; right:10px; background:#dc2626; color:#fff; font-size:.65rem; font-weight:800; padding:4px 8px; border-radius:999px; letter-spacing:.05em; }
.badge2 { background:#111827; }
.body { padding:14px 16px 16px; display:flex; flex-direction:column; gap:6px; flex:1; }
.liga { font-size:.72rem; font-weight:700; color:#16a34a; text-transform:uppercase; letter-spacing:.05em; margin:0; }
h3 { margin:0; font-size:1rem; line-height:1.3; }
.sub { margin:0; color:#6b7280; font-size:.85rem; }
.tallas { display:flex; gap:5px; flex-wrap:wrap; margin-top:2px; }
.tallas span { background:#f3f4f6; border:1px solid #e5e7eb; border-radius:6px; font-size:.72rem; font-weight:700; padding:2px 7px; }
.row { display:flex; justify-content:space-between; align-items:baseline; gap:8px; margin-top:auto; padding-top:6px; }
.precio { font-weight:800; font-size:1.08rem; margin:0; }
.precio s { color:#9ca3af; font-size:.82rem; font-weight:500; }
.stock { margin:0; font-size:.78rem; color:#16a34a; font-weight:700; }
.stock.bajo { color:#d97706; } .stock.sin { color:#dc2626; }
.add { margin-top:8px; background:#16a34a; color:#fff; border:0; border-radius:10px; padding:10px; font-weight:700; cursor:pointer; font-family:inherit; }
.add:hover:not(:disabled) { background:#15803d; } .add:disabled { background:#d1d5db; cursor:not-allowed; }
</style>
