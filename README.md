# AETHER // Visor Espacial VR-360

Aplicación web de exploración virtual inmersiva en primera persona a pantalla completa con interfaz HUD oscura y futurista. Lista para subir directamente a **GitHub Pages** sin instalación ni compilación.

## Características
- **Visor Principal 360°**: Integración con Google Street View en pantalla completa (y modo demo interactivo arrastrable si aún no se configuran claves).
- **Buscador y Destinos Rápidos**: Barra superior translúcida con autocompletado, botón de **Viaje Aleatorio** y categorías rápidas (*Museos, Historia, Playas, Maravillas*).
- **Modo Gafas VR / Cardboard**: Pantalla completa estereoscópica dividida en dos vistas sincronizadas y soporte para giroscopio en dispositivos móviles.
- **Guía Turístico Inteligente con Gemini**: Panel lateral ocultable con reseña histórica, 3 datos curiosos fascinantes y **Audioguía** mediante síntesis de voz del navegador (`Web Speech API`).
- **Audio Ambiental Sintetizado**: Clasificación automática del entorno (*playa, ciudad, museo, montaña*) y generador de sonido ambiental con `Web Audio API` (ruido blanco filtrado y modulado).

## Cómo desplegar en GitHub Pages
1. Crea un repositorio en GitHub.
2. Sube el contenido de esta carpeta (`index.html`, `css/`, `js/`, `README.md`) a la raíz del repositorio.
3. Ve a **Settings → Pages**.
4. En **Build and deployment**, selecciona la rama `main` y la carpeta `/ (root)`.
5. Guarda los cambios y abre la URL generada por GitHub Pages.

## Cómo conectar Google Maps y Gemini
Al abrir la página, haz clic en el botón de **configuración (⚙)** en la barra superior e introduce:
- **Google Maps JavaScript API Key** (con *Maps JavaScript API* y *Places API* habilitadas).
- **Gemini API Key** (obtenida en Google AI Studio).

Las claves se guardan únicamente en el `localStorage` de tu navegador.
