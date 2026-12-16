# Proyecto CANCHA 10 – Tienda de Poleras de Fútbol

## 1. Proyecto base elegido y enlace al repositorio original
El proyecto base es una aplicación Vue 3 con Vite, generada a partir de la plantilla oficial de Vue 3. El repositorio original se encuentra en: https://github.com/Kily10/dise-oweb1

## 2. Modelo de Ollama utilizado (nombre y versión) y comando para descargarlo
Modelo: **qwen2.5-coder:1.5b**  
Comando para descargarlo: `ollama pull qwen2.5-coder:1.5b`

## 3. Instrucciones de ejecución
1. **Instalar Ollama** siguiendo la guía paso a paso incluida en el PDF adjunto (Guía de instalación para Windows/macOS/Linux).  
2. Ejecutar `ollama serve` en una terminal (debe estar activo).  
3. Dentro del proyecto, ejecutar `npm install` para instalar dependencias.  
4. Ejecutar `npm run dev:full` para iniciar simultáneamente la API (Express) y el frontend (Vite) en el puerto 8080.  
5. Acceder a la aplicación en `http://localhost:8080`.  

## 4. Descripción de la integración
El componente **AsistenteIA.vue** se creó para ofrecer un chat interactivo con el asistente “Profe”.  
- Se añadió el archivo `src/services/api.js` con la función `chatAsistente`, que envía peticiones `POST` a `/api/asistente` y procesa la respuesta en streaming (NDJSON).  
- El componente gestiona los siguientes estados:  
  - `estado` (conectado / desconectado) – indica si Ollama está disponible.  
  - `modelo` (modelo seleccionado) – permite cambiar entre modelos descargados.  
  - `cargando` (true/false) – indica que la respuesta está en proceso.  
  - `error` (texto) – muestra mensajes de error cuando la llamada falla.  
- El componente se integró en `App.vue` mediante un botón flotante en la esquina inferior derecha.

## 5. Modificaciones visuales
- Se añadió un botón flotante en el pie de página con el texto *"Puedes ver el proyecto y sus archivos aquí"*, enlazando a https://github.com/Kily10/dise-oweb1.  
- Se creó el componente `AsistenteIA.vue` con su propio layout, estilos y lógica de chat.  
- Se actualizó `src/assets/main.css` para incluir estilos del chat (burbujas, avatar, barra de entrada).  
- Se añadió el componente `AsistenteIA.vue` y su CSS asociado, manteniendo la coherencia visual con el resto de la aplicación.
- Se añadió un botón en la cabecera (🌙/☀️) para alternar entre modo claro y oscuro. La preferencia se guarda en `localStorage` (`cancha10:tema`) y se aplica antes de montar Vue en `src/main.js`. El modo claro por defecto mantiene el diseño original.

## 6. Dificultades encontradas y cómo se resolvieron
- **Procesos Vite huérfanos**: Al ejecutar `dev:full` aparecieron procesos de Vite en segundo plano que bloqueaban puertos. Se resolvió matando los procesos con `fuser` y reiniciando `dev:full`.  
- **Importación de CSS no encontrada**: El archivo `main.css` original hacía referencia a `base.css`, que había sido eliminado. Se reescribió `main.css` sin esa referencia y se añadió el CSS necesario para los componentes nuevos.  
- **Archivos duplicados de sesiones paralelas**: Hubo varios archivos duplicados (AdminPanel.vue, CartDrawer.vue, ChatAssistant.vue, FormProduct.vue, etc.) creados por sesiones simultáneas. Se limpiaron eliminando los archivos innecesarios y manteniendo solo los componentes necesarios.  
- **Autenticación GitHub**: Para subir el repositorio a GitHub se necesitó un Personal Access Token (PAT). Se generó el token y se configuró `git push` con `https://github.com/...` usando el token como contraseña.
- **Lentitud al abrir / responder**: Se quitó el plugin de DevTools y el segundo servidor Vite de `dev:full`; el catálogo se carga con una sola petición al iniciar; el estado de Ollama se consulta con caché de 3 s y timeout de 1,5 s; y los fragmentos del chat se agrupan por frame antes de pintarlos. Se conserva el modelo indicado (`qwen2.5-coder:1.5b`), se precalienta al abrir el chat, se mantiene en memoria 30 min con `keep_alive` y se limita el contexto a 4096 tokens para acelerar la respuesta. La interfaz no cambió.

## 7. Material de apoyo
- **PDF adjunto:** `Actividad 5 Diseño Web v1.1.pdf` — contiene:
  - Guía paso a paso para instalar Ollama en Windows/macOS/Linux.
  - Comandos para descargar y ejecutar modelos (`ollama run llama3.2`, `ollama serve`).
  - Ejemplo de llamada a la API de Ollama con `fetch` desde Vue.
  - Enlace a la documentación oficial de la API de Ollama.

---

### Creación del ZIP de entrega

Archivo: `/home/jhonkily/proyectos/actividad5_entrega_clean.zip`  
Contenido:  
- Carpeta `proyecto_final/` (sin `node_modules`, `.git`, `dist`, `.vscode`)  
- `Actividad 5 Diseño Webv1.1.pdf`  
- `enlace_github.txt` → `https://github.com/Kily10/dise-oweb1`  
- Otros archivos del proyecto (package.json, vite.config.js, src/, server/, .env.example, public/, etc.)

---

### ¿Cómo correrlo tú mismo

```sh
cd proyecto_final
npm install
ollama serve            # en una terminal
npm run dev:full       # en otra terminal (API + frontend en :8080)
# Abrir: http://localhost:8080
```

---

If you need any further changes, let me know.
