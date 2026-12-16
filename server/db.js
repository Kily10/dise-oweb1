// Base de datos simple en JSON (sin dependencias nativas).
// Se guarda en server/data.json y se crea automáticamente con datos de ejemplo.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'

const dir = dirname(fileURLToPath(import.meta.url))
const DB_FILE = join(dir, 'data.json')

const seed = () => ({
  productos: [
    { id: randomUUID(), nombre: 'Polera Real Madrid 2024/25 Local', club: 'Real Madrid', liga: 'La Liga (España)', seleccion: '', tipo: 'Local', jugador: 'Mbappé', dorsal: 9, temporada: '2024/25', precio: 89990, precioAnterior: 109990, stock: 24, tallas: ['S','M','L','XL'], color: '#f5c518', colorTexto: '#111111', descripcion: 'Camiseta oficial local del Real Madrid, manga corta, tela respirable.', destacado: true },
    { id: randomUUID(), nombre: 'Polera FC Barcelona 2024/25 Local', club: 'FC Barcelona', liga: 'La Liga (España)', seleccion: '', tipo: 'Local', jugador: 'Lamine Yamal', dorsal: 19, temporada: '2024/25', precio: 84990, precioAnterior: 99990, stock: 31, tallas: ['S','M','L','XL','XXL'], color: '#a50044', colorTexto: '#facc15', descripcion: 'Local blaugrana con franjas verticales azul y grana.', destacado: true },
    { id: randomUUID(), nombre: 'Polera Argentina 2024 Local — Messi', club: 'Argentina', liga: 'Selección', seleccion: 'Argentina', tipo: 'Local', jugador: 'Messi', dorsal: 10, temporada: '2024', precio: 79990, precioAnterior: 94990, stock: 40, tallas: ['S','M','L','XL'], color: '#75aadb', colorTexto: '#ffffff', descripcion: 'Albiceleste clásica con dorsal 10 de Messi. Edición campeona del mundo.', destacado: true },
    { id: randomUUID(), nombre: 'Polera Brasil 2024 Local — Vinícius Jr.', club: 'Brasil', liga: 'Selección', seleccion: 'Brasil', tipo: 'Local', jugador: 'Vinícius Jr.', dorsal: 7, temporada: '2024', precio: 74990, precioAnterior: 89990, stock: 18, tallas: ['S','M','L'], color: '#ffdf00', colorTexto: '#009c3b', descripcion: 'Verdeamarela clásica, vibrante y liviana.', destacado: false },
    { id: randomUUID(), nombre: 'Polera Chile 2024 Local — La Roja', club: 'Chile', liga: 'Selección', seleccion: 'Chile', tipo: 'Local', jugador: 'Alexis Sánchez', dorsal: 10, temporada: '2024', precio: 64990, precioAnterior: 79990, stock: 27, tallas: ['S','M','L','XL','XXL'], color: '#d52b1e', colorTexto: '#ffffff', descripcion: 'La Roja de todos. Camiseta local con escudo bordado.', destacado: true },
    { id: randomUUID(), nombre: 'Polera Colo-Colo 2024 Local', club: 'Colo-Colo', liga: 'Primera División (Chile)', seleccion: '', tipo: 'Local', jugador: 'Arturo Vidal', dorsal: 23, temporada: '2024', precio: 59990, precioAnterior: 69990, stock: 15, tallas: ['S','M','L','XL'], color: '#111111', colorTexto: '#ffffff', descripcion: 'Albo eterno. Camiseta local del Cacique.', destacado: false },
    { id: randomUUID(), nombre: 'Polera Universidad de Chile 2024 Local', club: 'Universidad de Chile', liga: 'Primera División (Chile)', seleccion: '', tipo: 'Local', jugador: '', dorsal: null, temporada: '2024', precio: 59990, precioAnterior: 0, stock: 22, tallas: ['S','M','L','XL'], color: '#0033a0', colorTexto: '#ffffff', descripcion: 'Azul laico con detalles rojos. Hinchada azul.', destacado: false },
    { id: randomUUID(), nombre: 'Polera Manchester City 2024/25 Local', club: 'Manchester City', liga: 'Premier League (Inglaterra)', seleccion: '', tipo: 'Local', jugador: 'Haaland', dorsal: 9, temporada: '2024/25', precio: 82990, precioAnterior: 99990, stock: 12, tallas: ['S','M','L'], color: '#6cabdd', colorTexto: '#22335f', descripcion: 'Celeste sky blue, con dorsal 9 de Haaland.', destacado: false },
    { id: randomUUID(), nombre: 'Polera River Plate 2024 Local', club: 'River Plate', liga: 'Liga Profesional (Argentina)', seleccion: '', tipo: 'Local', jugador: '', dorsal: null, temporada: '2024', precio: 69990, precioAnterior: 79990, stock: 20, tallas: ['S','M','L','XL'], color: '#ffffff', colorTexto: '#d92b2b', descripcion: 'Banda roja sobre blanco. La camiseta de Núñez.', destacado: false },
    { id: randomUUID(), nombre: 'Polera Boca Juniors 2024 Local', club: 'Boca Juniors', liga: 'Liga Profesional (Argentina)', seleccion: '', tipo: 'Local', jugador: '', dorsal: null, temporada: '2024', precio: 69990, precioAnterior: 0, stock: 9, tallas: ['M','L','XL'], color: '#0033a0', colorTexto: '#facc15', descripcion: 'Azul y oro, la mitad más uno.', destacado: false },
    { id: randomUUID(), nombre: 'Polera Francia 2024 Local — Mbappé', club: 'Francia', liga: 'Selección', seleccion: 'Francia', tipo: 'Local', jugador: 'Mbappé', dorsal: 10, temporada: '2024', precio: 77990, precioAnterior: 89990, stock: 14, tallas: ['S','M','L','XL'], color: '#002654', colorTexto: '#ffffff', descripcion: 'Bleus local, elegante y con dorsal 10.', destacado: false },
    { id: randomUUID(), nombre: 'Polera Retro España 2010 — Final Mundial', club: 'España', liga: 'Selección', seleccion: 'España', tipo: 'Retro', jugador: 'Xavi', dorsal: 8, temporada: '2010', precio: 54990, precioAnterior: 64990, stock: 7, tallas: ['M','L'], color: '#aa151b', colorTexto: '#f1bf00', descripcion: 'Edición retro campeona del mundo en Sudáfrica 2010. Coleccionable.', destacado: true },
  ],
  pedidos: [],
})

function load() {
  mkdirSync(dirname(DB_FILE), { recursive: true })
  if (!existsSync(DB_FILE)) {
    const data = seed()
    writeFileSync(DB_FILE, JSON.stringify(data, null, 2))
    return data
  }
  try { return JSON.parse(readFileSync(DB_FILE, 'utf-8')) }
  catch { const data = seed(); writeFileSync(DB_FILE, JSON.stringify(data, null, 2)); return data }
}

let db = load()
export const save = () => writeFileSync(DB_FILE, JSON.stringify(db, null, 2))
export const getDB = () => db
export const resetDB = () => { db = seed(); save(); return db }
