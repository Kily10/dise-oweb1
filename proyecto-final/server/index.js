// API REST + proxy de Ollama
// Ejecutar:  npm run server   (puerto 3001)
// Ollama debe correr en http://localhost:11434 con un modelo descargado,
// ej: ollama pull qwen2.5-coder:1.5b   (o llama3.2, gemma2, etc.)
import express from 'express'
import cors from 'cors'
import { randomUUID } from 'node:crypto'
import { getDB, save } from './db.js'

const app = express()
const PORT = process.env.PORT || 3001
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434'
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5-coder:1.5b'

app.use(cors())
app.use(express.json({ limit: '1mb' }))

// ---------- helpers ----------
const clampStr = (v, max = 200) => String(v ?? '').trim().slice(0, max)
function validarProducto(body, { parcial = false } = {}) {
  const errores = []
  const p = { ...body }
  if (!parcial || 'nombre' in body) { p.nombre = clampStr(body.nombre, 120); if (!p.nombre) errores.push('El nombre es obligatorio') }
  if (!parcial || 'club' in body) { p.club = clampStr(body.club, 80); if (!p.club) errores.push('El club/selección es obligatorio') }
  if ('precio' in body || !parcial) { p.precio = Number(body.precio); if (!Number.isFinite(p.precio) || p.precio <= 0) errores.push('El precio debe ser mayor a 0') }
  if ('stock' in body || !parcial) { p.stock = Math.trunc(Number(body.stock ?? 0)); if (!Number.isFinite(p.stock) || p.stock < 0) errores.push('El stock no puede ser negativo') }
  if ('tallas' in body) p.tallas = Array.isArray(body.tallas) ? body.tallas.filter(t => ['XS','S','M','L','XL','XXL'].includes(t)) : []
  if (p.tallas && p.tallas.length === 0 && ('tallas' in body)) errores.push('Selecciona al menos una talla')
  for (const k of ['liga','seleccion','tipo','jugador','temporada','color','colorTexto','descripcion']) {
    if (k in body) p[k] = clampStr(body[k], k === 'descripcion' ? 500 : 120)
  }
  if ('dorsal' in body) p.dorsal = body.dorsal === '' || body.dorsal == null ? null : Math.trunc(Number(body.dorsal)) || null
  if ('precioAnterior' in body) { p.precioAnterior = Number(body.precioAnterior) || 0 }
  if ('destacado' in body) p.destacado = Boolean(body.destacado)
  return { p, errores }
}
const money = (n) => '$' + Number(n || 0).toLocaleString('es-CL')

// ---------- salud / estado ----------
app.get('/api/salud', (_req, res) => res.json({ ok: true, servicio: 'Tienda de Poleras API', ollamaUrl: OLLAMA_URL, modelo: OLLAMA_MODEL }))

// ---------- CRUD PRODUCTOS ----------
app.get('/api/productos', (req, res) => {
  let { productos } = getDB()
  const { q = '', liga = '', club = '', tipo = '', orden = '' } = req.query
  if (q) { const s = q.toLowerCase(); productos = productos.filter(p => [p.nombre, p.club, p.jugador, p.liga].join(' ').toLowerCase().includes(s)) }
  if (liga) productos = productos.filter(p => p.liga === liga)
  if (club) productos = productos.filter(p => p.club === club)
  if (tipo) productos = productos.filter(p => p.tipo === tipo)
  if (orden === 'precio-asc') productos = [...productos].sort((a, b) => a.precio - b.precio)
  if (orden === 'precio-desc') productos = [...productos].sort((a, b) => b.precio - a.precio)
  if (orden === 'nombre') productos = [...productos].sort((a, b) => a.nombre.localeCompare(b.nombre))
  res.json(productos)
})

app.get('/api/productos/:id', (req, res) => {
  const p = getDB().productos.find(x => x.id === req.params.id)
  if (!p) return res.status(404).json({ error: 'Producto no encontrado' })
  res.json(p)
})

app.post('/api/productos', (req, res) => {
  const { p, errores } = validarProducto(req.body)
  if (errores.length) return res.status(400).json({ error: errores.join('. '), errores })
  const producto = {
    id: randomUUID(), nombre: p.nombre, club: p.club, liga: p.liga || '', seleccion: p.seleccion || '',
    tipo: p.tipo || 'Local', jugador: p.jugador || '', dorsal: p.dorsal ?? null, temporada: p.temporada || '',
    precio: p.precio, precioAnterior: p.precioAnterior || 0, stock: p.stock, tallas: p.tallas?.length ? p.tallas : ['S','M','L','XL'],
    color: p.color || '#16a34a', colorTexto: p.colorTexto || '#ffffff', descripcion: p.descripcion || '', destacado: Boolean(p.destacado),
    creadoEn: new Date().toISOString(),
  }
  getDB().productos.unshift(producto); save()
  res.status(201).json(producto)
})

