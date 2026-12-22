# Portafolio · Juan Camilo Barranco Tejada

Mi portafolio personal como desarrollador backend Java. Tiene dos modos de vista y dos idiomas:

- **Moderno**: vista plana y oscura, con estilo de documentación de API. Avantech y SIGMA tienen su propio apartado, con diagramas que se recorren paso a paso para ver cómo se comunicaban el backend y el frontend.
- **Terminal**: una terminal interactiva con arranque estilo Spring Boot, sistema de archivos simulado (`ls`, `cd`, `cat`, `tree`), `curl` a una API de mentiras, `git log` con mi trayectoria, `neofetch`, temas de color con `theme` (Matrix, ámbar, Dracula, Nord, Cyberpunk, papel), autocompletado con Tab e historial.
- **Español / English**, con detección del idioma del navegador y una animación al cambiar de idioma.

Se puede abrir directo en un modo o idioma con `?mode=terminal` y `?lang=en`. En el modo moderno, la tecla `T` abre la terminal.

## Stack

React 19, TypeScript, Vite y Tailwind CSS 4. Sin backend: es un sitio estático.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera dist/
```

## Editar el contenido

Todo el contenido del CV está en `src/data/content.ts` (español e inglés). Los dos modos leen de ahí, así que basta con cambiarlo en un solo lugar. Los flujos de Avantech y SIGMA están en `src/data/flows.ts`. Los textos de la interfaz están en `src/data/ui.ts` y los CV en PDF en `public/cv/`.

## Despliegue

En Vercel: importar el repositorio y desplegar; detecta Vite solo (build `npm run build`, salida `dist`).
