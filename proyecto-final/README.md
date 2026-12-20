# Proyecto CANCHA 10 — Tienda de Poleras de Fútbol

## 1. Proyecto base elegido y enlace al repositorio original
El proyecto base es una aplicación Vue 3 con Vite. Repositorio: https://github.com/Kily10/dise-oweb1

## 2. Modelo de Ollama utilizado (nombre y versión) y comando para descargarlo
Modelo: **qwen2.5-coder:1.5b**

Comando:

```sh
ollama pull qwen2.5-coder:1.5b
```

## 3. Instrucciones de ejecución
1. Instalar Ollama y dejar el servicio activo con `ollama serve` (verifica `http://localhost:11434`).
2. Descargar el modelo: `ollama pull qwen2.5-coder:1.5b`.
3. En la carpeta del proyecto: `npm install`.
4. Ejecutar `npm run dev:full` para iniciar la API Express y Vite en el puerto 8080.
5. Abrir `http://localhost:8080`.

Variables opcionales en `.env` (copiar desde `.env.example`):

```env
PORT=3001
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5-coder:1.5b
```

## 4. Descripción de la integración
El componente `src/components/AsistenteIA.vue` muestra un chat flotante impulsado por el modelo local. `src/services/api.js` envía `POST /api/asistente` y procesa el streaming NDJSON. El servidor `server/index.js` reenvía el stream de `/api/chat` de Ollama e inyecta el catálogo actual como contexto para que el asistente recomiende productos reales.

Estados controlados: conexión con Ollama, modelo seleccionado, carga/streaming, errores y limpieza del historial visual. La interfaz incluye sugerencias, indicador de escritura y selector de modelo cuando hay más de uno instalado.

## 5. Configuración de OpenCode
- Instalación: `npm install -g opencode-ai`.
- Proveedor externo: usar el proveedor configurado en el entorno del estudiante con OpenCode; Ollama se usa como proveedor local del proyecto mediante `OLLAMA_URL` y `OLLAMA_MODEL`.
- Para usar también Ollama desde OpenCode: `ollama serve` y `ollama pull qwen2.5-coder:1.5b`.
- Dos tareas concretas realizadas con OpenCode:
  1. Crear e integrar `AsistenteIA.vue` junto con `chatAsistente()` en `src/services/api.js`.
  2. Revisar y corregir el proxy NDJSON en `server/index.js`, unificar el modelo `qwen2.5-coder:1.5b` y verificar la ejecución con `npm run build`.
- Los prompts, resultados y ajustes manuales están documentados en `docs/informe_imryd.md`. Las capturas reales deben guardarse en `docs/evidencia_opencode/` y adjuntarse al informe PDF.

## 6. Modificaciones visuales
- Botón flotante del asistente “Profe” en la esquina inferior derecha.
- Panel de chat con burbujas, avatar, sugerencias, estado de conexión y selector de modelo.
- Modo claro/oscuro persistente en `localStorage` (`cancha10:tema`).
- Enlace al repositorio en el pie de página.

## 7. Dificultades encontradas y soluciones
- Procesos Vite huérfanos: se liberaron los puertos y se reinició `dev:full`.
- CSS faltante: se reescribió `src/assets/main.css` y se integraron estilos para los componentes nuevos.
- Duplicados de componentes: se conservaron solo los archivos usados por `App.vue`.
- Respuesta lenta: se agruparon fragmentos por frame, se consultó el estado con caché y se precalentó el modelo con `keep_alive`.
- Modelo inconsistente: se unificó `qwen2.5-coder:1.5b` en README, `.env.example` y servidor.

## 8. Material de apoyo
- `EntregableFinal-dw2.pdf`: consigna, rúbrica y lineamientos IMRyD/APA 7.
- Documentación oficial de Ollama: https://github.com/ollama/ollama/blob/main/docs/api.md
- Documentación oficial de OpenCode: https://opencode.ai/docs
- Documentación oficial de Vue: https://vuejs.org/

## 9. Entrega
El ZIP debe incluir `proyecto_final/` sin `node_modules`, `.git`, `dist` ni datos locales. El repositorio GitHub debe contener commits descriptivos, este README y las instrucciones de ejecución. El informe IMRyD en PDF y las capturas de OpenCode se entregan en Moodle según la consigna.
