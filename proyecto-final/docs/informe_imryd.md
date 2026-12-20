# Informe IMRyD — Integración de IA local y OpenCode en una tienda Vue

## Introducción

El desarrollo web actual incorpora modelos de lenguaje locales para reducir la dependencia de servicios en la nube y mejorar la privacidad de los datos. Ollama permite ejecutar modelos en la máquina del desarrollador y exponerlos mediante una API HTTP local. OpenCode complementa este flujo como agente de codificación asistida que lee el repositorio, edita archivos y ejecuta comandos.

El objetivo de este trabajo fue integrar un modelo local de Ollama en un proyecto Vue 3 y utilizar OpenCode como agente de codificación asistida durante el desarrollo. Se seleccionó el proyecto CANCHA 10, una tienda de poleras de fútbol con catálogo, carrito, administración de productos y pedidos, porque permite demostrar una aplicación dinámica con interfaz, API REST e IA aplicada a recomendaciones comerciales. Se eligió `qwen2.5-coder:1.5b` por su tamaño reducido, rapidez en equipos modestos y buen desempeño en tareas de código y respuestas breves en español.

## Métodos

### Configuración de Ollama

Se instaló Ollama localmente y se inició el servicio con `ollama serve`, comprobando el endpoint `http://localhost:11434/api/tags`. Se descargó el modelo con `ollama pull qwen2.5-coder:1.5b` y se verificó su presencia con `ollama list`. El proyecto usa `OLLAMA_URL=http://localhost:11434` y `OLLAMA_MODEL=qwen2.5-coder:1.5b`, values que pueden modificarse en `.env`.

### Configuración de OpenCode

OpenCode se instaló con `npm install -g opencode-ai`. Se configuró el proveedor externo según el entorno del estudiante y se usó Ollama como proveedor local del proyecto. Se emplearon dos tareas concretas: crear el componente de chat y revisar/corregir la integración con Ollama. Se aceptaron los cambios cuando compilaban y mantenían la coherencia visual; se rechazaron o ajustaron manualmente las propuestas que rompían el estilo o no respetaban el catálogo real.

### Integración en Vue

Se creó `src/components/AsistenteIA.vue` con estado de conexión, selector de modelo, burbujas de mensajes, sugerencias e indicador de escritura. `src/services/api.js` implementa `chatAsistente()`, que consume `POST /api/asistente` y procesa NDJSON. El backend Express en `server/index.js` consulta `/api/tags`, envía el catálogo actual al prompt del sistema y reenvía el streaming de `/api/chat` de Ollama. El manejo de estados incluye carga, error, desconexión, limpieza del input y cancelación visual de la respuesta.

### Uso de OpenCode

| Tarea | Prompt utilizado | Resultado | Ajuste manual |
|---|---|---|---|
| Chat de IA | “Crea un componente Vue 3 flotante para chatear con Ollama usando el estilo verde de la tienda y muestra estados de carga y error.” | Se generó `AsistenteIA.vue` y el servicio `chatAsistente()`. | Se agruparon los tokens por `requestAnimationFrame` y se añadió el selector de modelo. |
| Revisión de integración | “Revisa `server/index.js` y corrige el proxy streaming de Ollama, unifica el modelo `qwen2.5-coder:1.5b` y verifica que compile.” | Se corrigió el stream NDJSON, el modelo por defecto y el diagnóstico de errores. | Se actualizó `.env.example` y README; se ejecutó `npm run build`. |

Las capturas reales de las sesiones deben guardarse en `docs/evidencia_opencode/` e insertarse en este documento antes de exportarlo a PDF.

## Resultados

El proyecto carga el catálogo, permite filtrar productos, agregarlos al carrito, registrar pedidos y administrar productos y estados. El asistente “Profe” responde consultas reales usando precios, tallas y stock del catálogo, y muestra un aviso claro cuando Ollama no está disponible. Se verificó la compilación con `npm run build` y el inicio del servidor con `npm run dev:full`.

Las modificaciones visuales mantienen la identidad de CANCHA 10: verde institucional, botones redondeados, tarjetas claras y modo oscuro opcional. El panel de chat es compacto, no bloquea la navegación y conserva la legibilidad en pantallas pequeñas.

Entre los problemas resueltos destacan la inconsistencia del modelo configurado, la lentitud del streaming, los archivos duplicados y la ausencia de estilos globales. La solución fue unificar la configuración, agrupar fragmentos de respuesta, limpiar componentes y reescribir `main.css`.

## Discusión

El uso de IA local mejora la privacidad porque las consultas se procesan en la máquina del usuario y no se envían a proveedores externos. Sin embargo, el modelo puede alucinar o cometer errores, por lo que se restringió su contexto al catálogo real y se requiere revisión humana antes de aceptar recomendaciones o código generado. No deben compartirse datos sensibles en el chat y toda respuesta crítica debe verificarse.

OpenCode aporta ventajas importantes: lee el repositorio real, entiende el contexto del proyecto, edita archivos y ejecuta pruebas. Sus limitaciones dependen del modelo subyacente y requieren supervisión constante. En esta experiencia permitió acelerar la creación del chat y la detección de errores, pero fue necesario revisar estilos, estados y compatibilidad con el backend.

La experiencia se vincula con el ODS 8 porque el uso de modelos locales y herramientas open source democratiza el acceso a asistencia técnica de calidad sin costos de nube, y desarrolla competencias demandadas como integración de LLM, uso de agentes y evaluación crítica de código. También se relaciona con el eje transversal de tecnologías emergentes y adaptabilidad digital, al incorporar Ollama y OpenCode en un flujo de trabajo existente y resolver problemas de integración.

## Referencias (APA 7)

Ollama. (2026). *Ollama API documentation*. https://github.com/ollama/ollama/blob/main/docs/api.md

OpenCode. (2026). *Documentation*. https://opencode.ai/docs

Vue.js. (2026). *Vue 3 documentation*. https://vuejs.org/

Kily10. (2026). *Repositorio del proyecto base dise-oweb1*. https://github.com/Kily10/dise-oweb1

Naciones Unidas. (2026). *Objetivo de Desarrollo Sostenible 8: Trabajo decente y crecimiento económico*. https://www.un.org/sustainabledevelopment/economic-growth/
