# Proyecto Web de Recetas y Comidas

Aplicación web estática desarrollada con HTML, CSS y JavaScript vanilla para la visualización y gestión de recetas y usuarios mediante archivos JSON locales.

## Estructura del Proyecto

```text
proyecto/
├── css/
│   └── style.css          # Estilos generales de la interfaz
├── data/
│   ├── recetas.json       # Base de datos local de recetas y comidas
│   └── usuarios.json      # Datos de usuarios y credenciales
├── html/
│   ├── index.html         # Página principal
│   ├── recetas.html       # Catálogo y detalle de recetas
│   ├── login.html         # Inicio de sesión
│   └── admin.html         # Panel de administración
├── img/
│   └── comestibles.png    # Recursos gráficos del proyecto
└── js/
    ├── api.js             # Consumo y carga de datos desde los archivos JSON
    └── funcionalidad.js   # Lógica de la interfaz, renderizado y eventos
```

## Requisitos Previos

* Un navegador web moderno (Chrome, Firefox, Edge, Brave).
* Un servidor web local para evitar bloqueos por políticas CORS al leer los archivos `.json` mediante `fetch`:
  * **Opción A:** Extensión **Live Server** en Visual Studio Code.
  * **Opción B:** **Python 3** instalado en el sistema.

## Ejecución en Local

### Usando Live Server (VS Code)
1. Abre la carpeta `proyecto/` en Visual Studio Code.
2. Haz clic derecho sobre `html/index.html` y selecciona **Open with Live Server**.

### Usando Python (`http.server`)
1. Abre una terminal y ubícate **dentro** de la carpeta `proyecto/`:
   ```bash
   cd ruta/a/proyecto
   ```
2. Inicia el servidor local en el puerto `8080`:
   ```bash
   python3 -m http.server 8080
   ```
3. Abre tu navegador e ingresa a:
   ```text
   http://localhost:8080/html/index.html
   ```

## Solución de Problemas Comunes

### Aparecen datos distintos (ej. artículos de electrónica) en lugar de comidas
Si al ejecutar con `python3 -m http.server` ves datos de prueba o de otra temática en lugar de `recetas.json`, revisa los siguientes puntos:

1. **Directorio de inicio del servidor:** Asegúrate de ejecutar `python3 -m http.server 8080` exactamente dentro de la carpeta `proyecto/` (donde conviven `html/`, `data/`, `js/` y `css/`) para que las rutas relativas hacia `../data/recetas.json` resuelvan correctamente y no devuelvan un error `404`.
2. **Datos residuales en el navegador (`localStorage` / `sessionStorage`):**
   * Abre las Herramientas de Desarrollador (`F12`).
   * Ve a **Aplicación** (*Application*) → **Local Storage** / **Session Storage**.
   * Selecciona el origen actual (`http://localhost:8080`), borra las claves almacenadas y recarga con `Ctrl + Shift + R`.
3. **Respaldos (*fallbacks*) en JavaScript:** Verifica en `js/api.js` y `js/funcionalidad.js` que no existan arreglos por defecto en bloques `catch` o condiciones de error que sustituyan las recetas cuando falla la carga del archivo JSON.

## Despliegue en un Repositorio (GitHub Pages / Hosting Estático)

Antes de subir los archivos a un repositorio público o servidor estático:
* Verifica que todas las rutas en `html/` y `js/` sean **relativas** (`../data/recetas.json`, `../css/style.css`, `../img/comestibles.png`) y no rutas absolutas desde la raíz (`/`), ya que servicios como GitHub Pages suelen servir el proyecto bajo una subcarpeta con el nombre del repositorio.
* Comprueba en la pestaña **Red** (*Network*) del navegador que `recetas.json` responda con estado `200 OK`.
