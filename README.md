# Vaciados Turia

Web estática. GitHub Pages la publica tal cual desde la raíz de `main`.

- `index.html`, `assets/estilo.css`: contenido y diseño.
- `src/espacios.js`: qué objetos hay en cada espacio y dónde.
- `src/objetos.js`: catálogo de objetos 3D, modelados por código.
- `src/escena.js`: motor de la escena (camión, limpieza, cámara).
- `src/config.js`: teléfono de WhatsApp.

Tras tocar `src/`: `npm install && npm run build` y subir también `assets/js/`.
Las imágenes de las secciones salen de la misma escena con `herramientas/prerender.html`.

## Antes del lanzamiento

- Teléfono en `src/config.js`.
- Aviso legal, privacidad y cookies con los datos del titular.
- Quitar la línea `noindex` de `index.html` y cambiar la URL de `og:image` al dominio final.
- Páginas por comarca y municipio.
