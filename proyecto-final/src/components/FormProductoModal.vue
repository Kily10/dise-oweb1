<script setup>
import { ref } from 'vue'

const props = defineProps({
  producto: { type: Object, default: null }, // null = crear uno nuevo
  guardando: { type: Boolean, default: false },
  errores: { type: Array, default: () => [] },
})
const emit = defineEmits(['close', 'guardar'])

const TODAS_LAS_TALLAS = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const TIPOS = ['Local', 'Visita', 'Tercera', 'Retro', 'Entrenamiento']

const vacio = () => ({
  nombre: '', club: '', liga: '', seleccion: '', tipo: 'Local',
  jugador: '', dorsal: '', temporada: '', precio: '', precioAnterior: '',
  stock: 0, tallas: ['S', 'M', 'L', 'XL'], color: '#16a34a', colorTexto: '#ffffff',
  descripcion: '', destacado: false,
})

const form = ref(props.producto
  ? { ...vacio(), ...props.producto, dorsal: props.producto.dorsal ?? '', precioAnterior: props.producto.precioAnterior || '' }
  : vacio())

function toggleTalla(t) {
  const i = form.value.tallas.indexOf(t)
  if (i >= 0) form.value.tallas.splice(i, 1)
  else form.value.tallas.push(t)
}

function enviar() {
  emit('guardar', {
    ...form.value,
    precio: Number(form.value.precio),
    precioAnterior: Number(form.value.precioAnterior) || 0,
    stock: Math.trunc(Number(form.value.stock) || 0),
    dorsal: form.value.dorsal === '' || form.value.dorsal == null ? null : Number(form.value.dorsal),
    tallas: TODAS_LAS_TALLAS.filter(t => form.value.tallas.includes(t)),
  })
}
</script>

<template>
  <div class="backdrop" @click.self="emit('close')">
    <form class="modal" @submit.prevent="enviar">
      <header>
        <h2>{{ producto ? '✏️ Editar producto' : '➕ Nuevo producto' }}</h2>
        <button type="button" class="x" @click="emit('close')" aria-label="Cerrar">✕</button>
      </header>

      <div v-if="errores.length" class="errores">
        <p v-for="(e, i) in errores" :key="i">⚠️ {{ e }}</p>
      </div>

      <div class="grid">
        <label class="full">Nombre *
          <input v-model="form.nombre" placeholder="Polera Real Madrid 2024/25 Local" maxlength="120" required />
        </label>
        <label>Club / Selección *
          <input v-model="form.club" placeholder="Real Madrid" maxlength="80" required />
        </label>
        <label>Liga
          <input v-model="form.liga" placeholder="La Liga (España)" maxlength="120" list="ligas-sugeridas" />
          <datalist id="ligas-sugeridas">
            <option value="La Liga (España)" /><option value="Premier League (Inglaterra)" />
            <option value="Primera División (Chile)" /><option value="Liga Profesional (Argentina)" />
            <option value="Serie A (Italia)" /><option value="Bundesliga (Alemania)" />
            <option value="Selección" />
          </datalist>
        </label>
        <label>Tipo
          <select v-model="form.tipo">
            <option v-for="t in TIPOS" :key="t">{{ t }}</option>
          </select>
        </label>
        <label>Jugador (opcional)
          <input v-model="form.jugador" placeholder="Mbappé" maxlength="120" />
        </label>
        <label>Dorsal
          <input v-model="form.dorsal" type="number" min="0" max="99" placeholder="9" />
        </label>
        <label>Temporada
          <input v-model="form.temporada" placeholder="2024/25" maxlength="120" />
        </label>
        <label>Precio (Bs) *
          <input v-model="form.precio" type="number" min="1" step="1" placeholder="89990" required />
        </label>
        <label>Precio anterior (oferta)
          <input v-model="form.precioAnterior" type="number" min="0" step="1" placeholder="109990" />
        </label>
        <label>Stock
          <input v-model="form.stock" type="number" min="0" step="1" />
        </label>
        <label>Selección (si aplica)
          <input v-model="form.seleccion" placeholder="Argentina" maxlength="120" />
        </label>

        <fieldset class="full">
          <legend>Tallas disponibles *</legend>
          <div class="tallas">
            <label v-for="t in TODAS_LAS_TALLAS" :key="t" class="chip" :class="{ sel: form.tallas.includes(t) }">
              <input type="checkbox" :checked="form.tallas.includes(t)" @change="toggleTalla(t)" /> {{ t }}
            </label>
          </div>
        </fieldset>

        <label>Color principal
          <input v-model="form.color" type="color" />
        </label>
        <label>Color del texto
          <input v-model="form.colorTexto" type="color" />
        </label>

        <label class="check full">
          <input v-model="form.destacado" type="checkbox" /> Marcar como destacada ★
        </label>

        <label class="full">Descripción
          <textarea v-model="form.descripcion" rows="3" maxlength="500" placeholder="Camiseta oficial, manga corta, tela respirable…"></textarea>
        </label>
      </div>

      <footer>
        <button type="button" class="btn-sec" @click="emit('close')">Cancelar</button>
        <button type="submit" class="btn-prim" :disabled="guardando">
          {{ guardando ? 'Guardando…' : producto ? 'Guardar cambios' : 'Crear producto' }}
        </button>
      </footer>
    </form>
  </div>