app.put('/api/productos/:id', (req, res) => {
  const db = getDB()
  const idx = db.productos.findIndex(x => x.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Producto no encontrado' })
  const { p, errores } = validarProducto(req.body, { parcial: true })
  if (errores.length) return res.status(400).json({ error: errores.join('. '), errores })
  const { id, creadoEn, ...rest } = { ...p }
  db.productos[idx] = { ...db.productos[idx], ...rest }
  save(); res.json(db.productos[idx])
})

app.delete('/api/productos/:id', (req, res) => {
  const db = getDB()
  const idx = db.productos.findIndex(x => x.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Producto no encontrado' })
  const [eliminado] = db.productos.splice(idx, 1); save()
  res.json({ ok: true, eliminado })
})

// ---------- PEDIDOS ----------
const ESTADOS = ['Pendiente', 'Confirmado', 'Enviado', 'Entregado', 'Cancelado']
app.get('/api/pedidos', (_req, res) => res.json([...getDB().pedidos].sort((a, b) => new Date(b.creadoEn) - new Date(a.creadoEn))))

app.post('/api/pedidos', (req, res) => {
  const { cliente, telefono, direccion, items } = req.body || {}
  if (!clampStr(cliente)) return res.status(400).json({ error: 'Ingresa tu nombre' })
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ error: 'El carrito está vacío' })
  const db = getDB()
  const detalle = []; let total = 0
  for (const it of items) {
    const prod = db.productos.find(p => p.id === it.id)
    if (!prod) return res.status(400).json({ error: `Un producto ya no existe: ${it.nombre || it.id}` })
    const cant = Math.max(1, Math.trunc(Number(it.cantidad) || 1))
    if (cant > prod.stock) return res.status(400).json({ error: `Stock insuficiente de ${prod.nombre} (quedan ${prod.stock})` })
    detalle.push({ id: prod.id, nombre: prod.nombre, talla: it.talla || 'M', cantidad: cant, precio: prod.precio })
    total += prod.precio * cant
  }
  for (const d of detalle) { const prod = db.productos.find(p => p.id === d.id); prod.stock -= d.cantidad }
  const pedido = {
    id: randomUUID().slice(0, 8).toUpperCase(), cliente: clampStr(cliente, 80), telefono: clampStr(telefono, 30),
    direccion: clampStr(direccion, 200), items: detalle, total, estado: 'Pendiente', creadoEn: new Date().toISOString(),
  }
  db.pedidos.unshift(pedido); save()
  res.status(201).json(pedido)
})

app.patch('/api/pedidos/:id/estado', (req, res) => {
  const { estado } = req.body || {}
  if (!ESTADOS.includes(estado)) return res.status(400).json({ error: `Estado inválido. Usa uno de: ${ESTADOS.join(', ')}` })
  const db = getDB()
  const pedido = db.pedidos.find(p => p.id === req.params.id)
  if (!pedido) return res.status(404).json({ error: 'Pedido no encontrado' })
  if (pedido.estado !== 'Cancelado' && estado === 'Cancelado') {
    for (const it of pedido.items) { const prod = db.productos.find(p => p.id === it.id); if (prod) prod.stock += it.cantidad }
  }
  pedido.estado = estado; save(); res.json(pedido)
})

