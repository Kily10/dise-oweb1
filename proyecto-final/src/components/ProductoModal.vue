<script setup>
import { ref } from 'vue'
import { money } from '../services/api'

const props = defineProps({ producto: { type: Object, required: true } })
const emit = defineEmits(['close', 'add'])

const talla = ref(props.producto.tallas.includes('M') ? 'M' : props.producto.tallas[0])
const cantidad = ref(1)

function agregar() {
  emit('add', props.producto, talla.value, cantidad.value)
  emit('close')
}
</script>

<template>
  <div class="backdrop" @click.self="emit('close')">
    <div class="modal">
      <button class="x" @click="emit('close')" aria-label="Cerrar">✕</button>

      <div class="visual" :style="{ background: producto.color, color: producto.colorTexto }">
        <span class="club">{{ producto.club }}</span>
        <span class="shirt">👕</span>
        <span class="dorsal" v-if="producto.dorsal">#{{ producto.dorsal }}</span>
      </div>

      <div class="contenido">
        <p class="liga">{{ producto.liga }} · {{ producto.tipo }} {{ producto.temporada }}</p>
        <h2>{{ producto.nombre }}</h2>
        <p class="sub" v-if="producto.jugador">
          {{ producto.jugador }}{{ producto.dorsal ? ` · Dorsal ${producto.dorsal}` : '' }}
        </p>
        <p class="desc" v-if="producto.descripcion">{{ producto.descripcion }}</p>

        <p class="lbl">Talla</p>
        <div class="tallas">
          <button
            v-for="t in producto.tallas" :key="t"
            :class="{ sel: talla === t }"
            @click="talla = t"
          >{{ t }}</button>
        </div>

        <div class="fila-final">
          <div>
            <p class="lbl">Cantidad</p>
            <div class="stepper">
              <button @click="cantidad = Math.max(1, cantidad - 1)" :disabled="cantidad <= 1">−</button>
              <span>{{ cantidad }}</span>
              <button @click="cantidad = Math.min(producto.stock || 1, cantidad + 1)" :disabled="cantidad >= producto.stock">+</button>
            </div>
          </div>
          <div class="precio-box">
            <p class="precio">{{ money(producto.precio) }}</p>
            <s v-if="producto.precioAnterior > producto.precio">{{ money(producto.precioAnterior) }}</s>
            <p class="stock" :class="{ bajo: producto.stock > 0 && producto.stock <= 5, sin: producto.stock === 0 }">
              {{ producto.stock === 0 ? 'Sin stock' : producto.stock <= 5 ? `¡Quedan solo ${producto.stock}!` : `${producto.stock} disponibles` }}
            </p>
          </div>
        </div>

        <button class="add" :disabled="producto.stock === 0" @click="agregar">
          {{ producto.stock === 0 ? 'Agotada' : `🛒 Agregar al carrito · ${money(producto.precio * cantidad)}` }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.backdrop {
  position: fixed; inset: 0; background: rgba(15, 23, 42, .55); z-index: 60;
  display: flex; align-items: center; justify-content: center; padding: 16px;
}
.modal {
  position: relative; background: #fff; border-radius: 20px; overflow: hidden;
  width: min(560px, 100%); max-height: 92vh; overflow-y: auto;
  box-shadow: 0 24px 60px rgba(0,0,0,.35);
}
.x {
  position: absolute; top: 10px; right: 10px; z-index: 2;
  width: 34px; height: 34px; border-radius: 50%; border: 0; cursor: pointer;
  background: rgba(255,255,255,.9); font-weight: 800;
}
.visual { min-height: 190px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 24px; }
.visual .club { font-weight: 800; letter-spacing: .08em; text-transform: uppercase; font-size: 1.2rem; }
.visual .shirt { font-size: 4.5rem; line-height: 1; filter: drop-shadow(0 6px 10px rgba(0,0,0,.25)); }
.visual .dorsal { font-weight: 800; font-size: 1.3rem; }
.contenido { padding: 20px 22px 22px; }
.liga { font-size: .75rem; font-weight: 700; color: #16a34a; text-transform: uppercase; letter-spacing: .05em; margin: 0; }
h2 { margin: 4px 0 2px; font-size: 1.35rem; line-height: 1.25; }
.sub { margin: 0; color: #6b7280; font-size: .9rem; }
.desc { margin: 10px 0 0; color: #374151; font-size: .92rem; line-height: 1.5; }
.lbl { font-size: .78rem; font-weight: 700; color: #6b7280; text-transform: uppercase; letter-spacing: .04em; margin: 16px 0 6px; }
.tallas { display: flex; gap: 8px; flex-wrap: wrap; }
.tallas button {
  min-width: 44px; padding: 9px 12px; border-radius: 10px; border: 2px solid #e5e7eb;
  background: #fff; font-weight: 800; cursor: pointer; font-family: inherit;
}
.tallas button.sel { border-color: #16a34a; background: #f0fdf4; color: #166534; }
.fila-final { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap; }
.stepper { display: flex; align-items: center; gap: 4px; border: 2px solid #e5e7eb; border-radius: 10px; padding: 3px; width: fit-content; }
.stepper button { width: 32px; height: 32px; border: 0; border-radius: 8px; background: #f3f4f6; font-weight: 800; cursor: pointer; font-family: inherit; }
.stepper button:disabled { opacity: .4; cursor: not-allowed; }
.stepper span { min-width: 34px; text-align: center; font-weight: 800; }
.precio-box { text-align: right; }
.precio { font-size: 1.5rem; font-weight: 800; margin: 0; }
.precio-box s { color: #9ca3af; font-size: .9rem; }
.stock { font-size: .8rem; font-weight: 700; color: #16a34a; margin: 2px 0 0; }
.stock.bajo { color: #d97706; } .stock.sin { color: #dc2626; }
.add {
  margin-top: 20px; width: 100%; background: #16a34a; color: #fff; border: 0;
  border-radius: 12px; padding: 14px; font-weight: 800; font-size: 1rem; cursor: pointer; font-family: inherit;
}
.add:hover:not(:disabled) { background: #15803d; }
.add:disabled { background: #d1d5db; cursor: not-allowed; }
</style>
