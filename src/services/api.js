// Cliente de la API REST (Express en :3001, proxied por Vite en /api)

export const money = (n) => '$' + Number(n || 0).toLocaleString('es-CL')

async function req(path, opts = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || `Error ${res.status} al contactar la API`)
    err.errores = data.errores || []
    throw err
  }
  return data
}

const qs = (params = {}) => {
  const s = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) if (v !== '' && v != null) s.set(k, v)
  const q = s.toString()
  return q ? `?${q}` : ''
}

export const api = {
  salud: () => req('/api/salud'),

  // ---- Productos (CRUD) ----
  productos: (filtros = {}) => req(`/api/productos${qs(filtros)}`),
  producto: (id) => req(`/api/productos/${id}`),
  crearProducto: (datos) => req('/api/productos', { method: 'POST', body: JSON.stringify(datos) }),
  editarProducto: (id, datos) => req(`/api/productos/${id}`, { method: 'PUT', body: JSON.stringify(datos) }),
  eliminarProducto: (id) => req(`/api/productos/${id}`, { method: 'DELETE' }),

  // ---- Pedidos ----
  pedidos: () => req('/api/pedidos'),
  crearPedido: (datos) => req('/api/pedidos', { method: 'POST', body: JSON.stringify(datos) }),
  cambiarEstadoPedido: (id, estado) =>
    req(`/api/pedidos/${id}/estado`, { method: 'PATCH', body: JSON.stringify({ estado }) }),
  eliminarPedido: (id) => req(`/api/pedidos/${id}`, { method: 'DELETE' }),

  // ---- Stats / asistente ----
  stats: () => req('/api/stats'),
  asistenteEstado: (force = false) => req(`/api/asistente/estado${force ? '?force=1' : ''}`),
}

/**
 * Chat con Ollama (vía API). El servidor reenvía el stream NDJSON de Ollama:
 * cada línea es un JSON { message: { content }, done }. Llama onToken por fragmento.
 * Devuelve el texto completo. Lanza Error si Ollama no está disponible, etc.
 */
export async function chatAsistente(mensaje, historial = [], { modelo, onToken, signal } = {}) {
  const res = await fetch('/api/asistente', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mensaje, historial, modelo }),
    signal,
  })

  const tipo = res.headers.get('content-type') || ''
  if (!tipo.includes('application/x-ndjson')) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || `Error ${res.status} del asistente`)
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let completo = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    let idx
    while ((idx = buffer.indexOf('\n')) >= 0) {
      const linea = buffer.slice(0, idx).trim()
      buffer = buffer.slice(idx + 1)
      if (!linea) continue
      let obj
      try { obj = JSON.parse(linea) } catch { continue }
      if (obj.error) throw new Error(obj.error)
      const fragmento = obj.message?.content || ''
      if (fragmento) { completo += fragmento; onToken?.(fragmento) }
    }
  }
  return completo
}