</template>

<style scoped>
.backdrop {
  position: fixed; inset: 0; background: rgba(15, 23, 42, .55); z-index: 80;
  display: flex; align-items: flex-start; justify-content: center; padding: 20px 14px; overflow-y: auto;
}
.modal {
  background: #fff; border-radius: 18px; width: min(640px, 100%);
  box-shadow: 0 24px 60px rgba(0,0,0,.35); margin: auto 0;
}
.modal header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 20px; border-bottom: 1px solid #e5e7eb;
}
.modal header h2 { margin: 0; font-size: 1.15rem; }
.x { width: 34px; height: 34px; border-radius: 50%; border: 0; background: #f3f4f6; font-weight: 800; cursor: pointer; }
.errores { margin: 14px 20px 0; background: #fef2f2; border: 1px solid #fecaca; border-radius: 10px; padding: 10px 14px; }
.errores p { margin: 2px 0; color: #b91c1c; font-size: .88rem; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 14px; padding: 16px 20px; }
.grid label { display: flex; flex-direction: column; gap: 5px; font-size: .82rem; font-weight: 700; color: #374151; }
.grid .full { grid-column: 1 / -1; }
.grid input[type="text"], .grid input:not([type]), .grid input[type="number"], .grid select, .grid textarea {
  padding: 10px 11px; border: 1px solid #d1d5db; border-radius: 10px; font-family: inherit; font-size: .93rem; font-weight: 400;
}
.grid input[type="color"] { height: 42px; padding: 3px; border: 1px solid #d1d5db; border-radius: 10px; background: #fff; cursor: pointer; }
.grid textarea { resize: vertical; }
.grid input:focus, .grid select:focus, .grid textarea:focus { outline: 2px solid #86efac; border-color: #16a34a; }
fieldset { border: 1px solid #e5e7eb; border-radius: 12px; margin: 0; padding: 10px 12px; }
legend { font-size: .82rem; font-weight: 700; color: #374151; padding: 0 4px; }
.tallas { display: flex; gap: 8px; flex-wrap: wrap; }
.chip {
  flex-direction: row !important; align-items: center; gap: 5px !important;
  border: 2px solid #e5e7eb; border-radius: 999px; padding: 7px 13px; cursor: pointer; font-weight: 800 !important;
}
.chip.sel { border-color: #16a34a; background: #f0fdf4; color: #166534; }
.chip input { accent-color: #16a34a; }
.check { flex-direction: row !important; align-items: center; gap: 8px !important; font-size: .92rem !important; cursor: pointer; }
.check input { width: 18px; height: 18px; accent-color: #16a34a; }
.modal footer {
  display: flex; justify-content: flex-end; gap: 10px;
  padding: 14px 20px; border-top: 1px solid #e5e7eb; background: #f9fafb; border-radius: 0 0 18px 18px;
}
.btn-sec { background: #fff; border: 1px solid #d1d5db; border-radius: 10px; padding: 10px 16px; font-weight: 700; cursor: pointer; font-family: inherit; }
.btn-prim { background: #16a34a; color: #fff; border: 0; border-radius: 10px; padding: 10px 18px; font-weight: 800; cursor: pointer; font-family: inherit; }
.btn-prim:hover:not(:disabled) { background: #15803d; }
.btn-prim:disabled { opacity: .6; cursor: wait; }
@media (max-width: 560px) { .grid { grid-template-columns: 1fr; } }
</style>
