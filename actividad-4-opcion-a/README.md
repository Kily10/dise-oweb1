# README - Actividad 4 (Opción A)

## Proyecto seleccionado
**Opción A - Página con scroll y navegación lateral** (proyecto jQuery con `index.html`, `css/index.css`, `js/index.js`).

## Cambios realizados

### 1. Traducción completa al español
- Se tradujo todo el contenido visible al español (antes había texto corrupto/ilegible).
- `lang="es"`, título: "Moda Urbana - Página principal".
- Textos visibles: encabezado ("Moda Urbana", "Tu estilo, en cada temporada"), secciones "Inicio", "Novedades", "Contacto" con descripciones, navegación lateral y pie de página con derechos reservados.
- Textos de interfaz de la nueva funcionalidad también en español: "Modo oscuro" / "Modo claro", "Volver arriba".

### 2. Modificación HTML (semántica)
- Se reemplazaron los `div` genéricos (`#top`, `#middle`, `#foot`) por estructura semántica: `<header>`, `<main>`, tres `<section>` (con `id` y `aria-label`), `<nav>` para la navegación lateral y `<footer>`.
- Se agregaron `meta viewport`, encabezado con `h1` y subtítulo, y contenido textual dentro de cada sección (`h2`, párrafo, número).
- Se añadió el botón de "Volver arriba" y el botón de "Modo oscuro" con atributos de accesibilidad (`aria-pressed`, `aria-label`).

### 3. Modificación CSS (mejoras visuales verificables)
- **Mejora 1 (identidad visual):** nuevo encabezado con degradado (`linear-gradient`), tipografía `Segoe UI`, tarjetas/etiquetas superpuestas sobre cada sección con borde lateral de acento, sombra y bordes redondeados; pie de página estilizado; navegación lateral rediseñada (bordes redondeados, sombra, hover, transición).
- **Mejora 2 (modo oscuro):** conjunto de reglas `body.modo-oscuro` que cambian fondo, colores del encabezado, etiquetas, navegación y pie de página, con transiciones suaves.
- Ajuste responsivo básico (`@media max-width: 1040px`) y `scroll-behavior: smooth`.

### 4. Modificación jQuery/JavaScript (nueva funcionalidad operativa)
- **Scrollspy:** al hacer scroll, se detecta la sección visible y se resalta automáticamente el enlace activo en la navegación lateral (completa los TODO del proyecto original).
- **Desplazamiento suave al hacer clic:** los enlaces del menú lateral animan el scroll hacia la sección correspondiente (`animate` de jQuery).
- **Botón "Volver arriba" (nueva funcionalidad):** aparece al bajar la página y regresa suavemente al inicio al hacer clic (`fadeIn`/`fadeOut` + `animate`).
- **Modo oscuro/claro (nueva funcionalidad):** el botón alterna la clase `modo-oscuro` en el `body`, cambia su texto y actualiza `aria-pressed`.

### 5. Ejecución
- Proyecto estático (HTML/CSS/JS + jQuery local). Abrir `index.html` en el navegador.
- No se requieren dependencias ni servidor.

## Estructura
```
Opción A/
├── index.html
├── css/
│   └── index.css
├── js/
│   ├── index.js
│   └── jquery-3.6.0.min.js
├── images/
│   └── bg.png
├── effect.gif
└── README.md
```
