# README - Actividad 4 (Opción A)

## Proyecto seleccionado
**Opción A - Página con scroll y navegación lateral** (proyecto jQuery), adaptada al contenido real de la campaña.

## Tema / contenido
Campaña promocional: **"Despierta tu poder de aprendizaje en el regreso a clases"** (Membresía Premium, vigencia 3.10-3.20).  
El texto original estaba corrupto/ilegible; se reemplazó por la traducción al español provista (PDF "Traducción - Campaña de Regreso a Clases y Membresía Premium").

## Cambios realizados

### 1. Traducción completa al español
- Todo el contenido visible en español, coherente con la imagen/PDF traducido.
- Título, encabezado, vigencia (10 de marzo - 20 de marzo), oferta 50% de descuento.
- Sección de beneficios Premium (8 beneficios) y sección de asesoría laboral 360° (currículum, entrevista simulada, recomendación de puestos).
- Navegación: Inicio / Beneficios / Asesoría. Botones y mensajes en español.

### 2. Modificación HTML (semántica)
- Estructura semántica: `<header>`, `<main>`, `<section>`, `<article>`, `<nav>`, `<footer>`, `<figure>`.
- `lang="es"`, `meta viewport`, jerarquía de encabezados (`h1`, `h2`, `h3`), listas y atributos de accesibilidad (`aria-label`, `aria-live`, `aria-pressed`).
- Se integra la imagen/banner `images/bg.jpeg` y contenido real de la campaña.

### 3. Modificación CSS (mejoras visuales verificables)
- **Mejora 1 (diseño visual):** encabezado con degradado, tarjetas de asesoría con hover/sombra, grilla de beneficios, etiquetas de oferta, botones estilizados, pie de página y layout responsivo (breakpoints 1040px/800px).
- **Mejora 2 (modo oscuro):** reglas `body.modo-oscuro` que cambian fondo, secciones, tarjetas, lista, navegación y pie con transiciones suaves.

### 4. Modificación jQuery/JavaScript (nueva funcionalidad operativa)
- **Scrollspy:** resalta el enlace activo del menú lateral según la sección visible al hacer scroll.
- **Desplazamiento suave:** clic en el menú lateral anima el scroll a la sección destino.
- **Botón "Volver arriba":** aparece al bajar y regresa suavemente al inicio.
- **Modo oscuro/claro:** alterna el tema y actualiza el texto/`aria-pressed` del botón.
- **Acción de oferta (nueva):** el botón "Consigue puestos..." muestra un mensaje de confirmación (feedback) y queda registrado (deshabilitado) usando jQuery.

## Ejecución
Proyecto estático (HTML/CSS/JS + jQuery local). Abrir `index.html` en el navegador.

## Estructura
```
Opción A/
├── index.html
├── css/index.css
├── js/index.js
├── js/jquery-3.6.0.min.js
├── images/bg.jpeg
├── effect.gif
└── README.md
```
