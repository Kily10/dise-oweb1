# ⚽ CANCHA 10 — Tienda de poleras de fútbol

Tienda web completa para vender poleras de fútbol: catálogo con filtros, detalle de producto,
carrito de compras, registro de pedidos, **panel de administración con CRUD** y un
**asistente con IA local (Ollama)** que conoce el catálogo en vivo (precios, tallas y stock).

## 🧰 Stack

| Capa | Tecnología |
|---|---|
| Frontend | Vue 3 + Vite (Composition API, sin router: vistas por estado) |
| Backend | Node.js + Express 5 (API REST) |
| Datos | JSON en `server/data.json` (se crea solo con 12 productos de ejemplo) |
| IA | Ollama local (`qwen2.5-coder:1.5b` por defecto), respuestas en streaming |

## 🚀 Cómo correrlo

Requisitos: **Node.js 18+** y **Ollama** instalado.

```sh
npm install
```

1. Inicia Ollama y descarga un modelo (si aún no lo tienes):

```sh
ollama serve                                  # en una terminal
ollama pull qwen2.5-coder:1.5b                # en otra
```

2. Levanta **API + frontend juntos**:

```sh
npm run dev:full
```

- 🌐 Tienda: <http://localhost:5173> y <http://localhost:8080> (`dev:full` levanta Vite en ambos puertos)
- 🔌 API: <http://localhost:3001/api/salud>

> Vite escucha en `0.0.0.0`, así que también puedes entrar por la IP local de la máquina
> (ej. `http://172.25.4.243:8080`) desde otro equipo de la misma red.

> Sin el asistente también funciona: si Ollama no está corriendo, la tienda opera normal
> y el chat muestra cómo iniciarlo. Puedes usar cualquier modelo de Ollama
> (p. ej. `qwen2.5:3b` o `llama3.2:3b` dan respuestas más rápidas y mejores en español):
> define `OLLAMA_MODEL` en el entorno, o elige el modelo desde el propio chat si tienes varios.

## ✨ Funcionalidades

**Tienda**
- Catálogo con búsqueda (equipo, jugador, liga), filtros por liga y tipo, y orden por precio/nombre.
- Tarjetas con precio, oferta, tallas, dorsal y stock (alerta cuando quedan pocas).
- Ficha de producto: elegir talla y cantidad antes de agregar.
- Carrito lateral persistente (localStorage): cambiar talla/cantidad, quitar ítems.
- Checkout: nombre, teléfono y dirección → genera un pedido y descuenta el stock.

**Panel Admin** (pestaña ⚙️ Admin)
- **CRUD completo de productos**: crear, editar (formulario con tallas, colores, dorsal,
  precio de oferta, destacado…) y eliminar, con validaciones del servidor.
- Tarjetas de estadísticas: productos, stock total, valor de inventario, pedidos activos e ingresos.

**Pedidos** (pestaña 🧾 Pedidos)
- Lista de pedidos con cliente, detalle y total. Cambiar estado
  (Pendiente → Confirmado → Enviado → Entregado / Cancelado) y eliminar.
  Al cancelar se devuelve el stock automáticamente.

**🤖 Asistente IA “Profe”** (botón flotante abajo a la derecha)
- Chat con respuestas **en streaming** (token a token).
- El backend le inyecta el catálogo actual (nombre, jugador/dorsal, precio, tallas y stock),
  así que recomienda solo productos reales y avisa cuando algo está agotado.
- Muestra el estado de Ollama (conectado/modelo) y permite cambiar de modelo si hay varios descargados.

## 🔌 API REST (`server/index.js`)

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/salud` | Estado del servicio y de Ollama |
| GET | `/api/productos?q=&liga=&club=&tipo=&orden=` | Lista con filtros |
| GET | `/api/productos/:id` | Un producto |
| POST | `/api/productos` | **Crear** producto |
| PUT | `/api/productos/:id` | **Editar** producto |
| DELETE | `/api/productos/:id` | **Eliminar** producto |
| GET | `/api/pedidos` | Lista de pedidos |
| POST | `/api/pedidos` | Crear pedido (valida stock y descuenta) |
| PATCH | `/api/pedidos/:id/estado` | Cambiar estado (cancelar devuelve stock) |
| DELETE | `/api/pedidos/:id` | Eliminar pedido |
| GET | `/api/stats` | Totales para el panel |
| GET | `/api/asistente/estado` | ¿Ollama conectado? ¿Qué modelos hay? |
| POST | `/api/asistente` | Chat con streaming NDJSON (`{ mensaje, historial, modelo? }`) |

Variables de entorno opcionales del servidor: `PORT` (3001), `OLLAMA_URL`
(`http://localhost:11434`), `OLLAMA_MODEL` (`qwen2.5-coder:1.5b`).

## 📁 Estructura

```
index.html                  título y punto de entrada
src/
  main.js                   monta la app
  App.vue                   shell: header, vistas (tienda/admin/pedidos), carrito y toasts
  assets/main.css           estilos globales
  services/api.js           cliente fetch de la API + chat en streaming
  components/
    ProductCard.vue         tarjeta de producto
    ProductoModal.vue       ficha con selector de talla/cantidad
    CarritoDrawer.vue       carrito + formulario de checkout
    AsistenteIA.vue         chat "Profe" con Ollama (streaming)
    AdminProductos.vue      CRUD de productos (tabla + búsqueda)
    FormProductoModal.vue   formulario crear/editar
    AdminPedidos.vue        gestión de pedidos y estados
server/
  index.js                  API Express + proxy/streaming a Ollama
  db.js                     persistencia JSON con datos de ejemplo (seed)
```

> 💡 Para volver a los datos de ejemplo, borra `server/data.json` y reinicia el servidor.

## 📜 Scripts

```sh
npm run dev        # solo el frontend (Vite, :5173)
npm run dev:8080   # segunda instancia de Vite en el :8080
npm run server     # solo la API (Express, :3001)
npm run dev:full   # API + frontend en :5173 y :8080 juntos (concurrently)
npm run build      # build de producción
```