app.delete('/api/pedidos/:id', (req, res) => {
  const db = getDB()
  const idx = db.pedidos.findIndex(p => p.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Pedido no encontrado' })
  const [eliminado] = db.pedidos.splice(idx, 1); save()
  res.json({ ok: true, eliminado })
})

app.get('/api/stats', (_req, res) => {
  const { productos, pedidos } = getDB()
  const ingresos = pedidos.filter(p => p.estado !== 'Cancelado').reduce((s, p) => s + p.total, 0)
  res.json({
    productos: productos.length,
    stockTotal: productos.reduce((s, p) => s + p.stock, 0),
    valorInventario: productos.reduce((s, p) => s + p.stock * p.precio, 0),
    pedidos: pedidos.length,
    pedidosActivos: pedidos.filter(p => ['Pendiente','Confirmado','Enviado'].includes(p.estado)).length,
    ingresos,
  })
})

// ---------- OLLAMA: asistente IA ----------
let estadoCache = { at: 0, value: null }
let modeloCaliente = false
async function ollamaEstado({ force = false } = {}) {
  const ahora = Date.now()
  if (!force && estadoCache.value && ahora - estadoCache.at < 3000) return estadoCache.value
  let value
  try {
    const r = await fetch(`${OLLAMA_URL}/api/tags`, { signal: AbortSignal.timeout(1500) })
    if (!r.ok) throw new Error('Ollama respondió con error')
    const data = await r.json()
    const modelos = (data.models || []).map(m => m.name)
    value = { conectado: true, url: OLLAMA_URL, modeloPreferido: OLLAMA_MODEL, modelos, modeloDisponible: modelos.includes(OLLAMA_MODEL) ? OLLAMA_MODEL : (modelos[0] || null) }
  } catch {
    value = { conectado: false, url: OLLAMA_URL, modeloPreferido: OLLAMA_MODEL, modelos: [], modeloDisponible: null, ayuda: `Inicia Ollama (${OLLAMA_URL}) y descarga un modelo: ollama pull ${OLLAMA_MODEL}` }
  }
  estadoCache = { at: Date.now(), value }
  if (value.conectado && !modeloCaliente) {
    modeloCaliente = true
    fetch(`${OLLAMA_URL}/api/generate`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: value.modeloDisponible || OLLAMA_MODEL, prompt: '', stream: false, keep_alive: '30m', options: { num_ctx: 4096 } }),
    }).catch(() => { modeloCaliente = false })
  }
  return value
}
app.get('/api/asistente/estado', async (req, res) => res.json(await ollamaEstado({ force: req.query.force === '1' })))

function contextoTienda() {
  const { productos } = getDB()
  return productos.map(p =>
    `- ${p.nombre}${p.jugador ? ` (${p.jugador}${p.dorsal ? ' #' + p.dorsal : ''})` : ''}: ${money(p.precio)}${p.precioAnterior ? ` (antes ${money(p.precioAnterior)})` : ''}, tallas ${p.tallas.join(', ')}, stock ${p.stock} ${p.stock === 0 ? '⚠️ SIN STOCK' : ''}, liga ${p.liga}, tipo ${p.tipo} ${p.temporada}`
  ).join('\n')
}

app.post('/api/asistente', async (req, res) => {
  const { mensaje, historial = [], modelo } = req.body || {}
  if (!clampStr(mensaje)) return res.status(400).json({ error: 'Escribe un mensaje para el asistente' })
  const model = modelo || OLLAMA_MODEL

  const system = `Eres "Profe", el asistente virtual de una tienda de poleras de fútbol llamada CANCHA 10.
Responde en español, breve y amable (máx. ~150 palabras salvo que pidan una lista). Ayuda a elegir polera según equipo, jugador, talla, presupuesto u ocasión.
Catálogo ACTUAL de la tienda (usa SOLO estos productos, precios y stock; no inventes productos ni precios):
${contextoTienda()}

Reglas:
- Recomienda productos concretos del catálogo con su precio y talla disponible.
- Si algo no tiene stock, dilo y sugiere una alternativa similar.
- Si preguntan por tallas, guía de tallas: S≈42, M≈46, L≈50, XL≈54 cm de ancho aprox.; si duda, recomienda M.
- No prometas envíos ni precios fuera de esta información.`
  const messages = [
    { role: 'system', content: system },
    ...historial.filter(m => m && m.role && m.content).slice(-8).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: String(m.content).slice(0, 1000) })),
    { role: 'user', content: clampStr(mensaje, 1000) },
  ]

  // Streaming NDJSON: Ollama entrega chunks; los reenviamos tal cual al frontend.
  res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8')
  res.setHeader('Cache-Control', 'no-cache')
  try {
    const upstream = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages, stream: true, keep_alive: '30m', options: { temperature: 0.6, num_ctx: 4096 } }),
    })
    if (!upstream.ok || !upstream.body) {
      const txt = await upstream.text().catch(() => '')
      res.write(JSON.stringify({ error: `Ollama rechazó el modelo "${model}". Descárgalo con: ollama pull ${model}. ${txt.slice(0, 200)}` }) + '\n')
      return res.end()
    }
    const reader = upstream.body.getReader()
    const decoder = new TextDecoder()
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      res.write(decoder.decode(value, { stream: true }))
    }
    res.end()
  } catch (e) {
    if (!res.headersSent) return res.status(502).json({ error: `Ollama no está disponible en ${OLLAMA_URL}. Ábrelo con "ollama serve" y descarga el modelo: ollama pull ${model}. Detalle: ${e.message}` })
    res.write(JSON.stringify({ error: 'Se cortó la respuesta de la IA. Inténtalo de nuevo.' }) + '\n'); res.end()
  }
})

app.listen(PORT, () => console.log(`⚽ API en http://localhost:${PORT}  ·  Ollama: ${OLLAMA_URL}  ·  Modelo: ${OLLAMA_MODEL}`))
